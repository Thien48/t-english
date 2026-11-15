import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomBytes, randomUUID } from "node:crypto";
import type { AuthConfig } from "@/server/auth/config";
import { completeLogin, startLogin, type AuthContext } from "@/server/auth/handlers";
import { csrfTokenFor } from "@/server/auth/csrf";
import { deriveKey } from "@/server/auth/crypto";
import { dispatchNextBackend } from "@/server/auth/dispatch";
import { resetOidcConfigurationCacheForTests } from "@/server/auth/oidc";
import { deletionProofCookie } from "@/server/account/deletion";
import { runOnce } from "@/server/jobs/auth-worker.mjs";
import { ACCOUNT_PURGE_BATCH, purgeExpiredAccounts } from "@/server/jobs/cleanup.mjs";
import type { Clock } from "@/server/clock";
import { runTransaction, type Database } from "@/server/db";
import { startFakeOidc, type FakeOidc } from "./fake-oidc";

// Account deletion with fresh same-user OIDC re-authentication, against a disposable PostgreSQL and the fake provider.
if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 10 });
const db: Database = { transaction: async work => runTransaction(await pool.connect(), work), query: ((text: string, values?: unknown[]) => pool.query(text, values)) as Database["query"] };

const ORIGIN = "http://localhost:3000";
const MIN = 60_000;
let provider: FakeOidc;
let master: Buffer;
let now = Date.now();
const clock: Clock = { now: () => new Date(now) };
let ctx: AuthContext;
const config = (): AuthConfig => ({
  origin: ORIGIN, secureCookies: false, oauthConfigured: true, csrfKey: deriveKey(master, "csrf"),
  oidc: { issuer: provider.issuer, clientId: "c", clientSecret: "s", redirectUri: `${ORIGIN}/login/oauth2/code/google`, encryptionKey: deriveKey(master, "oidc"), allowInsecureHttp: true },
  identity: { canonicalIssuer: provider.issuer, enrollment: { enabled: false, email: "", subject: "" } },
});

beforeAll(async () => { master = randomBytes(32); provider = await startFakeOidc("c", "s"); });
afterAll(async () => { await provider.close(); await pool.end(); });
beforeEach(async () => {
  resetOidcConfigurationCacheForTests();
  now = Date.now();
  ctx = { config: config(), db, clock };
  await pool.query("DELETE FROM next_sessions");
  await pool.query("DELETE FROM next_oidc_transactions");
  await pool.query("DELETE FROM users");
});

type Person = { id: string; token: string; cookie: string; csrf: string };
const cookieOf = (response: Response, name: string) => response.headers.getSetCookie().find(entry => entry.startsWith(`${name}=`))?.split(";")[0];
const call = (path: string, cookie: string | null, init: { method?: string; csrf?: string | null; headers?: Record<string, string> } = {}) => {
  const headers: Record<string, string> = { ...(init.headers ?? {}) };
  if (cookie) headers.cookie = cookie;
  if (init.csrf) headers["x-xsrf-token"] = init.csrf;
  return dispatchNextBackend(new Request(`${ORIGIN}${path}`, { method: init.method ?? "GET", headers }), path.split("?")[0].split("/").filter(Boolean), ctx);
};

async function signIn(subject: string): Promise<Person> {
  const start = await startLogin(new Request(`${ORIGIN}/oauth2/authorization/google`), ctx);
  const params = provider.approve(new URL(start.headers.get("location")!), subject);
  const callback = await completeLogin(new Request(`${ORIGIN}/login/oauth2/code/google?${params}`, { headers: { cookie: cookieOf(start, "tenglish-next-oidc")! } }), ctx);
  const session = cookieOf(callback, "tenglish-next-session")!;
  const token = session.split("=")[1];
  const id = (await pool.query("SELECT user_id FROM user_identities WHERE provider_subject=$1", [subject])).rows[0].user_id as string;
  return { id, token, cookie: session, csrf: csrfTokenFor(ctx.config.csrfKey, token) };
}

