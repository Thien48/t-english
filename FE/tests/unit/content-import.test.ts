import { describe, expect, it } from "vitest";
import allowlist from "@/server/progress/lesson-activity-keys.json";
import { canonicalJson, contentHash } from "@/server/content/canonical";
import { documentIssues, MAX_DOCUMENT_BYTES } from "@/server/content/document-schemas";
import { planImport, planReport, sourceErrors, type StoredLesson } from "@/server/content/import-plan";
import { collectLessonDocuments, documentHash, type LessonDocument } from "@/server/content/lesson-documents";

// CONTENT-004: the import planner and its source checks. The database side runs in tests/server/content-import.test.ts.
const documents = collectLessonDocuments();
const reading = documents.find(document => document.key.startsWith("reading:"))!;

function stored(document: LessonDocument, version: number, status: StoredLesson["status"], change: Partial<StoredLesson> = {}): StoredLesson {
  return {
    id: `${document.key}#${version}`, key: document.key, version, status, section: document.section, cefr: document.cefr, format: document.format,
    bodySchemaVersion: 1, body: document.body, resumeSchema: JSON.stringify(document.resumeSchema), sha256: document.sha256, ...change,
  };
}
const edited = (document: LessonDocument): LessonDocument => {
  const body = { ...document.body, lesson: { ...(document.body.lesson as object), title: "A changed title" } };
  return { ...document, body, sha256: documentHash({ ...document, body }) };
};

describe("lesson documents", () => {
  it("cover exactly the PROGRESS-005 lesson keys and all pass their section schema", () => {
    expect(documents.map(document => document.key).sort()).toEqual([...allowlist].sort());
    for (const document of documents) expect(documentIssues(document), document.key).toEqual([]);
    expect(sourceErrors(documents, allowlist, [])).toEqual([]);
  });

  it("attach listening practice extras and give every document a resume schema the progress services accept", () => {
    const listening = documents.find(document => document.format === "recorded")!;
    expect(Object.keys(listening.body).sort()).toEqual(["dictation", "extraQuestions", "gaps", "lesson"]);
    for (const document of documents) {
      expect(document.resumeSchema.schemaVersion).toBe(1);
      for (const step of document.resumeSchema.stepKeys) expect(step).toMatch(/^[A-Za-z0-9._:-]{1,120}$/);
    }
  });

  it("hash canonically, so key order (as PostgreSQL JSONB reorders it) never looks like a change", () => {
    expect(canonicalJson({ b: [2, { d: 1, c: null }], a: "x" })).toBe('{"a":"x","b":[2,{"c":null,"d":1}]}');
    expect(contentHash({ a: 1, b: 2 })).toBe(contentHash({ b: 2, a: 1 }));
    const reverse = (value: unknown): unknown => Array.isArray(value) ? value.map(reverse)
      : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).reverse().map(([key, item]) => [key, reverse(item)])) : value;
    const reordered = reverse(reading.body) as Record<string, unknown>;
    expect(JSON.stringify(reordered)).not.toBe(JSON.stringify(reading.body));
    expect(documentHash({ ...reading, body: reordered })).toBe(reading.sha256);
    expect(edited(reading).sha256).not.toBe(reading.sha256);
  });
});

describe("source checks refuse the whole import (AC1)", () => {
  it("rejects malformed bodies, keys, sizes and missing translations", () => {
    const lesson = reading.body.lesson as Record<string, unknown>;
    const broken: LessonDocument[] = [
      { ...reading, body: { lesson: { ...lesson, translation: { en: "x", vi: "", es: "y" } } } },
      { ...reading, body: { lesson: { ...lesson, questions: [] } } },
      { ...reading, body: { lesson: { ...lesson, unexpected: true } } },
      { ...reading, key: "reading:Bad_Key" },
      { ...reading, key: "listening:x" },
      { ...reading, cefr: "D1" },
      { ...reading, body: { lesson: { ...lesson, paragraphs: ["x".repeat(MAX_DOCUMENT_BYTES)] } } },
    ];
    for (const document of broken) expect(documentIssues(document).length, document.key).toBeGreaterThan(0);
  });

  it("rejects duplicates, allowlist drift and course validator issues", () => {
    expect(sourceErrors([...documents, reading], allowlist, [])).toContain(`${reading.key}: duplicate key`);
    expect(sourceErrors(documents, allowlist.slice(1), []).join("\n")).toMatch(/allowlist/);
    expect(sourceErrors(documents, allowlist, ["evidence u01-r-01: quote missing"])).toEqual(["course validator: evidence u01-r-01: quote missing"]);
  });
});

