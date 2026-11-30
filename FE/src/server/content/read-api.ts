import "server-only";
import { createHash } from "node:crypto";
import type { Database } from "../db";
import { problem, problemResponse } from "../problem";
import type { Limiter } from "../rate-limit";
import { LimiterUnavailableError, anonymousClientId } from "../rate-limit";
import { documentHash, type LessonDocument, type LessonSection } from "./lesson-documents";
import { documentIssues } from "./document-schemas";

const SECTIONS = ["reading", "listening", "speaking", "writing"] as const;
const LOCALES = ["en", "vi", "es"] as const;
type Locale = typeof LOCALES[number];
const PAGE_SIZE_DEFAULT = 20;
const PAGE_SIZE_MAX = 50;
const REQUESTS_PER_MINUTE = 120;
const CACHE_CONTROL = "public, max-age=60, s-maxage=300, must-revalidate";

export type LessonContentDeps = Readonly<{
  db: Database;
  limiter: Limiter;
  trustedClientIpHeader: string | null;
}>;

type StoredRow = {
  content_key: string;
  version: number;
  section: string;
  cefr: string;
  format: string;
  body_schema_version: number;
  body: Record<string, unknown>;
  resume_schema: string;
  body_sha256: string;
};

type LessonDto = Readonly<{
  key: string;
  version: number;
  section: LessonSection;
  cefr: string;
  format: string;
  bodySchemaVersion: number;
  locale: Locale;
  title: string;
  body: Record<string, unknown>;
  resumeSchema: unknown;
}>;

type ListQuery = Readonly<{ section?: LessonSection; locale: Locale; cursor?: string; size: number }>;

const invalid = () => problemResponse(problem(400, "Invalid request", "Check the lesson query and try again."));
const unavailable = () => problemResponse(problem(503, "Service Unavailable", "Lesson content is temporarily unavailable."));
const validSection = (value: string): value is LessonSection => SECTIONS.includes(value as LessonSection);
const validLocale = (value: string): value is Locale => LOCALES.includes(value as Locale);

function parseListQuery(url: URL): ListQuery | null {
  const allowed = new Set(["section", "locale", "cursor", "size"]);
  for (const key of url.searchParams.keys()) if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) return null;
  const rawSection = url.searchParams.get("section");
  if (rawSection !== null && !validSection(rawSection)) return null;
  const rawLocale = url.searchParams.get("locale") ?? "en";
  if (!validLocale(rawLocale)) return null;
  const cursor = url.searchParams.get("cursor") ?? undefined;
  if (cursor !== undefined && (!/^(reading|listening|speaking|writing):[a-z0-9-]{1,80}$/.test(cursor)
      || (rawSection !== null && !cursor.startsWith(`${rawSection}:`)))) return null;
  const rawSize = url.searchParams.get("size");
  const size = rawSize === null ? PAGE_SIZE_DEFAULT : Number(rawSize);
  if (!Number.isSafeInteger(size) || size < 1 || size > PAGE_SIZE_MAX) return null;
  return { section: rawSection ?? undefined, locale: rawLocale, cursor, size };
}

function localized(value: unknown, locale: Locale): unknown {
  if (Array.isArray(value)) return value.map(item => localized(item, locale));
  if (!value || typeof value !== "object") return value;
  const entries = Object.entries(value as Record<string, unknown>);
  const localeMap = entries.length > 0
    && entries.some(([key]) => key === "en")
    && entries.every(([key, item]) => (LOCALES as readonly string[]).includes(key) && typeof item === "string");
  if (localeMap) {
    const texts = value as Partial<Record<Locale, string>>;
    return texts[locale] ?? texts.en ?? value;
  }
  return Object.fromEntries(entries.map(([key, item]) => [key, localized(item, locale)]));
}

function bodyTitle(section: LessonSection, body: Record<string, unknown>, key: string): string {
  const child = (value: unknown, name: string): unknown => value && typeof value === "object" ? (value as Record<string, unknown>)[name] : undefined;
  const title = section === "speaking" ? child(child(body, "topic"), "title")
    : section === "listening" && "set" in body ? child(child(body, "set"), "title")
      : child(child(body, "lesson"), "title");
  return typeof title === "string" && title.trim() ? title : key;
}

function isResumeSchema(value: unknown): value is LessonDocument["resumeSchema"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const schema = value as Record<string, unknown>;
  const keys = Object.keys(schema);
  return schema.schemaVersion === 1
    && Array.isArray(schema.stepKeys) && schema.stepKeys.every(key => typeof key === "string" && key.length > 0)
    && (schema.itemCount === undefined || (Number.isSafeInteger(schema.itemCount) && (schema.itemCount as number) >= 0))
    && keys.every(key => key === "schemaVersion" || key === "stepKeys" || key === "itemCount");
}

function bodyLessonId(section: LessonSection, body: Record<string, unknown>): unknown {
  const nested = (value: unknown, key: string): unknown => value && typeof value === "object" ? (value as Record<string, unknown>)[key] : undefined;
  if (section === "speaking") return nested(nested(body, "topic"), "id");
  if (section === "listening" && "set" in body) return nested(nested(body, "set"), "id");
  return nested(nested(body, "lesson"), "id");
}

