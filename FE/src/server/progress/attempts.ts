import "server-only";
import { createHash, randomUUID } from "node:crypto";
import type { AuthContext } from "../auth/handlers";
import type { TransactionClient } from "../db";
import { guardOwner, isPlainObject, isoInstant, jsonNoStore, lockActiveOwnerOr, methodNotAllowed, ownerProblemFor, OwnerProblem, parseUuid, readJsonBody, readPaging } from "../owner/http";
import { qualify } from "./streak";

// Port of ExerciseAttemptController/Service: server-side grading, idempotent submissions, atomic progress + streak update.
type Tx = Pick<TransactionClient, "query">;
const LOCALES = new Set(["en", "vi", "es"]);
const REQUEST_FIELDS = new Set(["exerciseId", "answer"]);
const MALFORMED = "The exercise attempt request is malformed.";
const TITLE = "Invalid exercise attempt";

const invalid = (detail: string) => new OwnerProblem(400, detail, TITLE);
const notFound = () => new OwnerProblem(404, "Exercise attempt not found.", "Exercise attempt not found");
const conflict = () => new OwnerProblem(409, "The idempotency key was already used for a different submission.", "Idempotency conflict");

type Answer = { schemaVersion: 1; type: "CHOICE" | "SHORT_TEXT"; choiceId: string | null; text: string | null };
export type AttemptResponse = Readonly<{
  id: string; exerciseId: string; contentKey: string; exerciseVersion: number; prompt: string; answer: unknown; score: number;
  gradingStatus: string; answerVersion: number; gradingVersion: number; submittedAt: string;
}>;
type Row = { id: string; exercise_id: string; content_key: string; version: number; prompt: string; submitted_answer: unknown; score: number; grading_status: string; answer_version: number; grading_version: number; submitted_at: Date };

const SELECT = `SELECT a.id, a.exercise_id, e.content_key, e.version, COALESCE(requested.prompt, english.prompt, e.content_key) AS prompt,
       a.submitted_answer, a.score, a.grading_status, a.answer_version, a.grading_version, a.submitted_at
  FROM exercise_attempts a JOIN exercises e ON e.id = a.exercise_id
  LEFT JOIN exercise_translations requested ON requested.exercise_id = e.id AND requested.locale = $1
  LEFT JOIN exercise_translations english ON english.exercise_id = e.id AND english.locale = 'en'`;

const toResponse = (row: Row): AttemptResponse => ({
  id: row.id, exerciseId: row.exercise_id, contentKey: row.content_key, exerciseVersion: row.version, prompt: row.prompt, answer: row.submitted_answer,
  score: row.score, gradingStatus: row.grading_status, answerVersion: row.answer_version, gradingVersion: row.grading_version, submittedAt: isoInstant(row.submitted_at),
});

// Port of ExerciseAnswer: version 1, CHOICE (bounded choiceId only) or SHORT_TEXT (bounded text only). Unknown fields are ignored.
function parseAnswer(value: Record<string, unknown>): Answer {
  const { schemaVersion, type, choiceId, text } = value;
  const wrong = () => invalid("Answer does not match the supported versioned contract.");
  if (schemaVersion !== 1 || (type !== "CHOICE" && type !== "SHORT_TEXT")) throw wrong();
  const optionalString = (v: unknown) => v === undefined || v === null ? null : typeof v === "string" ? v : undefined;
  const choice = optionalString(choiceId), plain = optionalString(text);
  if (choice === undefined || plain === undefined) throw wrong();
  if (type === "CHOICE") { if (choice === null || !choice.trim() || choice.length > 100 || plain !== null) throw wrong(); }
  else if (plain === null || !plain.trim() || plain.length > 2000 || choice !== null) throw wrong();
  return { schemaVersion: 1, type, choiceId: choice, text: plain };
}