/** Runs the whole re-authentication through the handlers. `subject` is whom the provider says is at the keyboard. */
async function reauthenticate(who: Person, options: { subject?: string; authTime?: number | null; pause?: number } = {}) {
  const begin = await call("/api/v1/me/deletion/reauth", who.cookie, { method: "POST", csrf: who.csrf });
  const pending = cookieOf(begin, "tenglish-next-deletion");
  const start = await call("/oauth2/authorization/google?reauth=deletion", [who.cookie, pending].filter(Boolean).join("; "));
  if (start.status !== 302) return { begin, pending, start, callback: undefined, proof: undefined };
  const claims: Record<string, unknown> = {};
  const issuance = { claims, omit: options.authTime === null ? ["auth_time"] : [] };
  claims.auth_time = Math.floor((options.authTime === undefined ? Date.now() : options.authTime ?? Date.now()) / 1000);
  const params = provider.approve(new URL(start.headers.get("location")!), options.subject ?? (await subjectOf(who)), issuance);
  now += options.pause ?? 0;
  const callback = await completeLogin(new Request(`${ORIGIN}/login/oauth2/code/google?${params}`, { headers: { cookie: [cookieOf(start, "tenglish-next-oidc"), who.cookie, pending].filter(Boolean).join("; ") } }), ctx);
  const proof = cookieOf(callback, "tenglish-next-deletion");
  return { begin, pending, start, callback, proof: proof && !proof.endsWith("=") ? proof : undefined }; // an empty value is the clearing cookie
}
const subjectOf = async (who: Person) => (await pool.query("SELECT provider_subject FROM user_identities WHERE user_id=$1", [who.id])).rows[0].provider_subject as string;
const statusOf = async (id: string) => (await pool.query("SELECT status FROM users WHERE id=$1", [id])).rows[0]?.status as string | undefined;
const liveSessions = async (id: string) => Number((await pool.query("SELECT count(*) FROM next_sessions WHERE user_id=$1", [id])).rows[0].count);
const remove = (who: Person, proof: string | undefined, extra: { csrf?: string | null } = {}) =>
  call("/api/v1/me", [who.cookie, proof].filter(Boolean).join("; "), { method: "DELETE", csrf: extra.csrf === undefined ? who.csrf : extra.csrf });