function toDto(row: StoredRow, locale: Locale): LessonDto {
  if (!validSection(row.section) || !row.body || typeof row.body !== "object" || !row.resume_schema) throw new Error("Invalid stored lesson.");
  const resumeSchema = JSON.parse(row.resume_schema) as unknown;
  if (!isResumeSchema(resumeSchema) || !Number.isSafeInteger(row.version) || row.version < 1) throw new Error("Invalid stored lesson metadata.");
  const document: LessonDocument = {
    key: row.content_key,
    section: row.section,
    cefr: row.cefr,
    format: row.format,
    bodySchemaVersion: row.body_schema_version as 1,
    body: row.body,
    resumeSchema,
    sha256: row.body_sha256.trim(),
  };
  if (document.bodySchemaVersion !== 1 || documentIssues(document).length
      || bodyLessonId(document.section, document.body) !== document.key.split(":")[1]
      || documentHash(document) !== document.sha256) {
    throw new Error("Published lesson failed its integrity check.");
  }
  const body = localized(document.body, locale) as Record<string, unknown>;
  return {
    key: document.key, version: row.version, section: document.section, cefr: document.cefr, format: document.format,
    bodySchemaVersion: document.bodySchemaVersion, locale, title: bodyTitle(document.section, body, document.key),
    body, resumeSchema: document.resumeSchema,
  };
}

function cacheHeaders(etag: string) {
  return { "Cache-Control": CACHE_CONTROL, "ETag": etag, "X-Content-Type-Options": "nosniff" };
}

function etagFor(value: unknown): string {
  return `"${createHash("sha256").update(JSON.stringify(value)).digest("hex")}"`;
}

function notModified(request: Request, etag: string): boolean {
  const value = request.headers.get("if-none-match");
  return value !== null && value.split(",").some(candidate => candidate.trim() === "*" || candidate.trim() === etag);
}

async function rateLimit(request: Request, deps: LessonContentDeps): Promise<Response | null> {
  try {
    const id = anonymousClientId(request.headers, deps.trustedClientIpHeader);
    return await deps.limiter.consume("public-lesson-content", id, REQUESTS_PER_MINUTE, 60_000)
      ? null : problemResponse(problem(429, "Too Many Requests", "Lesson content request limit reached."), { "Retry-After": "60" });
  } catch (error) {
    if (error instanceof LimiterUnavailableError) return unavailable();
    throw error;
  }
}

async function listLessons(request: Request, deps: LessonContentDeps, query: ListQuery): Promise<Response> {
  const where: string[] = ["status='PUBLISHED'", "published_key=content_key", "archived_at IS NULL", "section IS NOT NULL"];
  const values: unknown[] = [];
  if (query.section) { values.push(query.section); where.push(`section=$${values.length}`); }
  if (query.cursor) { values.push(query.cursor); where.push(`content_key > $${values.length}`); }
  values.push(query.size + 1);
  const result = await deps.db.query<StoredRow>(`SELECT content_key,version,section,cefr,format,body_schema_version,body,resume_schema,body_sha256
    FROM lessons WHERE ${where.join(" AND ")} ORDER BY content_key ASC LIMIT $${values.length}`, values);
  const hasMore = result.rows.length > query.size;
  const rows = hasMore ? result.rows.slice(0, query.size) : result.rows;
  const items = rows.map(row => toDto(row, query.locale));
  const nextCursor = hasMore && items.length ? items[items.length - 1].key : null;
  const responseBody = { items, nextCursor, locale: query.locale };
  const etag = etagFor(responseBody);
  const headers = cacheHeaders(etag);
  if (notModified(request, etag)) return new Response(null, { status: 304, headers });
  return Response.json(responseBody, { headers });
}

async function getLesson(request: Request, deps: LessonContentDeps, key: string, locale: Locale): Promise<Response> {
  const result = await deps.db.query<StoredRow>(`SELECT content_key,version,section,cefr,format,body_schema_version,body,resume_schema,body_sha256
    FROM lessons WHERE content_key=$1 AND status='PUBLISHED' AND published_key=content_key AND archived_at IS NULL AND section IS NOT NULL`, [key]);
  const row = result.rows[0];
  if (!row) return problemResponse(problem(404, "Lesson not found", "No published lesson was found."));
  const lesson = toDto(row, locale);
  const etag = etagFor(lesson);
  const headers = cacheHeaders(etag);
  if (notModified(request, etag)) return new Response(null, { status: 304, headers });
  return Response.json(lesson, { headers });
}

/** Public GET /api/v1/lessons and /api/v1/lessons/{section}/{lessonId}. */
export async function handleLessonContent(request: Request, deps: LessonContentDeps, lessonPath?: readonly string[]): Promise<Response> {
  if (request.method !== "GET") return problemResponse(problem(405, "Method Not Allowed"), { Allow: "GET" });
  const limited = await rateLimit(request, deps);
  if (limited) return limited;
  const url = new URL(request.url);
  if (lessonPath === undefined) {
    const query = parseListQuery(url);
    if (!query) return invalid();
    try { return await listLessons(request, deps, query); }
    catch { return unavailable(); }
  }
  if (lessonPath.length !== 2 || !validSection(lessonPath[0]) || !/^[a-z0-9-]{1,80}$/.test(lessonPath[1])) return problemResponse(problem(404, "Not Found"));
  for (const name of url.searchParams.keys()) if (name !== "locale" || url.searchParams.getAll(name).length !== 1) return invalid();
  const localeValue = url.searchParams.get("locale") ?? "en";
  if (!validLocale(localeValue)) return invalid();
  try { return await getLesson(request, deps, `${lessonPath[0]}:${lessonPath[1]}`, localeValue); }
  catch { return unavailable(); }
}
