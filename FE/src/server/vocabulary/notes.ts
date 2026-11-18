import "server-only";
import { randomUUID } from "node:crypto";
import type { AuthContext } from "../auth/handlers";
import { AccountUnavailableError } from "../auth/identity";
import type { TransactionClient } from "../db";
import { wordProblemResponse, type DictionaryDeps } from "../dictionary/handlers";
import { WordProblem } from "../dictionary/service";
import { guardOwner, isoInstant, jsonNoStore, lockActiveOwner, methodNotAllowed, noContent, OwnerProblem, ownerProblemFor, parseUuid, readJsonBody, readPaging } from "../owner/http";
import { InvalidWordError, normalized, parseWord, partOfSpeech, type WordInput } from "../words/word-data";
import { addDays, isReviewRating, localDate, nextReview, previewIntervals, type ReviewRating, type ReviewState } from "./review-schedule";

// Port of WordNotesController/Service and WordRequestLimitFilter: one note per (owner, normalized term), first save wins.
type Tx = Pick<TransactionClient, "query">;
export const WORD_REQUEST_LIMIT = 64 * 1024;
const INVALID = "Invalid word request.";

export type Note = Readonly<{
  id: string; term: string; ipa: string; meaningEn: string; meaningVi: string; meaningEs: string; example: string; sourceTitle: string; sourceUrl: string;
  licenseName: string; licenseUrl: string; translationSource: string; createdAt: string; partOfSpeech: string;
  reviewDueOn: string; reviewIntervalDays: number; reviewRepetitions: number;
}>;
type Row = { id: string; term: string; ipa: string; meaning_en: string; meaning_vi: string; meaning_es: string; example: string; source_title: string; source_url: string; license_name: string; license_url: string; translation_source: string; created_at: Date; part_of_speech: string;
  review_due_on: string; review_interval_days: number; review_repetitions: number; review_ease_permille: number; review_lapses: number };
const toNote = (row: Row): Note => ({ id: row.id, term: row.term, ipa: row.ipa, meaningEn: row.meaning_en, meaningVi: row.meaning_vi, meaningEs: row.meaning_es, example: row.example,
  sourceTitle: row.source_title, sourceUrl: row.source_url, licenseName: row.license_name, licenseUrl: row.license_url, translationSource: row.translation_source,
  createdAt: isoInstant(row.created_at), partOfSpeech: row.part_of_speech,
  reviewDueOn: row.review_due_on, reviewIntervalDays: row.review_interval_days, reviewRepetitions: row.review_repetitions });
const stateOf = (row: Row): ReviewState => ({ repetitions: row.review_repetitions, intervalDays: row.review_interval_days, easePermille: row.review_ease_permille, lapses: row.review_lapses });
const COLUMNS = "n.id,n.term,n.ipa,n.meaning_en,n.meaning_vi,n.meaning_es,n.example,n.source_title,n.source_url,n.license_name,n.license_url,n.translation_source,n.created_at,n.part_of_speech,to_char(n.review_due_on,'YYYY-MM-DD') AS review_due_on,n.review_interval_days,n.review_repetitions,n.review_ease_permille,n.review_lapses";

async function requireActive(tx: Tx, userId: string) {
  const status = (await tx.query<{ status: string }>("SELECT status FROM users WHERE id=$1", [userId])).rows[0]?.status;
  if (status !== "active") throw new AccountUnavailableError();
}

async function today(tx: Tx, userId: string, now: Date) {
  const timezone = (await tx.query<{ timezone: string | null }>("SELECT timezone FROM users WHERE id=$1", [userId])).rows[0]?.timezone;
  return localDate(now, timezone);
}
async function countDue(tx: Tx, userId: string, day: string) {
  const sql = "SELECT count(*)::int AS due FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=$1 AND u.status='active' AND n.review_due_on<=$2::date";
  return (await tx.query<{ due: number }>(sql, [userId, day])).rows[0]?.due ?? 0;
}

export async function reviewSummary(tx: Tx, userId: string, now: Date) {
  await requireActive(tx, userId);
  const day = await today(tx, userId, now);
  const total = (await tx.query<{ total: number }>("SELECT count(*)::int AS total FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=$1 AND u.status='active'", [userId])).rows[0]?.total ?? 0;
  return { dueToday: await countDue(tx, userId, day), total, today: day };
}

