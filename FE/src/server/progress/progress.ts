import "server-only";
import { randomUUID } from "node:crypto";
import type { AuthContext } from "../auth/handlers";
import type { TransactionClient } from "../db";
import { guardOwner, isPlainObject, jsonNoStore, lockActiveOwnerOr, methodNotAllowed, ownerProblemFor, OwnerProblem, readJsonBody, readPaging, isoInstant, parseUuid } from "../owner/http";
import { qualify } from "./streak";

// Port of LearningProgressController/Service: optimistic-versioned lesson progress, owner-scoped.
type Tx = Pick<TransactionClient, "query">;
const LOCALES = new Set(["en", "vi", "es"]);
const UPDATE_FIELDS = new Set(["expectedVersion", "percentage", "resumePosition"]);
const RESUME_FIELDS = new Set(["schemaVersion", "stepKey", "itemIndex"]);
const MALFORMED = "The progress request is malformed.";

type Resume = { schemaVersion: number; stepKey: string; itemIndex: number | null };
export type ProgressResponse = Readonly<{
  id: string; lessonId: string; contentKey: string; title: string; status: string; percentage: number; resumePosition: Resume | null;
  version: number; lastAccessedAt: string; completedAt: string | null;
}>;
type Row = { id: string; lesson_id: string; content_key: string; title: string; status: string; percentage: number; resume_position: Resume | null; version: string; last_accessed_at: Date; completed_at: Date | null };

const invalid = (detail: string) => new OwnerProblem(400, detail, "Invalid progress request");
class ProgressConflict extends OwnerProblem {
  constructor(readonly currentVersion: number) { super(409, "Progress changed. Fetch the latest version before retrying.", "Learning progress conflict"); }
}
const notFound = () => new OwnerProblem(404, "Learning progress not found.", "Learning progress not found");

const SELECT = `SELECT p.id, p.lesson_id, l.content_key, COALESCE(requested.title, english.title, l.content_key) AS title,
       p.status, p.percentage, p.resume_position, p.version, p.last_accessed_at, p.completed_at
  FROM learning_progress p JOIN lessons l ON l.id = p.lesson_id
  LEFT JOIN lesson_translations requested ON requested.lesson_id = l.id AND requested.locale = $1
  LEFT JOIN lesson_translations english ON english.lesson_id = l.id AND english.locale = 'en'`;

const toResponse = (row: Row): ProgressResponse => ({
  id: row.id, lessonId: row.lesson_id, contentKey: row.content_key, title: row.title, status: row.status, percentage: row.percentage,
  resumePosition: row.resume_position === null ? null : { schemaVersion: row.resume_position.schemaVersion, stepKey: row.resume_position.stepKey, itemIndex: row.resume_position.itemIndex ?? null },
  version: Number(row.version), lastAccessedAt: isoInstant(row.last_accessed_at), completedAt: row.completed_at ? isoInstant(row.completed_at) : null,
});

function validateLocale(locale: string) { if (!LOCALES.has(locale)) throw invalid("Locale must be en, vi, or es."); }
function lessonUuid(value: string): string { const id = parseUuid(value); if (!id) throw invalid("Lesson id must be a UUID."); return id; }

export async function listProgress(tx: Tx, userId: string, locale: string, page: number, size: number) {
  validateLocale(locale);
  if (page < 0 || page > 100_000 || size < 1 || size > 100) throw invalid("Page must be non-negative and size must be between 1 and 100.");
  const found = (await tx.query<Row>(`${SELECT} WHERE p.user_id = $2 ORDER BY p.last_accessed_at DESC, p.id LIMIT $3 OFFSET $4`, [locale, userId, size + 1, page * size])).rows;
  return { items: found.slice(0, size).map(toResponse), page, size, hasMore: found.length > size };
}

export async function getProgress(tx: Tx, userId: string, lessonId: string, locale: string): Promise<ProgressResponse> {
  validateLocale(locale);
  const lesson = lessonUuid(lessonId);
  const row = (await tx.query<Row>(`${SELECT} WHERE p.user_id = $2 AND p.lesson_id = $3 LIMIT 1`, [locale, userId, lesson])).rows[0];
  if (!row) throw notFound();
  return toResponse(row);
}

type Update = { expectedVersion: number; percentage: number; resumePosition: Resume | null };

function parseResume(value: Record<string, unknown>): Resume {
  for (const field of Object.keys(value)) if (!RESUME_FIELDS.has(field)) throw invalid(`Unknown resume position field: ${field}.`);
  const { schemaVersion, stepKey, itemIndex } = value;
  const ok = schemaVersion === 1 && typeof stepKey === "string" && /^[A-Za-z0-9._:-]{1,120}$/.test(stepKey)
    && (itemIndex === undefined || itemIndex === null || (Number.isInteger(itemIndex) && (itemIndex as number) >= 0 && (itemIndex as number) <= 2_147_483_647));
  if (!ok) throw invalid("Resume position is invalid.");
  return { schemaVersion: 1, stepKey: stepKey as string, itemIndex: (itemIndex as number | null | undefined) ?? null };
}