describe("planImport (AC2)", () => {
  it("publishes every lesson as version 1 into an empty table, then finds nothing to do", () => {
    const first = planImport(documents, []);
    expect(first.errors).toEqual([]);
    expect(first.publish.map(item => [item.kind, item.version])).toEqual(documents.map(() => ["new", 1]));
    const second = planImport(documents, first.publish.map(item => stored(item.document, item.version, "PUBLISHED")));
    expect(second).toEqual({ publish: [], unchanged: documents.map(document => document.key).sort(), archive: [], errors: [] });
  });

  it("gives a changed lesson a new version that replaces, and never edits, the published one", () => {
    const old = stored(reading, 1, "PUBLISHED"), older = stored(reading, 2, "ARCHIVED", { version: 2 });
    const plan = planImport([edited(reading)], [old, older]);
    expect(plan.publish).toHaveLength(1);
    expect(plan.publish[0]).toMatchObject({ kind: "changed", version: 3, replaces: old });
  });

  it("archives a lesson removed from the source and restores it later under a new version", () => {
    const archived = planImport([], [stored(reading, 1, "PUBLISHED")]);
    expect(archived.archive.map(row => row.key)).toEqual([reading.key]);
    expect(planImport([], [stored(reading, 1, "ARCHIVED")])).toEqual({ publish: [], unchanged: [], archive: [], errors: [] });
    const restored = planImport([reading], [stored(reading, 1, "ARCHIVED")]);
    expect(restored.publish[0]).toMatchObject({ kind: "restored", version: 2 });
    expect(restored.publish[0].replaces).toBeUndefined();
  });

  it("refuses rows edited outside the import, unexpected drafts and legacy key collisions", () => {
    const tampered = stored(reading, 1, "PUBLISHED", { body: { lesson: { title: "edited in SQL" } } });
    expect(planImport([reading], [tampered]).errors.join()).toMatch(/no longer matches its hash/);
    expect(planImport([reading], [stored(reading, 1, "DRAFT")]).errors.join()).toMatch(/unexpected DRAFT/);
    const legacy = stored(reading, 1, "PUBLISHED", { section: null, cefr: null, format: null, bodySchemaVersion: null, body: null, sha256: null });
    expect(planImport([reading], [legacy]).errors.join()).toMatch(/legacy lesson row/);
    // Legacy rows that the source does not use are left alone.
    expect(planImport([], [legacy])).toEqual({ publish: [], unchanged: [], archive: [], errors: [] });
  });

  it("reports every category with versions", () => {
    const plan = planImport([edited(reading), documents[1]], [stored(reading, 1, "PUBLISHED"), stored(documents[2], 1, "PUBLISHED")]);
    const report = planReport(plan, "dry run");
    expect(report.split("\n")[0]).toBe("lesson import (dry run): 1 new, 1 changed, 0 restored, 1 archived, 0 unchanged");
    expect(report).toContain(`changed: ${reading.key}@v2`);
    expect(report).toContain(`archived: ${documents[2].key}@v1`);
  });
});

it("is never imported by the web app (AC3: no import at startup)", async () => {
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join, resolve } = await import("node:path");
  const files: string[] = [];
  const walk = (dir: string) => { for (const name of readdirSync(dir)) { const path = join(dir, name); if (statSync(path).isDirectory()) walk(path); else if (/\.(ts|tsx|mjs)$/.test(name)) files.push(path); } };
  // Everything the web app can load: routes, components, features, libraries, i18n and the rest of the server code.
  for (const dir of ["app", "components", "features", "lib", "i18n", "server"]) walk(resolve(__dirname, "../../src", dir));
  const importers = files.filter(path => !path.includes(join("server", "content")) && readFileSync(path, "utf8").includes("server/content/"));
  expect(importers).toEqual([]);
});
