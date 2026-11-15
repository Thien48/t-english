import "server-only";
import { randomUUID } from "node:crypto";
import type { AuthContext } from "../auth/handlers";
import type { TransactionClient } from "../db";
import { guardOwner, isoInstant, jsonNoStore, lockActiveOwnerOr, methodNotAllowed, noContent, ownerProblemFor, OwnerProblem, parseUuid, readPaging, NO_STORE } from "../owner/http";

// Port of SavedVocabularyController/Service: owner-scoped bookmarks of published curriculum vocabulary.
type Tx = Pick<TransactionClient, "query">;
const LOCALES = new Set(["en", "vi", "es"]);
const TITLE = "Invalid saved vocabulary request";
const invalid = (detail: string) => new OwnerProblem(400, detail, TITLE);
const notFound = () => new OwnerProblem(404, "Vocabulary was not found.", "Vocabulary not found");

type Row = { id: string; vocabulary_id: string; content_key: string; version: number; headword: string; definition: string; examples: string; created_at: Date };

export async function listSaved(tx: Tx, userId: string, locale: string, page: number, size: number) {
  if (!LOCALES.has(locale)) throw invalid("Locale must be en, vi, or es.");
  if (page < 0 || page > 100_000 || size < 1 || size > 100) throw invalid("Page must be non-negative and size must be between 1 and 100.");
  const found = (await tx.query<Row>(
    `SELECT saved.id, saved.vocabulary_id, vocabulary.content_key, vocabulary.version, vocabulary.headword,
            COALESCE(requested.definition, english.definition, vocabulary.headword) AS definition,
            COALESCE(requested.examples, english.examples, '') AS examples, saved.created_at
       FROM saved_vocabulary saved JOIN vocabulary ON vocabulary.id = saved.vocabulary_id
       LEFT JOIN vocabulary_translations requested ON requested.vocabulary_id = vocabulary.id AND requested.locale = $1
       LEFT JOIN vocabulary_translations english ON english.vocabulary_id = vocabulary.id AND english.locale = 'en'
      WHERE saved.user_id = $2 ORDER BY saved.created_at DESC, saved.id DESC LIMIT $3 OFFSET $4`, [locale, userId, size + 1, page * size])).rows;
  return {
    items: found.slice(0, size).map(row => ({ id: row.id, vocabularyId: row.vocabulary_id, contentKey: row.content_key, version: row.version, headword: row.headword,
      definition: row.definition, examples: row.examples, createdAt: isoInstant(row.created_at) })),
    page, size, hasMore: found.length > size,
  };
}

/** Returns true when a new bookmark was created (201), false when it already existed (204). */
export async function saveVocabulary(tx: Tx, userId: string, vocabularyId: string, now: Date): Promise<boolean> {
  const vocabulary = parseUuid(vocabularyId);
  if (!vocabulary) throw invalid("Vocabulary id must be a UUID.");
  await lockActiveOwnerOr(tx, userId, notFound);
  const published = (await tx.query<{ n: number }>("SELECT count(*)::int AS n FROM vocabulary WHERE id=$1 AND status IN ('PUBLISHED','ARCHIVED')", [vocabulary])).rows[0].n;
  if (published === 0) throw notFound();
  const result = await tx.query(
    "INSERT INTO saved_vocabulary(id,user_id,vocabulary_id,created_at) VALUES ($1,$2,$3,$4) ON CONFLICT (user_id, vocabulary_id) DO NOTHING", [randomUUID(), userId, vocabulary, now]);
  return result.rowCount === 1;
}

export async function removeVocabulary(tx: Tx, userId: string, vocabularyId: string): Promise<void> {
  const vocabulary = parseUuid(vocabularyId);
  if (!vocabulary) throw invalid("Vocabulary id must be a UUID.");
  await lockActiveOwnerOr(tx, userId, notFound);
  await tx.query("DELETE FROM saved_vocabulary WHERE user_id=$1 AND vocabulary_id=$2", [userId, vocabulary]);
}

export async function handleSavedVocabulary(request: Request, ctx: AuthContext, vocabularyId: string | undefined): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  try {
    if (vocabularyId === undefined) {
      if (request.method !== "GET") return methodNotAllowed("GET");
      const query = new URL(request.url).searchParams;
      const { page, size } = readPaging(query, 50, "Invalid saved vocabulary request", TITLE);
      return jsonNoStore(await listSaved(ctx.db, owner, query.get("locale") ?? "en", page, size));
    }
    if (request.method === "PUT") {
      const created = await ctx.db.transaction(tx => saveVocabulary(tx, owner, vocabularyId, ctx.clock.now()));
      return created ? new Response(null, { status: 201, headers: NO_STORE }) : noContent();
    }
    if (request.method === "DELETE") {
      await ctx.db.transaction(tx => removeVocabulary(tx, owner, vocabularyId));
      return noContent();
    }
    return methodNotAllowed("PUT", "DELETE");
  } catch (error) { return ownerProblemFor(error); }
}
