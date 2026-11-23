import { afterAll, beforeEach, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";

// CONTENT-003 (V20) database rules for lesson documents on the disposable PostgreSQL 17. Ported from the Spring
// LessonDocumentSchemaIntegrationTests when BE/ was retired (ARCH-007).
if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString() });
const RESUME = '{"schemaVersion":1,"stepKeys":["read","questions"],"itemCount":3}';
const SHA = "a".repeat(64);
const PREFIX = "reading:v20-test-";

const clean = () => pool.query("DELETE FROM lessons WHERE content_key LIKE 'reading:v20-test-%' OR content_key LIKE 'listening:v20-test-%' OR content_key LIKE 'grammar:v20-test-%' OR content_key LIKE 'v20.legacy.%'");
beforeEach(clean);
afterAll(async () => { await clean(); await pool.end(); });

type Row = { key: string; version?: number; status?: "DRAFT" | "PUBLISHED" | "ARCHIVED"; section?: string | null; cefr?: string | null; body?: string | null; sha?: string | null; publishedKey?: string | null; schemaVersion?: number | null };
async function insert(row: Row) {
  const { key, version = 1, status = "DRAFT", section = "reading", cefr = "A2", body = "{}", sha = SHA, publishedKey = null, schemaVersion = 1 } = row;
  const id = randomUUID();
  await pool.query(`INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at, archived_at, section, cefr, format, body_schema_version, body, body_sha256, published_key)
    VALUES ($1, $2, $3, $4, $5, ${status === "DRAFT" ? "NULL" : "now()"}, ${status === "ARCHIVED" ? "now()" : "NULL"}, $6, $7, ${section === null ? "NULL" : "'story'"}, $8, $9::jsonb, $10, $11)`,
  [id, key, version, status, RESUME, section, cefr, schemaVersion, body, sha, publishedKey]);
  return id;
}
const published = (key: string, version: number) => insert({ key, version, status: "PUBLISHED", body: '{"title":"A day out"}', publishedKey: key });

it("accepts a complete published document and keeps the body", async () => {
  const id = await published(`${PREFIX}complete`, 1);
  const row = (await pool.query("SELECT section, cefr, body_schema_version, published_key, body->>'title' AS title FROM lessons WHERE id = $1", [id])).rows[0];
  expect(row).toEqual({ section: "reading", cefr: "A2", body_schema_version: 1, published_key: `${PREFIX}complete`, title: "A day out" });
});

it("rejects incomplete or malformed documents, including NULLs that a CHECK would treat as UNKNOWN", async () => {
  const key = `${PREFIX}bad`;
  for (const row of [
    { key, body: null }, { key, section: "listening" }, { key: "grammar:v20-test-x", section: "grammar" }, { key, cefr: "D1" },
    { key, sha: "abc" }, { key: PREFIX + "x".repeat(80) }, { key, schemaVersion: null }, { key, schemaVersion: 0 },
  ] satisfies Row[]) await expect(insert(row), JSON.stringify(row)).rejects.toThrow(/violates check constraint/);
  expect((await pool.query("SELECT count(*)::int AS n FROM lessons WHERE content_key LIKE '%v20-test-%'")).rows[0].n).toBe(0);
});

it("requires published_key to mirror the content key only while published", async () => {
  await expect(insert({ key: `${PREFIX}nokey`, status: "PUBLISHED" })).rejects.toThrow(/ck_lessons_published_key/);
  await expect(insert({ key: `${PREFIX}wrongkey`, status: "PUBLISHED", publishedKey: `${PREFIX}other` })).rejects.toThrow(/ck_lessons_published_key/);
  await expect(insert({ key: `${PREFIX}draftkey`, publishedKey: `${PREFIX}draftkey` })).rejects.toThrow(/ck_lessons_published_key/);
});

it("allows only one published version per key and never the same version twice", async () => {
  const key = `${PREFIX}twice`;
  await published(key, 1);
  await expect(published(key, 2)).rejects.toThrow(/uq_lessons_published_key/);
  await expect(insert({ key, version: 1 })).rejects.toThrow(/uq_lessons_content_version/);
});

it("lets a new version publish after the old one is archived", async () => {
  const key = `${PREFIX}versions`;
  const first = await published(key, 1);
  const second = await insert({ key, version: 2, body: '{"title":"v2"}', sha: "b".repeat(64) });
  await pool.query("UPDATE lessons SET status = 'ARCHIVED', archived_at = now(), published_key = NULL WHERE id = $1", [first]);
  await pool.query("UPDATE lessons SET status = 'PUBLISHED', published_at = now(), published_key = content_key WHERE id = $1", [second]);
  expect((await pool.query("SELECT version FROM lessons WHERE published_key = $1", [key])).rows).toEqual([{ version: 2 }]);
});

it("keeps legacy rows without a document valid, but they cannot claim a published key or half a document", async () => {
  const id = randomUUID();
  await pool.query(`INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at) VALUES ($1, $2, 1, 'PUBLISHED', '{"schemaVersion":1,"stepKey":"start"}', now())`, [id, `v20.legacy.${id}`]);
  expect((await pool.query("SELECT count(*)::int AS n FROM lessons WHERE id = $1 AND section IS NULL AND published_key IS NULL", [id])).rows[0].n).toBe(1);
  await expect(pool.query("UPDATE lessons SET published_key = content_key WHERE id = $1", [id])).rejects.toThrow(/ck_lessons_published_key/);
  await expect(pool.query("UPDATE lessons SET cefr = 'A1' WHERE id = $1", [id])).rejects.toThrow(/ck_lessons_document_complete/);
});