it("deletes only after a fresh same-user re-authentication, then revokes every session and signs the browser out", async () => {
  const a = await signIn("subject-A"), b = await signIn("subject-B");
  const secondSession = await pool.query("INSERT INTO next_sessions(id,user_id,token_digest,authenticated_at,last_seen_at,idle_expires_at,absolute_expires_at,created_at) VALUES ($1,$2,$3,now(),now(),now()+interval '1 day',now()+interval '1 day',now())", [randomUUID(), a.id, "d".repeat(64)]);
  expect(secondSession.rowCount).toBe(1);
  expect(await liveSessions(a.id)).toBe(2);

  const first = await reauthenticate(a);
  expect(first.begin.status).toBe(200);
  expect(first.begin.headers.get("cache-control")).toBe("no-store");
  expect(await first.begin.json()).toEqual({ authorizationUrl: "/oauth2/authorization/google?reauth=deletion" });
  const authorizationUrl = new URL(first.start.headers.get("location")!);
  expect(authorizationUrl.searchParams.get("prompt")).toBe("login");
  expect(authorizationUrl.searchParams.get("max_age")).toBe("300");
  expect(first.callback!.status).toBe(302);
  expect(first.callback!.headers.get("location")).toBe(`${ORIGIN}/home/profile?deletion=confirm`);
  expect(cookieOf(first.callback!, "tenglish-next-session")).toBeUndefined(); // re-authentication never mints or rotates a session
  expect(first.proof).toMatch(/^tenglish-next-deletion=v\./);
  expect((await call("/api/v1/me", a.cookie)).status).toBe(200); // still signed in with the same session

  const deleted = await remove(a, first.proof);
  expect([deleted.status, deleted.headers.get("cache-control")]).toEqual([202, "no-store"]);
  expect(deleted.headers.getSetCookie().some(entry => entry.startsWith("tenglish-next-session=;"))).toBe(true);
  expect(await statusOf(a.id)).toBe("deleting");
  expect((await pool.query("SELECT deletion_requested_at FROM users WHERE id=$1", [a.id])).rows[0].deletion_requested_at.getTime()).toBe(now);
  expect(await liveSessions(a.id)).toBe(0); // account-wide revocation
  expect((await call("/api/v1/me", a.cookie)).status).toBe(401);
  expect((await remove(a, first.proof)).status).toBe(401); // replay after deletion is refused
  expect(await statusOf(b.id)).toBe("active"); // User B untouched
  expect(await liveSessions(b.id)).toBe(1);
  expect((await call("/api/v1/me", b.cookie)).status).toBe(200);
  // A deleting account cannot sign back in.
  const start = await startLogin(new Request(`${ORIGIN}/oauth2/authorization/google`), ctx);
  const params = provider.approve(new URL(start.headers.get("location")!), "subject-A");
  const again = await completeLogin(new Request(`${ORIGIN}/login/oauth2/code/google?${params}`, { headers: { cookie: cookieOf(start, "tenglish-next-oidc")! } }), ctx);
  expect(again.headers.get("location")).toBe(`${ORIGIN}/login?error=unavailable`);
});

it("answers 428 without a verified proof: none, pending only, expired, forged, or from another session or account", async () => {
  const a = await signIn("subject-A"), b = await signIn("subject-B");
  expect((await remove(a, undefined)).status).toBe(428);
  const proofA = (await reauthenticate(a)).proof!;
  const proofB = (await reauthenticate(b)).proof!;
  const pending = cookieOf(await call("/api/v1/me/deletion/reauth", a.cookie, { method: "POST", csrf: a.csrf }), "tenglish-next-deletion");
  expect((await remove(a, pending)).status).toBe(428); // a started challenge is not a completed one
  expect((await remove(a, proofB)).status).toBe(428); // B's proof does not work for A's session
  const aSecondToken = randomBytes(32).toString("base64url");
  await pool.query("INSERT INTO next_sessions(id,user_id,token_digest,authenticated_at,last_seen_at,idle_expires_at,absolute_expires_at,created_at) VALUES ($1,$2,encode(sha256($3::bytea),'hex'),now(),now(),now()+interval '1 day',now()+interval '1 day',now())", [randomUUID(), a.id, aSecondToken]);
  const other: Person = { ...a, token: aSecondToken, cookie: `tenglish-next-session=${aSecondToken}`, csrf: csrfTokenFor(ctx.config.csrfKey, aSecondToken) };
  expect((await remove(other, proofA)).status).toBe(428); // same account, different session
  expect((await remove(a, proofA!.replace(/.$/, ch => (ch === "A" ? "B" : "A")))).status).toBe(428); // tampered signature
  expect((await remove(a, proofA!.replace("=v.", "=p."))).status).toBe(428); // kind swapped
  expect((await remove(a, "tenglish-next-deletion=garbage")).status).toBe(428);
  expect(await statusOf(a.id)).toBe("active");
  now += 5 * MIN + 1000;
  expect((await remove(a, proofA)).status).toBe(428); // proof older than five minutes
  now -= 5 * MIN + 1000;
  expect((await remove(a, proofA)).status).toBe(202); // and fresh again before the window closes
});

