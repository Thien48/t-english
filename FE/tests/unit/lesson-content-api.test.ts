import { expect, it, vi } from "vitest";
import { collectLessonDocuments, documentHash, type LessonDocument } from "@/server/content/lesson-documents";
import { handleLessonContent, type LessonContentDeps } from "@/server/content/read-api";
import type { Database } from "@/server/db";
import { LimiterUnavailableError } from "@/server/rate-limit";

const documents = collectLessonDocuments().filter(item => item.section === "reading").slice(0, 2);
const document = documents[0]!;
const rowFor = (item: typeof document) => ({
  content_key: item.key, version: 1, section: item.section, cefr: item.cefr, format: item.format,
  body_schema_version: item.bodySchemaVersion, body: item.body, resume_schema: JSON.stringify(item.resumeSchema), body_sha256: item.sha256,
});
const row = rowFor(document);
const withMissingVietnamese = (): LessonDocument => {
  const lesson = document.body.lesson as Record<string, unknown>;
  const translation = lesson.translation as Record<string, string>;
  const body = { ...document.body, lesson: { ...lesson, translation: { en: translation.en, es: translation.es } } };
  const draft = { ...document, body };
  return { ...draft, sha256: documentHash(draft) };
};
const fake = (result = [row], consume = vi.fn(async () => true)): LessonContentDeps => ({
  db: { query: vi.fn(async () => ({ rows: result, rowCount: result.length })) } as unknown as Database,
  limiter: { consume, reserveDaily: async () => true, acquireLease: async () => null },
  trustedClientIpHeader: "x-test-ip",
});
const request = (path: string, init: RequestInit = {}) => new Request(`http://localhost${path}`, init);

it("serves a locale-resolved paginated response with public caching and an ETag", async () => {
  const deps = fake(documents.map(rowFor).sort((left, right) => left.content_key.localeCompare(right.content_key)));
  const response = await handleLessonContent(request("/api/v1/lessons?section=reading&locale=vi&size=1"), deps);
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toContain("public");
  expect(response.headers.get("etag")).toMatch(/^"[a-f0-9]{64}"$/);
  const body = await response.json();
  expect(body).toMatchObject({ locale: "vi" });
  expect(body.items).toHaveLength(1);
  expect(body.nextCursor).toBe(body.items[0].key);
  const expected = documents.find(item => item.key === body.items[0].key)!;
  expect(body.items[0].body.lesson.translation).toBe((expected.body.lesson as { translation: Record<string, string> }).translation.vi);
  const cached = await handleLessonContent(request("/api/v1/lessons?section=reading&locale=vi&size=1", { headers: { "If-None-Match": response.headers.get("etag")! } }), deps);
  expect(cached.status).toBe(304);
  expect(cached.headers.get("cache-control")).toBe(response.headers.get("cache-control"));
});

it("rejects malformed locales, duplicate and unknown query fields while rate limiting all GETs", async () => {
  const consume = vi.fn(async () => true);
  for (const path of ["?locale=fr", "?section=reading&section=writing", "?size=51", "?page=0"]) {
    const response = await handleLessonContent(request(`/api/v1/lessons${path}`), fake([row], consume));
    expect([response.status, response.headers.get("content-type")]).toEqual([400, "application/problem+json"]);
  }
  expect(consume).toHaveBeenCalledTimes(4);
});

it("falls back to English for a published translation missing the requested locale", async () => {
  const fallback = withMissingVietnamese();
  const deps = fake([rowFor(fallback)]);
  const response = await handleLessonContent(request(`/api/v1/lessons/${fallback.section}/${fallback.key.split(":")[1]}?locale=vi`), deps, [fallback.section, fallback.key.split(":")[1]]);
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body.body.lesson.translation).toBe((fallback.body.lesson as { translation: Record<string, string> }).translation.en);
});

it("returns problem details for missing documents, wrong methods, limits and limiter outages", async () => {
  const missing = await handleLessonContent(request("/api/v1/lessons/reading/missing"), fake([]), ["reading", "missing"]);
  expect(missing.status).toBe(404);
  const method = await handleLessonContent(request("/api/v1/lessons", { method: "POST" }), fake());
  expect([method.status, method.headers.get("allow"), method.headers.get("content-type")]).toEqual([405, "GET", "application/problem+json"]);
  const limited = await handleLessonContent(request("/api/v1/lessons", { headers: { "x-test-ip": "192.0.2.10" } }), fake([row], vi.fn(async () => false)));
  expect([limited.status, limited.headers.get("retry-after"), limited.headers.get("cache-control")]).toEqual([429, "60", "no-store"]);
  const unavailable = await handleLessonContent(request("/api/v1/lessons"), fake([row], vi.fn(async () => { throw new LimiterUnavailableError(); })));
  expect([unavailable.status, unavailable.headers.get("content-type")]).toEqual([503, "application/problem+json"]);
});

it("serves every published document shape: lesson, exam set, speaking topic and exam task", async () => {
  // Reading exam sets ({ set }) and speaking exam tasks ({ task }) were rejected as 503 by the id check before this case existed.
  const all = collectLessonDocuments();
  for (const item of all) {
    const id = item.key.split(":")[1];
    const response = await handleLessonContent(request(`/api/v1/lessons/${item.section}/${id}?locale=vi`), fake([rowFor(item)]), [item.section, id]);
    expect([item.key, response.status]).toEqual([item.key, 200]);
    const body = await response.json();
    expect([item.key, body.title]).not.toEqual([item.key, item.key]);
  }
  expect(new Set(all.map(item => Object.keys(item.body).find(key => ["lesson", "set", "topic", "task"].includes(key))))).toEqual(new Set(["lesson", "set", "topic", "task"]));
});

it("fails closed when a stored published body no longer matches its schema or digest", async () => {
  const altered = { ...row, body_sha256: "0".repeat(64) };
  const response = await handleLessonContent(request(`/api/v1/lessons/${document.section}/${document.key.split(":")[1]}`), fake([altered]), [document.section, document.key.split(":")[1]]);
  expect(response.status).toBe(503);
  expect(await response.json()).not.toHaveProperty("body_sha256");
});
