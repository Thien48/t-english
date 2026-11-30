import { afterAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomBytes, randomUUID } from "node:crypto";
import { collectLessonDocuments, documentHash, type LessonDocument } from "@/server/content/lesson-documents";
import { runImport } from "@/server/content/import-lessons";
import { createLimiter } from "@/server/rate-limit";
import { call, clock, pool as fixturePool, rawDb } from "./owner-harness";
import type { LessonContentDeps } from "@/server/content/read-api";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 2 });
const document = collectLessonDocuments().find(item => item.key.startsWith("reading:"))!;
const fallbackDocument = (): LessonDocument => {
  const lesson = document.body.lesson as Record<string, unknown>;
  const translation = lesson.translation as Record<string, string>;
  const body = { ...document.body, lesson: { ...lesson, translation: { en: translation.en, es: translation.es } } };
  const draft = { ...document, body };
  return { ...draft, sha256: documentHash(draft) };
};
const deps: LessonContentDeps = {
  db: rawDb,
  limiter: createLimiter(rawDb, randomBytes(32), clock),
  trustedClientIpHeader: "x-test-client-ip",
};

async function seedPublished(source: LessonDocument = document) {
  const client = await pool.connect();
  try { return await runImport(client, [source], "apply", new Date("2026-02-01T00:00:00Z")); }
  finally { client.release(); }
}

const clean = async () => {
  await pool.query("DELETE FROM lessons WHERE section IS NOT NULL");
  await pool.query("DELETE FROM next_rate_windows WHERE scope='public-lesson-content'");
};
beforeEach(clean);
afterAll(async () => { await clean(); await pool.end(); await fixturePool.end(); });
const request = (path: string, headers: Record<string, string> = {}) => call(path, null, { headers, overrides: { lessonContent: deps } });

it("returns only published documents and never serializes the separate grading schema", async () => {
  await seedPublished();
  const body = document.body;
  await pool.query(`INSERT INTO lessons (id,content_key,version,status,resume_schema,section,cefr,format,body_schema_version,body,body_sha256)
    VALUES ($1,'reading:private-draft',1,'DRAFT',$2,'reading',$3,$4,1,$5::jsonb,$6)`,
  [randomUUID(), JSON.stringify(document.resumeSchema), document.cefr, document.format, JSON.stringify(body), document.sha256]);
  await pool.query(`INSERT INTO lessons (id,content_key,version,status,resume_schema,published_at,archived_at,section,cefr,format,body_schema_version,body,body_sha256)
    VALUES ($1,'reading:archived-only',1,'ARCHIVED', $2,now(),now(),'reading',$3,$4,1,$5::jsonb,$6)`,
  [randomUUID(), JSON.stringify(document.resumeSchema), document.cefr, document.format, JSON.stringify(body), document.sha256]);

  const response = await request("/api/v1/lessons?section=reading&locale=vi&size=50", { "x-test-client-ip": "192.0.2.20" });
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toContain("public");
  const page = await response.json();
  expect(page.items.map((item: { key: string }) => item.key)).toEqual([document.key]);
  expect(page.items[0]).not.toHaveProperty("id");
  expect(page.items[0]).not.toHaveProperty("gradingSchema");
  expect(JSON.stringify(page)).not.toContain("grading_schema");
  const sourceTranslation = (body.lesson as { translation: Record<string, string> }).translation;
  expect(page.items[0].body.lesson.translation).toEqual(sourceTranslation.vi);
});

it("returns a cache validator for published details and rejects unknown keys and bad locales", async () => {
  const partial = fallbackDocument();
  await seedPublished(partial);
  const fallback = await request(`/api/v1/lessons/${partial.section}/${partial.key.split(":")[1]}?locale=vi`, { "x-test-client-ip": "192.0.2.24" });
  expect(fallback.status).toBe(200);
  expect((await fallback.json()).body.lesson.translation).toBe((partial.body.lesson as { translation: Record<string, string> }).translation.en);
  const detail = await request(`/api/v1/lessons/${document.section}/${document.key.split(":")[1]}?locale=en`, { "x-test-client-ip": "192.0.2.21" });
  expect(detail.status).toBe(200);
  const item = await detail.json();
  expect(item.locale).toBe("en");
  expect(detail.headers.get("etag")).toBeTruthy();
  const cached = await request(`/api/v1/lessons/${document.section}/${document.key.split(":")[1]}?locale=en`, {
    "x-test-client-ip": "192.0.2.21", "if-none-match": detail.headers.get("etag")!,
  });
  expect(cached.status).toBe(304);
  expect(cached.headers.get("cache-control")).toBe(detail.headers.get("cache-control"));
  for (const key of ["reading:private-draft", "reading:archived-only", "reading:missing"]) {
    const response = await request(`/api/v1/lessons/reading/${key.split(":")[1]}?locale=en`, { "x-test-client-ip": "192.0.2.22" });
    expect([response.status, response.headers.get("content-type")]).toEqual([404, "application/problem+json"]);
  }
  const badLocale = await request(`/api/v1/lessons/reading/${document.key.split(":")[1]}?locale=fr`, { "x-test-client-ip": "192.0.2.23" });
  expect([badLocale.status, badLocale.headers.get("content-type")]).toEqual([400, "application/problem+json"]);
});

it("limits public requests by the trusted client header and fails closed on the next request", async () => {
  for (let i = 0; i < 120; i++) {
    const response = await request("/api/v1/lessons?section=reading", { "x-test-client-ip": "192.0.2.30", "x-forwarded-for": `198.51.100.${i % 200}` });
    expect(response.status).toBe(200);
  }
  const limited = await request("/api/v1/lessons?section=reading", { "x-test-client-ip": "192.0.2.30", "x-forwarded-for": "203.0.113.99" });
  expect([limited.status, limited.headers.get("content-type"), limited.headers.get("cache-control"), limited.headers.get("retry-after")])
    .toEqual([429, "application/problem+json", "no-store", "60"]);
  const otherClient = await request("/api/v1/lessons?section=reading", { "x-test-client-ip": "192.0.2.31" });
  expect(otherClient.status).toBe(200);
});
