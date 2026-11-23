import "server-only";
// CONTENT-004: offline lesson import (ADR 0006). Run through `node scripts/import-lessons.mjs`; never imported by the web
// app or run at startup. The default is a read-only dry run; `--apply` publishes; `--check` validates without a database.
import { randomUUID } from "node:crypto";
import pg from "pg";
import type { PoolClient } from "pg";
import { englishCourse } from "@/features/course/content";
import { validateCourse } from "@/features/course/validate";
import allowlist from "@/server/progress/lesson-activity-keys.json";
import { planImport, planReport, sourceErrors, type ImportPlan, type StoredLesson } from "./import-plan";
import { collectLessonDocuments, type LessonDocument } from "./lesson-documents";

/** Serializes concurrent imports; distinct from the auth worker's lock (7203001). */
export const IMPORT_LOCK_KEY = 7203002;

type Client = Pick<PoolClient, "query">;
type Row = {
  id: string; content_key: string; version: number; status: StoredLesson["status"]; section: string | null; cefr: string | null;
  format: string | null; body_schema_version: number | null; body: Record<string, unknown> | null; resume_schema: string; body_sha256: string | null;
};

// Row locks are only taken when writing: PostgreSQL rejects FOR UPDATE in the read-only dry-run transaction, and the
// advisory lock already serializes imports.
async function readStored(client: Client, keys: readonly string[], lock: boolean): Promise<StoredLesson[]> {
  const { rows } = await client.query<Row>(`SELECT id, content_key, version, status, section, cefr, format, body_schema_version, body, resume_schema, body_sha256
    FROM lessons WHERE section IS NOT NULL OR content_key = ANY($1::text[]) ORDER BY content_key, version${lock ? " FOR UPDATE" : ""}`, [keys]);
  return rows.map(row => ({
    id: row.id, key: row.content_key, version: row.version, status: row.status, section: row.section, cefr: row.cefr, format: row.format,
    bodySchemaVersion: row.body_schema_version, body: row.body, resumeSchema: row.resume_schema, sha256: row.body_sha256?.trim() ?? null,
  }));
}

async function applyPlan(client: Client, plan: ImportPlan, now: Date) {
  // Archive first: the unique published_key allows only one PUBLISHED version per key at any moment.
  for (const row of [...plan.publish.flatMap(item => item.replaces ? [item.replaces] : []), ...plan.archive]) {
    const result = await client.query("UPDATE lessons SET status = 'ARCHIVED', archived_at = $2, published_key = NULL WHERE id = $1 AND status = 'PUBLISHED' AND body_sha256 = $3",
      [row.id, now, row.sha256]);
    if (result.rowCount !== 1) throw new Error(`${row.key}: published version ${row.version} changed during the import`);
  }
  for (const { document, version } of plan.publish) {
    await client.query(`INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at, section, cefr, format, body_schema_version, body, body_sha256, published_key)
      VALUES ($1, $2, $3, 'PUBLISHED', $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $2)`,
    [randomUUID(), document.key, version, JSON.stringify(document.resumeSchema), now, document.section, document.cefr, document.format,
      document.bodySchemaVersion, JSON.stringify(document.body), document.sha256]);
  }
}

/** Plans (and with `apply`, writes) inside one transaction under the import lock. Errors leave the database unchanged. */
export async function runImport(client: Pick<PoolClient, "query">, documents: readonly LessonDocument[], mode: "dry-run" | "apply", now = new Date()) {
  await client.query(mode === "apply" ? "BEGIN" : "BEGIN READ ONLY");
  try {
    await client.query("SET LOCAL statement_timeout = '30s'");
    await client.query("SELECT pg_advisory_xact_lock($1)", [IMPORT_LOCK_KEY]);
    const plan = planImport(documents, await readStored(client, documents.map(document => document.key), mode === "apply"));
    if (mode === "apply" && plan.errors.length === 0) await applyPlan(client, plan, now);
    await client.query(mode === "apply" && plan.errors.length === 0 ? "COMMIT" : "ROLLBACK");
    return plan;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

export function courseIssues(): string[] {
  return validateCourse(englishCourse).map(issue => `${issue.rule} ${issue.path}: ${issue.message}`);
}

type Output = { log(line: string): void; error(line: string): void };

export async function main(args: readonly string[], env: Readonly<Record<string, string | undefined>>, out: Output = console): Promise<number> {
  const unknown = args.filter(arg => !["--check", "--apply", "--dry-run"].includes(arg));
  if (unknown.length || (args.includes("--apply") && (args.includes("--check") || args.includes("--dry-run")))) {
    out.error("usage: node scripts/import-lessons.mjs [--check | --dry-run | --apply]   (default: --dry-run)");
    return 2;
  }
  const documents = collectLessonDocuments();
  const errors = sourceErrors(documents, allowlist, courseIssues());
  if (errors.length) {
    for (const error of errors) out.error(`error: ${error}`);
    out.error(`lesson import refused: ${errors.length} source error(s); nothing was read from or written to a database`);
    return 1;
  }
  if (args.includes("--check")) { out.log(`lesson import check: ${documents.length} documents valid`); return 0; }

  const url = env.DATABASE_URL?.trim();
  if (!url || !/^postgres(ql)?:\/\//.test(url)) { out.error("DATABASE_URL must be a PostgreSQL URL."); return 2; }
  const pool = new pg.Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 5_000 });
  try {
    const client = await pool.connect();
    try {
      const mode = args.includes("--apply") ? "apply" : "dry-run";
      const plan = await runImport(client, documents, mode);
      if (plan.errors.length) {
        for (const error of plan.errors) out.error(`error: ${error}`);
        out.error("lesson import refused: the database state needs attention; nothing was written");
        return 1;
      }
      out.log(planReport(plan, mode === "apply" ? "applied" : "dry run"));
      if (mode === "dry-run") out.log("dry run only: nothing was written. Re-run with --apply to publish.");
      return 0;
    } finally { client.release(); }
  } finally { await pool.end(); }
}