/** Only words due on or before the learner's today, oldest due first, each with the interval every rating would give. */
export async function reviewQueue(tx: Tx, userId: string, size: number, now: Date) {
  await requireActive(tx, userId);
  if (!Number.isInteger(size) || size < 1 || size > 50) throw new InvalidWordError("Invalid pagination.");
  const day = await today(tx, userId, now);
  const rows = (await tx.query<Row>(`SELECT ${COLUMNS} FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=$1 AND u.status='active' AND n.review_due_on<=$2::date
    ORDER BY n.review_due_on, n.created_at, n.id LIMIT $3`, [userId, day, size])).rows;
  return { items: rows.map(row => ({ note: toNote(row), reviewPreview: previewIntervals(stateOf(row)) })), dueToday: await countDue(tx, userId, day), today: day };
}

/** Apply a rating under the owner-row lock. A word that is not due (double submit, stale tab) is a 409. */
export async function reviewNote(tx: Tx, userId: string, rawId: string, rating: ReviewRating, now: Date): Promise<Note> {
  const id = parseUuid(rawId);
  if (!id) throw new InvalidWordError("Invalid note ID.");
  await lockActiveOwner(tx, userId);
  const row = (await tx.query<Row>(`SELECT ${COLUMNS} FROM word_notes n WHERE n.id=$1 AND n.user_id=$2`, [id, userId])).rows[0];
  if (!row) throw new WordProblem(404, "Word not found.");
  const day = await today(tx, userId, now);
  if (row.review_due_on > day) throw new WordProblem(409, "Word is not due for review.");
  const next = nextReview(stateOf(row), rating);
  await tx.query(`UPDATE word_notes SET review_due_on=$1::date, review_repetitions=$2, review_interval_days=$3, review_ease_permille=$4, review_lapses=$5, last_reviewed_at=$6
    WHERE id=$7 AND user_id=$8`, [addDays(day, next.intervalDays), next.repetitions, next.intervalDays, next.easePermille, next.lapses, now, id, userId]);
  return getNote(tx, userId, id);
}

/** The rating body must be exactly {"rating": "again" | "hard" | "good" | "easy"}. */
export function parseRating(body: unknown): ReviewRating {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new InvalidWordError("Invalid rating.");
  const keys = Object.keys(body);
  const rating = (body as { rating?: unknown }).rating;
  if (keys.length !== 1 || keys[0] !== "rating" || !isReviewRating(rating)) throw new InvalidWordError("Invalid rating.");
  return rating;
}

export async function listNotes(tx: Tx, userId: string, term: string | null, page: number, size: number) {
  await requireActive(tx, userId);
  if (page < 0 || page > 100_000 || size < 1 || size > 100) throw new InvalidWordError("Invalid pagination.");
  const filter = term === null ? null : normalized(term);
  const base = `SELECT ${COLUMNS} FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=$1 AND u.status='active'`;
  const found = (filter === null
    ? await tx.query<Row>(`${base} ORDER BY n.created_at DESC, n.id DESC LIMIT $2 OFFSET $3`, [userId, size + 1, page * size])
    : await tx.query<Row>(`${base} AND n.normalized_term=$2 ORDER BY n.created_at DESC, n.id DESC LIMIT $3 OFFSET $4`, [userId, filter, size + 1, page * size])).rows;
  return { items: found.slice(0, size).map(toNote), page, size, hasMore: found.length > size };
}

export async function saveNote(tx: Tx, userId: string, input: WordInput, now: Date): Promise<{ note: Note; created: boolean }> {
  const key = normalized(input.term);
  await lockActiveOwner(tx, userId); // same owner-row lock as account deletion
  const existing = (await tx.query<Row>(`SELECT ${COLUMNS} FROM word_notes n WHERE n.user_id=$1 AND n.normalized_term=$2`, [userId, key])).rows[0];
  if (existing) return { note: toNote(existing), created: false };
  const id = randomUUID();
  await tx.query(
    `INSERT INTO word_notes(id,user_id,normalized_term,term,ipa,meaning_en,meaning_vi,meaning_es,example,source_title,source_url,license_name,license_url,translation_source,created_at,part_of_speech,review_due_on)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::date)`,
    [id, userId, key, input.term, input.ipa, input.meaningEn, input.meaningVi, input.meaningEs, input.example, input.sourceTitle, input.sourceUrl, input.licenseName, input.licenseUrl,
      input.translationSource, now, input.partOfSpeech, await today(tx, userId, now)]); // due on the learner's own today, not the server's date
  const row = (await tx.query<Row>(`SELECT ${COLUMNS} FROM word_notes n WHERE n.id=$1 AND n.user_id=$2`, [id, userId])).rows[0];
  return { note: toNote(row), created: true };
}

export async function removeNote(tx: Tx, userId: string, rawId: string): Promise<void> {
  const id = parseUuid(rawId);
  if (!id) throw new InvalidWordError("Invalid note ID.");
  await lockActiveOwner(tx, userId);
  await tx.query("DELETE FROM word_notes WHERE id=$1 AND user_id=$2", [id, userId]);
}