function parseSubmission(body: unknown): { exerciseId: string; answer: Answer } {
  if (!isPlainObject(body)) throw invalid("A JSON object is required.");
  for (const field of Object.keys(body)) if (!REQUEST_FIELDS.has(field)) throw invalid(`Unknown exercise attempt field: ${field}.`);
  if (typeof body.exerciseId !== "string" || !isPlainObject(body.answer)) throw invalid("Exercise id and answer are required.");
  const exerciseId = parseUuid(body.exerciseId);
  if (!exerciseId) throw invalid("Exercise id must be a UUID.");
  return { exerciseId, answer: parseAnswer(body.answer) };
}

const normalize = (value: string) => value.normalize("NFKC").replace(/^[\u0000- ]+|[\u0000- ]+$/g, "").replace(/[ \t\n\u000b\f\r]+/g, " ").toLowerCase();

function readGrading(raw: unknown): { mode: "EXACT_CHOICE" | "NORMALIZED_TEXT"; accepted: string[] } {
  const schema = typeof raw === "string" ? JSON.parse(raw) as unknown : raw;
  const ok = isPlainObject(schema) && schema.schemaVersion === 1 && (schema.mode === "EXACT_CHOICE" || schema.mode === "NORMALIZED_TEXT")
    && Array.isArray(schema.acceptedAnswers) && schema.acceptedAnswers.length >= 1 && schema.acceptedAnswers.length <= 100
    && schema.acceptedAnswers.every(item => typeof item === "string" && item.trim() !== "" && item.length <= 2000 && (schema.mode !== "EXACT_CHOICE" || item.length <= 100));
  if (!ok) throw new Error("Stored exercise grading schema is invalid.");
  return { mode: (schema as { mode: "EXACT_CHOICE" | "NORMALIZED_TEXT" }).mode, accepted: (schema as { acceptedAnswers: string[] }).acceptedAnswers };
}

function matches(answer: Answer, grading: ReturnType<typeof readGrading>): boolean {
  if (grading.mode === "EXACT_CHOICE") return answer.type === "CHOICE" && answer.choiceId !== null && grading.accepted.includes(answer.choiceId);
  return answer.type === "SHORT_TEXT" && answer.text !== null && grading.accepted.map(normalize).includes(normalize(answer.text));
}

const validateLocale = (locale: string) => { if (!LOCALES.has(locale)) throw invalid("Locale must be en, vi, or es."); };

export async function getAttempt(tx: Tx, userId: string, attemptId: string, locale: string): Promise<AttemptResponse> {
  validateLocale(locale);
  const id = parseUuid(attemptId);
  if (!id) throw invalid("Attempt id must be a UUID.");
  const row = (await tx.query<Row>(`${SELECT} WHERE a.user_id = $2 AND a.id = $3 LIMIT 1`, [locale, userId, id])).rows[0];
  if (!row) throw notFound();
  return toResponse(row);
}

export async function listAttempts(tx: Tx, userId: string, locale: string, page: number, size: number) {
  validateLocale(locale);
  if (page < 0 || page > 100_000 || size < 1 || size > 100) throw invalid("Page must be non-negative and size must be between 1 and 100.");
  const found = (await tx.query<Row>(`${SELECT} WHERE a.user_id = $2 ORDER BY a.submitted_at DESC, a.id DESC LIMIT $3 OFFSET $4`, [locale, userId, size + 1, page * size])).rows;
  return { items: found.slice(0, size).map(toResponse), page, size, hasMore: found.length > size };
}

