// CONTENT-004: decides what the lesson import does, without touching the database. Published versions are immutable
// (ADR 0006, plan 0018): a changed lesson gets a new version and the old row is archived, never edited in place.
import { documentIssues } from "./document-schemas";
import { documentHash, type LessonDocument, type ResumeSchema } from "./lesson-documents";

/** A `lessons` row as the import reads it. `section` is null for legacy V6-shaped rows. */
export type StoredLesson = {
  id: string;
  key: string;
  version: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  section: string | null;
  cefr: string | null;
  format: string | null;
  bodySchemaVersion: number | null;
  body: Record<string, unknown> | null;
  resumeSchema: string;
  sha256: string | null;
};

export type Publish = { document: LessonDocument; version: number; kind: "new" | "changed" | "restored"; replaces?: StoredLesson };
export type ImportPlan = { publish: Publish[]; unchanged: string[]; archive: StoredLesson[]; errors: string[] };

/** Source checks that must all pass before any database work (AC1). */
export function sourceErrors(documents: readonly LessonDocument[], allowlist: readonly string[], courseIssues: readonly string[]): string[] {
  const errors = courseIssues.map(issue => `course validator: ${issue}`);
  const keys = documents.map(document => document.key);
  for (const key of new Set(keys.filter((key, index) => keys.indexOf(key) !== index))) errors.push(`${key}: duplicate key`);
  for (const document of documents) for (const issue of documentIssues(document)) errors.push(`${document.key}: ${issue}`);
  const sorted = [...new Set(keys)].sort(), expected = [...allowlist].sort();
  if (JSON.stringify(sorted) !== JSON.stringify(expected)) errors.push("lesson keys differ from the PROGRESS-005 allowlist (regenerate it with UPDATE_LESSON_KEYS=1)");
  return errors;
}

function storedHash(row: StoredLesson): string | null {
  if (row.section === null || row.cefr === null || row.format === null || row.bodySchemaVersion !== 1 || row.body === null) return null;
  let resumeSchema: ResumeSchema;
  try { resumeSchema = JSON.parse(row.resumeSchema) as ResumeSchema; } catch { return null; }
  return documentHash({ section: row.section as LessonDocument["section"], cefr: row.cefr, format: row.format, bodySchemaVersion: 1, body: row.body, resumeSchema });
}

export function planImport(documents: readonly LessonDocument[], stored: readonly StoredLesson[]): ImportPlan {
  const plan: ImportPlan = { publish: [], unchanged: [], archive: [], errors: [] };
  const rowsByKey = new Map<string, StoredLesson[]>();
  for (const row of stored) rowsByKey.set(row.key, [...(rowsByKey.get(row.key) ?? []), row]);
  const source = new Map(documents.map(document => [document.key, document]));

  for (const key of [...new Set([...source.keys(), ...rowsByKey.keys()])].sort()) {
    const rows = rowsByKey.get(key) ?? [], document = source.get(key);
    if (rows.some(row => row.section === null)) { if (document) plan.errors.push(`${key}: a legacy lesson row already uses this key`); continue; }
    if (rows.some(row => row.status === "DRAFT")) { plan.errors.push(`${key}: unexpected DRAFT row; only the import writes lesson documents`); continue; }
    const tampered = rows.filter(row => storedHash(row) !== row.sha256);
    if (tampered.length) { plan.errors.push(`${key}: stored version ${tampered.map(row => row.version).join(", ")} no longer matches its hash (edited outside the import)`); continue; }
    const published = rows.find(row => row.status === "PUBLISHED");
    const nextVersion = Math.max(0, ...rows.map(row => row.version)) + 1;
    if (!document) { if (published) plan.archive.push(published); continue; }
    if (published?.sha256 === document.sha256) plan.unchanged.push(key);
    else if (published) plan.publish.push({ document, version: nextVersion, kind: "changed", replaces: published });
    else plan.publish.push({ document, version: nextVersion, kind: rows.length ? "restored" : "new" });
  }
  return plan;
}

export function planReport(plan: ImportPlan, mode: "dry run" | "applied"): string {
  const of = (kind: Publish["kind"]) => plan.publish.filter(item => item.kind === kind).map(item => `${item.document.key}@v${item.version}`);
  const lines = [`lesson import (${mode}): ${of("new").length} new, ${of("changed").length} changed, ${of("restored").length} restored, `
    + `${plan.archive.length} archived, ${plan.unchanged.length} unchanged`];
  for (const [label, keys] of [["new", of("new")], ["changed", of("changed")], ["restored", of("restored")], ["archived", plan.archive.map(row => `${row.key}@v${row.version}`)]] as const) {
    if (keys.length) lines.push(`  ${label}: ${keys.join(", ")}`);
  }
  return lines.join("\n");
}
