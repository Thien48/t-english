import { afterAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { main, runImport } from "@/server/content/import-lessons";
import { collectLessonDocuments, documentHash, type LessonDocument } from "@/server/content/lesson-documents";

// CONTENT-004 on the harness-owned disposable PostgreSQL 17 (V20 schema): idempotent publish, new versions instead of
// in-place edits, archiving, refusal on tampered rows, read-only dry runs and serialized concurrent imports.
if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 4 });
const documents = collectLessonDocuments();
const reading = documents.find(document => document.key.startsWith("reading:"))!;

const clean = () => pool.query("DELETE FROM lessons WHERE section IS NOT NULL");
beforeEach(clean);
afterAll(async () => { await clean(); await pool.end(); });

async function importWith(source: readonly LessonDocument[], mode: "dry-run" | "apply") {
  const client = await pool.connect();
  try { return await runImport(client, source, mode); } finally { client.release(); }
}
const rows = async () => (await pool.query<{ content_key: string; version: number; status: string; body_sha256: string; title: string | null }>(
  "SELECT content_key, version, status, body_sha256, body->'lesson'->>'title' AS title FROM lessons WHERE section IS NOT NULL ORDER BY content_key, version")).rows;
const edited = (document: LessonDocument): LessonDocument => {
  const body = { ...document.body, lesson: { ...(document.body.lesson as object), title: "A changed title" } };
  return { ...document, body, sha256: documentHash({ ...document, body }) };
};

it("publishes every lesson once and a second run changes nothing (JSONB round trip keeps the hash)", async () => {
  const first = await importWith(documents, "apply");
  expect(first.errors).toEqual([]);
  expect(first.publish).toHaveLength(documents.length);
  const published = await rows();
  expect(published).toHaveLength(documents.length);
  expect(published.every(row => row.version === 1 && row.status === "PUBLISHED")).toBe(true);
  const second = await importWith(documents, "apply");
  expect(second).toEqual({ publish: [], unchanged: documents.map(document => document.key).sort(), archive: [], errors: [] });
  expect(await rows()).toEqual(published);
});

it("a dry run reports the plan and writes nothing", async () => {
  const plan = await importWith(documents, "dry-run");
  expect(plan.publish).toHaveLength(documents.length);
  expect(await rows()).toEqual([]);
});

it("a changed lesson becomes a new version and the old published body is kept, archived, untouched", async () => {
  await importWith([reading], "apply");
  const before = (await rows())[0];
  const plan = await importWith([edited(reading)], "apply");
  expect(plan.publish.map(item => [item.kind, item.version])).toEqual([["changed", 2]]);
  const after = await rows();
  expect(after.map(row => [row.version, row.status, row.title])).toEqual([[1, "ARCHIVED", before.title], [2, "PUBLISHED", "A changed title"]]);
  expect(after[0].body_sha256).toBe(before.body_sha256);
});

it("archives lessons removed from the source and restores them as a newer version", async () => {
  await importWith([reading], "apply");
  expect((await importWith([], "apply")).archive).toHaveLength(1);
  expect((await rows()).map(row => row.status)).toEqual(["ARCHIVED"]);
  expect((await importWith([reading], "apply")).publish[0]).toMatchObject({ kind: "restored", version: 2 });
  expect((await rows()).map(row => [row.version, row.status])).toEqual([[1, "ARCHIVED"], [2, "PUBLISHED"]]);
});

it("refuses to import over a row edited outside the import and leaves the database unchanged", async () => {
  await importWith([reading], "apply");
  await pool.query("UPDATE lessons SET body = jsonb_set(body, '{lesson,title}', '\"edited in SQL\"') WHERE content_key = $1", [reading.key]);
  const before = await rows();
  const plan = await importWith([edited(reading)], "apply");
  expect(plan.errors.join()).toMatch(/no longer matches its hash/);
  expect(await rows()).toEqual(before);
});

it("serializes concurrent imports so both finish without a duplicate published version", async () => {
  const results = await Promise.all([importWith([reading], "apply"), importWith([reading], "apply")]);
  expect(results.map(plan => plan.errors)).toEqual([[], []]);
  expect(results.map(plan => plan.publish.length).sort()).toEqual([0, 1]);
  expect((await rows()).map(row => [row.version, row.status])).toEqual([[1, "PUBLISHED"]]);
});

it("the command defaults to a dry run, needs --apply to write, and never prints the database URL", async () => {
  const lines: string[] = [];
  const out = { log: (line: string) => lines.push(line), error: (line: string) => lines.push(line) };
  expect(await main([], { DATABASE_URL: url.toString() }, out)).toBe(0);
  expect(lines.join("\n")).toMatch(/dry run only: nothing was written/);
  expect(await rows()).toEqual([]);
  expect(await main(["--apply"], { DATABASE_URL: url.toString() }, out)).toBe(0);
  expect(await rows()).toHaveLength(documents.length);
  expect(await main(["--apply", "--check"], {}, out)).toBe(2);
  expect(await main([], { DATABASE_URL: "mysql://x" }, out)).toBe(2);
  expect(lines.join("\n")).not.toContain(url.password);
});