export async function submitAttempt(tx: Tx, userId: string, idempotencyKey: string | null, body: unknown, now: Date): Promise<AttemptResponse> {
  if (idempotencyKey === null || !idempotencyKey.trim() || idempotencyKey.length > 120) throw invalid("Idempotency-Key must contain 1 to 120 characters.");
  const submission = parseSubmission(body);
  await lockActiveOwnerOr(tx, userId, notFound);
  const exercise = (await tx.query<{ id: string; lesson_id: string; kind: string; status: string; answer_schema: string; grading_schema: string }>(
    "SELECT id, lesson_id, kind, status, answer_schema, grading_schema FROM exercises WHERE id=$1", [submission.exerciseId])).rows[0];
  if (!exercise || !(exercise.status === "PUBLISHED" || exercise.status === "ARCHIVED")) throw notFound();
  if (exercise.kind !== submission.answer.type) throw invalid("Answer type does not match the exercise version.");
  const schema = JSON.parse(exercise.answer_schema) as Record<string, unknown>;
  if (schema.schemaVersion !== submission.answer.schemaVersion || schema.type !== submission.answer.type) throw invalid("Answer does not match the exercise version.");
  // Same field order and nulls as Jackson's serialization of the ExerciseAnswer record, so stored answers and hashes match Spring's.
  const canonical = JSON.stringify({ schemaVersion: 1, type: submission.answer.type, choiceId: submission.answer.choiceId, text: submission.answer.text });
  const requestHash = createHash("sha256").update(`${submission.exerciseId}\n${canonical}`, "utf8").digest("hex");
  const existing = (await tx.query<{ id: string; request_hash: string }>("SELECT id, request_hash FROM exercise_attempts WHERE user_id=$1 AND idempotency_key=$2", [userId, idempotencyKey])).rows[0];
  if (existing) {
    if (existing.request_hash !== requestHash) throw conflict();
    return getAttempt(tx, userId, existing.id, "en");
  }
  const grading = readGrading(exercise.grading_schema);
  const score = matches(submission.answer, grading) ? 100 : 0;
  const attemptId = randomUUID();
  await tx.query(
    `INSERT INTO exercise_attempts(id,user_id,exercise_id,idempotency_key,request_hash,submitted_answer,score,grading_status,answer_version,grading_version,submitted_at)
     VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,'GRADED',$8,$9,$10)`,
    [attemptId, userId, exercise.id, idempotencyKey, requestHash, canonical, score, submission.answer.schemaVersion, 1, now]);
  const count = (await tx.query<{ n: number }>("SELECT count(*)::int AS n FROM learning_progress WHERE user_id=$1 AND lesson_id=$2", [userId, exercise.lesson_id])).rows[0].n;
  if (count > 0) {
    await tx.query("UPDATE learning_progress SET last_accessed_at=$1, version=version+1 WHERE user_id=$2 AND lesson_id=$3 AND status <> 'completed'", [now, userId, exercise.lesson_id]);
  } else {
    await tx.query(
      `INSERT INTO learning_progress(id,user_id,lesson_id,status,percentage,resume_position,version,last_accessed_at,completed_at) VALUES ($1,$2,$3,'in_progress',1,NULL,1,$4,NULL)`,
      [randomUUID(), userId, exercise.lesson_id, now]);
  }
  await qualify(tx, userId, now);
  return getAttempt(tx, userId, attemptId, "en");
}

export async function handleAttempts(request: Request, ctx: AuthContext, attemptId: string | undefined): Promise<Response> {
  const guard = await guardOwner(request, ctx);
  if (!guard.ok) return guard.response;
  const owner = guard.auth.principal.userId;
  const query = new URL(request.url).searchParams;
  try {
    if (attemptId !== undefined) {
      if (request.method !== "GET") return methodNotAllowed("GET");
      return jsonNoStore(await getAttempt(ctx.db, owner, attemptId, query.get("locale") ?? "en"));
    }
    if (request.method === "GET") {
      const { page, size } = readPaging(query, 20, MALFORMED, TITLE);
      return jsonNoStore(await listAttempts(ctx.db, owner, query.get("locale") ?? "en", page, size));
    }
    if (request.method !== "POST") return methodNotAllowed("GET", "POST");
    const key = request.headers.get("idempotency-key");
    const body = await readJsonBody(request, MALFORMED, undefined, TITLE);
    return jsonNoStore(await ctx.db.transaction(tx => submitAttempt(tx, owner, key, body, ctx.clock.now())));
  } catch (error) { return ownerProblemFor(error); }
}