export async function getNote(tx: Tx, userId: string, id: string): Promise<Note> {
  await requireActive(tx, userId);
  const row = (await tx.query<Row>(`SELECT ${COLUMNS} FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.id=$1 AND n.user_id=$2 AND u.status='active'`, [id, userId])).rows[0];
  if (!row) throw new WordProblem(404, "Word not found.");
  return toNote(row);
}

/** Fills an empty part of speech only if the note still holds the definition it was matched against (first write wins). */
export async function fillPartOfSpeech(tx: Tx, userId: string, id: string, expectedDefinition: string, part: string): Promise<Note> {
  await lockActiveOwner(tx, userId);
  const validated = partOfSpeech(part);
  await tx.query("UPDATE word_notes SET part_of_speech=$1 WHERE id=$2 AND user_id=$3 AND part_of_speech='' AND meaning_en=$4", [validated, id, userId, expectedDefinition]);
  return getNote(tx, userId, id);
}

export async function handleWordNotes(request: Request, ctx: AuthContext, getDeps: () => DictionaryDeps, segments: readonly string[]): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  try {
    if (segments.length === 0) {
      if (request.method === "GET") {
        const query = new URL(request.url).searchParams;
        const { page, size } = readPaging(query, 50, INVALID, "Bad Request");
        return jsonNoStore(await ctx.db.transaction(tx => listNotes(tx, owner, query.get("term"), page, size)));
      }
      if (request.method !== "POST") return methodNotAllowed("GET", "POST");
      const body = await readJsonBody(request, INVALID, WORD_REQUEST_LIMIT, undefined, { detail: "Word request exceeds limit.", title: "Word request exceeds limit" });
      const saved = await ctx.db.transaction(tx => saveNote(tx, owner, parseWord(body), ctx.clock.now()));
      return jsonNoStore(saved.note, saved.created ? 201 : 200);
    }
    if (segments.length === 2 && segments[0] === "review" && segments[1] === "summary") {
      if (request.method !== "GET") return methodNotAllowed("GET");
      return jsonNoStore(await ctx.db.transaction(tx => reviewSummary(tx, owner, ctx.clock.now())));
    }
    if (segments.length === 1 && segments[0] === "review") {
      if (request.method !== "GET") return methodNotAllowed("GET");
      const raw = new URL(request.url).searchParams.get("size");
      const size = raw === null ? 20 : /^\d{1,3}$/.test(raw) ? Number(raw) : Number.NaN;
      return jsonNoStore(await ctx.db.transaction(tx => reviewQueue(tx, owner, size, ctx.clock.now())));
    }
    if (segments.length === 2 && segments[1] === "review") {
      if (request.method !== "POST") return methodNotAllowed("POST");
      const body = await readJsonBody(request, INVALID, WORD_REQUEST_LIMIT, undefined, { detail: "Word request exceeds limit.", title: "Word request exceeds limit" });
      const rating = parseRating(body);
      return jsonNoStore(await ctx.db.transaction(tx => reviewNote(tx, owner, segments[0], rating, ctx.clock.now())));
    }
    if (segments.length === 1) {
      if (request.method !== "DELETE") return methodNotAllowed("DELETE");
      await ctx.db.transaction(tx => removeNote(tx, owner, segments[0]));
      return noContent();
    }
    if (segments.length === 2 && segments[1] === "part-of-speech") {
      if (request.method !== "POST") return methodNotAllowed("POST");
      const id = parseUuid(segments[0]);
      if (!id) throw new InvalidWordError();
      const note = await ctx.db.transaction(tx => getNote(tx, owner, id));
      if (note.partOfSpeech.trim()) return jsonNoStore(note);
      // The provider call happens outside any transaction; the write re-checks the definition and the empty field.
      const part = await getDeps().service.matchPartOfSpeech(owner, note.term, note.meaningEn);
      return jsonNoStore(await ctx.db.transaction(tx => fillPartOfSpeech(tx, owner, id, note.meaningEn, part)));
    }
    return methodNotAllowed();
  } catch (error) {
    if (error instanceof OwnerProblem) {
      if (error.status === 413) {
        return Response.json({ title: "Word request exceeds limit", status: 413 }, { status: 413, headers: { "Content-Type": "application/problem+json", "Cache-Control": "no-store" } });
      }
      if (error.status === 400) return wordProblemResponse(new InvalidWordError()); // malformed or overrunning bodies
      return ownerProblemFor(error);
    }
    return wordProblemResponse(error);
  }
}