it("never lets the last active administrator delete the account, but allows it once another administrator exists", async () => {
  const first = await signIn("subject-A"), second = await signIn("subject-B");
  await pool.query("INSERT INTO user_roles(user_id,role,granted_at) VALUES ($1,'ADMIN',now())", [first.id]);
  const proof = (await reauthenticate(first)).proof;
  const refused = await remove(first, proof);
  expect(refused.status).toBe(409);
  expect(await refused.json()).toMatchObject({ title: "Account deletion blocked", detail: "At least one active administrator must remain." });
  expect(await statusOf(first.id)).toBe("active");
  expect(await liveSessions(first.id)).toBe(1);
  await pool.query("INSERT INTO user_roles(user_id,role,granted_at) VALUES ($1,'ADMIN',now())", [second.id]);
  expect((await remove(first, proof)).status).toBe(202);
  expect(await statusOf(first.id)).toBe("deleting");
  // The remaining administrator is now the last one and cannot leave either.
  const again = (await reauthenticate(second)).proof;
  expect((await remove(second, again)).status).toBe(409);
});

it("keeps the CSRF -> 401 -> 403 order on both deletion endpoints", async () => {
  const a = await signIn("subject-A");
  expect((await call("/api/v1/me/deletion/reauth", a.cookie, { method: "POST" })).status).toBe(403);
  expect((await call("/api/v1/me/deletion/reauth", null, { method: "POST" })).status).toBe(403);
  expect((await call("/api/v1/me/deletion/reauth", a.cookie, { method: "GET" })).status).toBe(405);
  expect((await remove(a, undefined, { csrf: null })).status).toBe(403);
  expect((await remove(a, undefined, { csrf: "wrong" })).status).toBe(403);
  const ghost = csrfTokenFor(ctx.config.csrfKey, randomBytes(32).toString("base64url"));
  expect((await call("/api/v1/me/deletion/reauth", `tenglish-next-session=${randomBytes(32).toString("base64url")}`, { method: "POST", csrf: ghost })).status).toBe(403);
});

it("starts the provider challenge only for a live pending challenge on this very session", async () => {
  const a = await signIn("subject-A"), b = await signIn("subject-B");
  const probe = (cookie: string | null) => call("/oauth2/authorization/google?reauth=deletion", cookie);
  expect((await probe(null)).status).toBe(404);
  expect((await probe(a.cookie)).status).toBe(404); // session without a challenge
  const pendingA = cookieOf(await call("/api/v1/me/deletion/reauth", a.cookie, { method: "POST", csrf: a.csrf }), "tenglish-next-deletion")!;
  expect((await probe(`${b.cookie}; ${pendingA}`)).status).toBe(404); // A's challenge on B's session
  expect((await probe(`${a.cookie}; ${pendingA.replace(/.$/, ch => (ch === "A" ? "B" : "A"))}`)).status).toBe(404);
  const none = await pool.query("SELECT 1 FROM next_oidc_transactions");
  expect(none.rowCount).toBe(0);
  now += 5 * MIN + 1;
  expect((await probe(`${a.cookie}; ${pendingA}`)).status).toBe(404); // challenge expired
  now -= 5 * MIN + 1;
  const ok = await probe(`${a.cookie}; ${pendingA}`);
  expect(ok.status).toBe(302);
  expect(new URL(ok.headers.get("location")!).origin).toBe(provider.issuer);
  const stored = await pool.query("SELECT intent,expected_user_id FROM next_oidc_transactions");
  expect(stored.rows).toEqual([{ intent: "deletion_reauth", expected_user_id: a.id }]);
  for (const bad of ["?reauth=login", "?reauth=deletion&reauth=deletion", "?reauth="]) {
    expect((await call(`/oauth2/authorization/google${bad}`, `${a.cookie}; ${pendingA}`)).status, bad).toBe(404);
  }
});

