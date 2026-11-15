// Shared fixtures for owner-scoped (/api/v1/me/**) integration tests. Disposable PostgreSQL only.
import { Pool } from "pg";
import { randomBytes, randomUUID } from "node:crypto";
import type { AuthConfig } from "@/server/auth/config";
import { deriveKey } from "@/server/auth/crypto";
import { csrfTokenFor } from "@/server/auth/csrf";
import { dispatchNextBackend, type DispatchOverrides } from "@/server/auth/dispatch";
import type { AuthContext } from "@/server/auth/handlers";
import { issueSession } from "@/server/auth/session-store";
import type { Clock } from "@/server/clock";
import { runTransaction, type Database } from "@/server/db";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");

export const pool = new Pool({ connectionString: url.toString(), max: 12 });
export const rawDb: Database = {
  transaction: async work => runTransaction(await pool.connect(), work),
  query: ((text: string, values?: unknown[]) => pool.query(text, values)) as Database["query"],
};
export const ORIGIN = "http://localhost:3000";
export const state = { now: Date.parse("2026-03-10T09:00:00Z") };
export const clock: Clock = { now: () => new Date(state.now) };
export const at = (iso: string) => { state.now = Date.parse(iso); };
const master = randomBytes(32);
export const authConfig: AuthConfig = {
  origin: ORIGIN, secureCookies: false, oauthConfigured: true, csrfKey: deriveKey(master, "csrf"),
  oidc: { issuer: "http://127.0.0.1:1", clientId: "c", clientSecret: "s", redirectUri: `${ORIGIN}/login/oauth2/code/google`, encryptionKey: deriveKey(master, "oidc") },
  identity: { canonicalIssuer: "http://127.0.0.1:1", enrollment: { enabled: false, email: "", subject: "" } },
};
export const makeCtx = (db: Database = rawDb): AuthContext => ({ config: authConfig, db, clock });
export const ctx = makeCtx();

export type Account = { id: string; token: string; cookie: string; csrf: string };
export async function account(roles: string[] = ["USER"], profile: { timezone?: string | null } = {}): Promise<Account> {
  const id = randomUUID();
  await pool.query("INSERT INTO users(id,timezone) VALUES ($1,$2)", [id, profile.timezone ?? null]);
  for (const role of roles) await pool.query("INSERT INTO user_roles(user_id,role,granted_at) VALUES ($1,$2,now())", [id, role]);
  const session = await rawDb.transaction(tx => issueSession(tx, id, clock));
  return { id, token: session.token, cookie: `tenglish-next-session=${session.token}`, csrf: csrfTokenFor(authConfig.csrfKey, session.token) };
}

/** Dispatches like the Next route handler would. Unsafe methods carry the account's CSRF token and a JSON body by default. */
export function call(path: string, who: Account | null, init: { method?: string; body?: unknown; raw?: string; form?: FormData; headers?: Record<string, string>; csrf?: boolean; context?: AuthContext; overrides?: DispatchOverrides } = {}) {
  const method = init.method ?? "GET";
  const headers: Record<string, string> = { ...(init.headers ?? {}) };
  if (who) headers.cookie = who.cookie;
  if (who && method !== "GET" && init.csrf !== false) headers["x-xsrf-token"] = who.csrf;
  let body: string | undefined;
  if (init.raw !== undefined) body = init.raw;
  else if (init.body !== undefined) { body = JSON.stringify(init.body); headers["content-type"] ??= "application/json"; }
  const request = new Request(`${ORIGIN}${path}`, { method, headers, body: init.form ?? body });
  return dispatchNextBackend(request, path.split("?")[0].split("/").filter(Boolean), init.context ?? ctx, init.overrides);
}

export async function resetOwners() {
  state.now = Date.parse("2026-03-10T09:00:00Z");
  await pool.query("DELETE FROM next_sessions");
  await pool.query("DELETE FROM users"); // cascades completions, attempts, progress, streaks and activity days
  await pool.query("DELETE FROM next_rate_windows");
  await pool.query("DELETE FROM next_provider_leases");
  await pool.query("DELETE FROM exercise_translations WHERE exercise_id IN (SELECT id FROM exercises WHERE content_key LIKE 'test.%')");
  await pool.query("DELETE FROM exercises WHERE content_key LIKE 'test.%'");
  await pool.query("DELETE FROM lesson_translations WHERE lesson_id IN (SELECT id FROM lessons WHERE content_key LIKE 'test.%')");
  await pool.query("DELETE FROM lessons WHERE content_key LIKE 'test.%'");
  await pool.query("DELETE FROM vocabulary WHERE content_key LIKE 'test.%'"); // translations cascade; saved rows went with their users
}
export const idle = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const RESUME_SCHEMA = JSON.stringify({ schemaVersion: 1, stepKeys: ["practice.sound-1", "practice.sound-2"], itemCount: 3 });
export async function lesson(key: string, status = "PUBLISHED", resumeSchema = RESUME_SCHEMA, titles: Record<string, string> = { en: "English title" }) {
  const id = randomUUID();
  await pool.query(
    "INSERT INTO lessons(id,content_key,version,status,resume_schema,published_at,archived_at) VALUES ($1,$2,1,$3,$4,$5,$6)",
    [id, `test.${key}`, status, resumeSchema, status === "DRAFT" ? null : new Date(), status === "ARCHIVED" ? new Date() : null]);
  for (const [locale, title] of Object.entries(titles)) {
    await pool.query("INSERT INTO lesson_translations(lesson_id,locale,title,content) VALUES ($1,$2,$3,'c')", [id, locale, title]);
  }
  return id;
}
export async function exercise(lessonId: string, key: string, kind: "CHOICE" | "SHORT_TEXT", accepted: string[], status = "PUBLISHED", prompts: Record<string, string> = { en: "Prompt" }) {
  const id = randomUUID();
  const mode = kind === "CHOICE" ? "EXACT_CHOICE" : "NORMALIZED_TEXT";
  await pool.query(
    "INSERT INTO exercises(id,lesson_id,content_key,version,kind,status,answer_schema,grading_schema,published_at,archived_at) VALUES ($1,$2,$3,1,$4,$5,$6,$7,$8,$9)",
    [id, lessonId, `test.${key}`, kind, status, JSON.stringify({ schemaVersion: 1, type: kind }), JSON.stringify({ schemaVersion: 1, mode, acceptedAnswers: accepted }),
      status === "DRAFT" ? null : new Date(), status === "ARCHIVED" ? new Date() : null]);
  for (const [locale, prompt] of Object.entries(prompts)) {
    await pool.query("INSERT INTO exercise_translations(exercise_id,locale,prompt) VALUES ($1,$2,$3)", [id, locale, prompt]);
  }
  return id;
}

export async function vocab(key: string, status = "PUBLISHED", translations: Record<string, { definition: string; examples?: string }> = { en: { definition: "English definition", examples: "An example." } }, headword = `Word ${key}`) {
  const id = randomUUID();
  await pool.query(
    "INSERT INTO vocabulary(id,content_key,sense_key,version,headword,status,published_at,archived_at) VALUES ($1,$2,$3,1,$4,$5,$6,$7)",
    [id, `test.${key}`, "sense", headword, status, status === "DRAFT" ? null : new Date(), status === "ARCHIVED" ? new Date() : null]);
  for (const [locale, value] of Object.entries(translations)) {
    await pool.query("INSERT INTO vocabulary_translations(vocabulary_id,locale,definition,examples) VALUES ($1,$2,$3,$4)", [id, locale, value.definition, value.examples ?? ""]);
  }
  return id;
}