function parseUpdate(body: unknown): Update {
  if (!isPlainObject(body)) throw invalid("A JSON object is required.");
  for (const field of Object.keys(body)) if (!UPDATE_FIELDS.has(field)) throw invalid(`Unknown progress field: ${field}.`);
  const { expectedVersion, percentage, resumePosition } = body;
  if (!Number.isSafeInteger(expectedVersion) || (expectedVersion as number) < 0 || !Number.isInteger(percentage) || (percentage as number) < 0 || (percentage as number) > 100 || resumePosition === undefined) {
    throw invalid("Expected version, percentage, and resume position are required and must be valid.");
  }
  let position: Resume | null = null;
  if (resumePosition !== null) {
    if (!isPlainObject(resumePosition)) throw invalid("Resume position must be an object or null.");
    position = parseResume(resumePosition);
  }
  const pct = percentage as number;
  if (pct > 0 && pct < 100 && position === null) throw invalid("Unfinished progress requires a resume position.");
  if (pct === 100 && position !== null) throw invalid("Completed progress cannot retain a resume position.");
  return { expectedVersion: expectedVersion as number, percentage: pct, resumePosition: position };
}

function validateResume(position: Resume | null, rawSchema: string) {
  if (position === null) return;
  let schema: unknown;
  try { schema = JSON.parse(rawSchema); } catch { throw invalid("Lesson resume schema is invalid."); }
  const record = isPlainObject(schema) ? schema : {};
  if (!Number.isInteger(record.schemaVersion) || record.schemaVersion !== position.schemaVersion) throw invalid("Resume schema version does not match the lesson.");
  const steps = record.stepKeys;
  const allowed = Array.isArray(steps) ? steps.some(step => typeof step === "string" && step === position.stepKey)
    : typeof record.stepKey === "string" && record.stepKey === position.stepKey;
  if (!allowed) throw invalid("Resume step does not belong to the lesson.");
  const count = record.itemCount;
  if (Number.isInteger(count) && (position.itemIndex === null || position.itemIndex >= (count as number))) throw invalid("Resume item does not belong to the lesson.");
}

const sameResume = (a: Resume | null, b: Resume | null) => JSON.stringify(a) === JSON.stringify(b);

export async function updateProgress(tx: Tx, userId: string, lessonIdRaw: string, body: unknown, now: Date): Promise<ProgressResponse> {
  const lessonId = lessonUuid(lessonIdRaw);
  const update = parseUpdate(body);
  await lockActiveOwnerOr(tx, userId, notFound);
  const lesson = (await tx.query<{ status: string; resume_schema: string }>("SELECT status, resume_schema FROM lessons WHERE id=$1", [lessonId])).rows[0];
  if (!lesson || !(lesson.status === "PUBLISHED" || lesson.status === "ARCHIVED")) throw notFound();
  validateResume(update.resumePosition, lesson.resume_schema);
  const currentRow = (await tx.query<Row>(`${SELECT} WHERE p.user_id = $2 AND p.lesson_id = $3 LIMIT 1`, ["en", userId, lessonId])).rows[0];
  const current = currentRow ? toResponse(currentRow) : null;
  const status = update.percentage === 100 ? "completed" : "in_progress";
  const completedAt = status === "completed" ? now : null;
  const serialized = update.resumePosition === null ? null : JSON.stringify(update.resumePosition);
  if (!current) {
    if (update.expectedVersion !== 0) throw new ProgressConflict(0);
    await tx.query(
      `INSERT INTO learning_progress(id,user_id,lesson_id,status,percentage,resume_position,version,last_accessed_at,completed_at) VALUES ($1,$2,$3,$4,$5,$6::jsonb,1,$7,$8)`,
      [randomUUID(), userId, lessonId, status, update.percentage, serialized, now, completedAt]);
    if (status === "completed") await qualify(tx, userId, now);
    return getProgress(tx, userId, lessonId, "en");
  }
  const sameState = current.percentage === update.percentage && sameResume(current.resumePosition, update.resumePosition);
  if ((update.expectedVersion === current.version || update.expectedVersion === current.version - 1) && sameState) return current;
  if (update.expectedVersion !== current.version || current.status === "completed") throw new ProgressConflict(current.version);
  const updated = await tx.query(
    `UPDATE learning_progress SET status=$1,percentage=$2,resume_position=$3::jsonb,version=version+1,last_accessed_at=$4,completed_at=$5 WHERE user_id=$6 AND lesson_id=$7 AND version=$8`,
    [status, update.percentage, serialized, now, completedAt, userId, lessonId, current.version]);
  if (updated.rowCount !== 1) throw new ProgressConflict(current.version);
  if (status === "completed") await qualify(tx, userId, now);
  return getProgress(tx, userId, lessonId, "en");
}

export async function handleProgress(request: Request, ctx: AuthContext, lessonId: string | undefined): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  const query = new URL(request.url).searchParams;
  try {
    if (lessonId === undefined) {
      if (request.method !== "GET") return methodNotAllowed("GET");
      const { page, size } = readPaging(query, 50, MALFORMED, "Invalid progress request");
      return jsonNoStore(await listProgress(ctx.db, owner, query.get("locale") ?? "en", page, size));
    }
    if (request.method === "GET") return jsonNoStore(await getProgress(ctx.db, owner, lessonId, query.get("locale") ?? "en"));
    if (request.method !== "PUT") return methodNotAllowed("GET", "PUT");
    const body = await readJsonBody(request, MALFORMED, undefined, "Invalid progress request");
    return jsonNoStore(await ctx.db.transaction(tx => updateProgress(tx, owner, lessonId, body, ctx.clock.now())));
  } catch (error) {
    if (error instanceof ProgressConflict) {
      return Response.json({ type: "about:blank", title: "Learning progress conflict", status: 409, detail: error.message, currentVersion: error.currentVersion },
        { status: 409, headers: { "Content-Type": "application/problem+json", "Cache-Control": "no-store" } });
    }
    return ownerProblemFor(error);
  }
}