it("denies and signs out when someone else completes the re-authentication", async () => {
  const a = await signIn("subject-A"), b = await signIn("subject-B");
  const result = await reauthenticate(a, { subject: "subject-B" }); // B's Google account used on A's session
  expect(result.callback!.headers.get("location")).toBe(`${ORIGIN}/login?error=unavailable`);
  expect(result.proof).toBeUndefined();
  expect(await liveSessions(a.id)).toBe(0); // Spring invalidates the session
  expect(await statusOf(a.id)).toBe("active");
  expect(await statusOf(b.id)).toBe("active");
  expect(await liveSessions(b.id)).toBe(1);
  const unknown = await signIn("subject-C");
  const stranger = await reauthenticate(unknown, { subject: "never-registered" });
  expect(stranger.callback!.headers.get("location")).toBe(`${ORIGIN}/login?error=unavailable`);
  expect(await liveSessions(unknown.id)).toBe(0);
});

it("denies a re-authentication whose login time is stale, missing, in the future or older than the challenge", async () => {
  for (const authTime of [Date.now() - 6 * MIN, null, Date.now() + 10 * MIN, Date.now() - 2 * MIN]) {
    const person = await signIn(`subject-${randomUUID()}`);
    const attempt = await reauthenticate(person, { authTime });
    // The last case is fresh enough for the five-minute window but older than the challenge begun just now by > 30 s.
    expect(attempt.proof, String(authTime)).toBeUndefined();
    expect(attempt.callback!.headers.get("location"), String(authTime)).toMatch(/\/login\?error=(unavailable|oauth)$/);
    expect(await statusOf(person.id)).toBe("active");
  }
  const fine = await signIn("subject-fresh");
  expect((await reauthenticate(fine, { authTime: Date.now() - 20_000 })).proof).toMatch(/^tenglish-next-deletion=v\./); // within the 30 s skew
});

it("never accepts a callback without the matching challenge, and the provider failure leaves the session alone", async () => {
  const a = await signIn("subject-A");
  // Callback built from a transaction started without a pending challenge cookie cannot become a proof.
  const pending = cookieOf(await call("/api/v1/me/deletion/reauth", a.cookie, { method: "POST", csrf: a.csrf }), "tenglish-next-deletion")!;
  const start = await call("/oauth2/authorization/google?reauth=deletion", `${a.cookie}; ${pending}`);
  const params = provider.approve(new URL(start.headers.get("location")!), "subject-A", { claims: { auth_time: Math.floor(Date.now() / 1000) } });
  const withoutPending = await completeLogin(new Request(`${ORIGIN}/login/oauth2/code/google?${params}`, { headers: { cookie: `${cookieOf(start, "tenglish-next-oidc")}; ${a.cookie}` } }), ctx);
  expect(cookieOf(withoutPending, "tenglish-next-deletion")).toBe("tenglish-next-deletion="); // cleared, never a proof
  expect(withoutPending.headers.get("location")).toBe(`${ORIGIN}/login?error=unavailable`);
  const b = await signIn("subject-B");
  const startB = await call("/oauth2/authorization/google?reauth=deletion", `${b.cookie}; ${cookieOf(await call("/api/v1/me/deletion/reauth", b.cookie, { method: "POST", csrf: b.csrf }), "tenglish-next-deletion")}`);
  const state = new URL(startB.headers.get("location")!).searchParams.get("state");
  const canceled = await completeLogin(new Request(`${ORIGIN}/login/oauth2/code/google?error=access_denied&state=${state}`, { headers: { cookie: `${cookieOf(startB, "tenglish-next-oidc")}; ${b.cookie}` } }), ctx);
  expect(canceled.headers.get("location")).toBe(`${ORIGIN}/login?error=canceled`);
  expect(await liveSessions(b.id)).toBe(1);
  expect(await statusOf(b.id)).toBe("active");
});

it("proof cookies carry no identity, are HttpOnly, and use host-prefixed names on HTTPS", () => {
  const secure = { ...ctx.config, origin: "https://app.example.test", secureCookies: true };
  const value = deletionProofCookie(secure, "v", 1_700_000_000_000, "token", "user");
  expect(value).toMatch(/^__Host-tenglish-next-deletion=v\.1700000000000\.[A-Za-z0-9_-]{43}; Max-Age=\d+; Path=\/; HttpOnly; SameSite=Lax; Secure$/);
  expect(value).not.toContain("user");
  expect(value).not.toContain("token");
});

// ---- Purge worker --------------------------------------------------------------------------------------------------

const DAY = 24 * 60 * MIN;
async function deleting(requestedAt: Date | null, status = "deleting") {
  const id = randomUUID();
  await pool.query("INSERT INTO users(id,status,deletion_requested_at,contact_email) VALUES ($1,$2,$3,'x@example.com')", [id, status, requestedAt]);
  return id;
}
const exists = async (id: string) => (await pool.query("SELECT 1 FROM users WHERE id=$1", [id])).rowCount === 1;

it("purges only accounts past thirty days in 'deleting', cascading their data, and is idempotent", async () => {
  const t = new Date("2026-06-01T00:00:00Z");
  const old = await deleting(new Date(t.getTime() - 31 * DAY)), edge = await deleting(new Date(t.getTime() - 30 * DAY));
  const recent = await deleting(new Date(t.getTime() - 29 * DAY)), nullStamp = await deleting(null);
  const active = await deleting(new Date(t.getTime() - 90 * DAY), "active"), disabled = await deleting(new Date(t.getTime() - 90 * DAY), "disabled");
  await pool.query("INSERT INTO user_roles(user_id,role,granted_at) VALUES ($1,'USER',now())", [old]);
  await pool.query("INSERT INTO ipa_completions(user_id,sound_key) VALUES ($1,'ng')", [old]);
  await pool.query("INSERT INTO next_sessions(id,user_id,token_digest,authenticated_at,last_seen_at,idle_expires_at,absolute_expires_at,created_at) VALUES ($1,$2,$3,now(),now(),now()+interval '1 day',now()+interval '1 day',now())", [randomUUID(), old, "c".repeat(64)]);
  expect(await purgeExpiredAccounts(pool, t)).toBe(2);
  expect([await exists(old), await exists(edge), await exists(recent), await exists(nullStamp), await exists(active), await exists(disabled)]).toEqual([false, false, true, true, true, true]);
  for (const table of ["user_roles", "ipa_completions", "next_sessions"]) expect((await pool.query(`SELECT 1 FROM ${table} WHERE user_id=$1`, [old])).rowCount, table).toBe(0);
  expect(await purgeExpiredAccounts(pool, t)).toBe(0); // idempotent
  expect(await purgeExpiredAccounts(pool, new Date(t.getTime() + 2 * DAY))).toBe(1); // the 29-day account ripens later
});

it("purges in batches of 100, and concurrent workers never fight over rows", async () => {
  const t = new Date("2026-06-01T00:00:00Z");
  expect(ACCOUNT_PURGE_BATCH).toBe(100);
  for (let index = 0; index < 150; index++) await deleting(new Date(t.getTime() - (40 + (index % 5)) * DAY));
  const results = await Promise.all([purgeExpiredAccounts(pool, t), purgeExpiredAccounts(pool, t)]);
  expect(results.reduce((sum, value) => sum + value, 0)).toBeGreaterThanOrEqual(100);
  expect(Math.max(...results)).toBeLessThanOrEqual(100);
  while (await purgeExpiredAccounts(pool, t)) { /* drain remaining batches */ }
  expect(Number((await pool.query("SELECT count(*) FROM users")).rows[0].count)).toBe(0);
});

it("the worker pass purges expired accounts under its advisory lock and reports the count", async () => {
  const t = new Date("2026-06-01T00:00:00Z");
  const old = await deleting(new Date(t.getTime() - 45 * DAY)), keep = await deleting(new Date(t.getTime() - DAY));
  expect(await runOnce(pool, t)).toMatchObject({ accounts: 1 });
  expect([await exists(old), await exists(keep)]).toEqual([false, true]);
});
