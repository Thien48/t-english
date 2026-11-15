import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomBytes } from "node:crypto";
import type { AuthConfig } from "@/server/auth/config";
import { authenticate, completeLogin, csrf, logout, requireSession, startLogin, type AuthContext } from "@/server/auth/handlers";
import { csrfTokenFor } from "@/server/auth/csrf";
import { deriveKey } from "@/server/auth/crypto";
import { resetOidcConfigurationCacheForTests } from "@/server/auth/oidc";
import { SESSION_ABSOLUTE_MS, SESSION_IDLE_MS } from "@/server/auth/session-store";
import { fixedClock, systemClock, type Clock } from "@/server/clock";
import { runTransaction, type Database } from "@/server/db";
import { startFakeOidc, type FakeOidc } from "./fake-oidc";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 10 });
const db: Database = { transaction: async work => runTransaction(await pool.connect(), work), query: ((text: string, values?: unknown[]) => pool.query(text, values)) as Database["query"] };

const ORIGIN = "http://localhost:3000";
let provider: FakeOidc;
let master: Buffer;
const config = (over: Partial<AuthConfig> = {}): AuthConfig => ({
  origin: ORIGIN, secureCookies: false, oauthConfigured: true, csrfKey: deriveKey(master, "csrf"),
  oidc: { issuer: provider.issuer, clientId: "c", clientSecret: "s", redirectUri: `${ORIGIN}/login/oauth2/code/google`, encryptionKey: deriveKey(master, "oidc"), allowInsecureHttp: true },
  identity: { canonicalIssuer: provider.issuer, enrollment: { enabled: false, email: "", subject: "" } }, ...over });
const context = (over: Partial<AuthConfig> = {}, clock: Clock = systemClock): AuthContext => ({ config: config(over), db, clock });

beforeAll(async () => { master = randomBytes(32); provider = await startFakeOidc("c", "s"); });
afterAll(async () => { await provider.close(); await pool.end(); });
beforeEach(async () => { resetOidcConfigurationCacheForTests(); await pool.query("DELETE FROM next_sessions"); await pool.query("DELETE FROM next_oidc_transactions"); await pool.query("DELETE FROM users"); });

const cookieOf = (response: Response, name: string) => response.headers.getSetCookie().find(c => c.startsWith(`${name}=`));
const valueOf = (setCookie: string) => setCookie.split(";")[0].split("=")[1];
const req = (path: string, init: RequestInit = {}) => new Request(`${ORIGIN}${path}`, init);

async function login(subject: string, ctx = context(), previousCookie?: string) {
  const start = await startLogin(req("/oauth2/authorization/google"), ctx);
  const binding = cookieOf(start, "tenglish-next-oidc")!;
  const params = provider.approve(new URL(start.headers.get("location")!), subject);
  const callback = await completeLogin(req(`/login/oauth2/code/google?${params}`, { headers: { cookie: [binding.split(";")[0], previousCookie].filter(Boolean).join("; ") } }), ctx);
  const session = cookieOf(callback, "tenglish-next-session");
  return { start, callback, session, cookie: session ? session.split(";")[0] : undefined };
}

it("runs the full login flow with distinct, correctly attributed cookies", async () => {
  const { start, callback, session } = await login("subject-A");
  expect(start.status).toBe(302);
  expect(start.headers.get("cache-control")).toBe("no-store");
  expect(cookieOf(start, "tenglish-next-oidc")).toMatch(/HttpOnly; SameSite=Lax$/);
  expect(callback.headers.get("location")).toBe(`${ORIGIN}/home`);
  expect(session).toMatch(/^tenglish-next-session=[A-Za-z0-9_-]{43}; Max-Age=2592000; Path=\/; HttpOnly; SameSite=Lax$/);
  expect(cookieOf(callback, "tenglish-next-oidc")).toContain("Max-Age=0");
  const auth = await authenticate(req("/api/v1/me", { headers: { cookie: session!.split(";")[0] } }), context());
  expect(auth?.principal.roles).toEqual(["USER"]);
  expect((await pool.query("SELECT token_digest FROM next_sessions")).rows[0].token_digest).not.toContain(valueOf(session!));
});

it("uses host-prefixed Secure cookies for an HTTPS origin", async () => {
  const https = { origin: "https://app.example.test", secureCookies: true } as const;
  const ctx = context(https);
  const start = await startLogin(new Request("https://app.example.test/oauth2/authorization/google"), ctx);
  const binding = cookieOf(start, "__Host-tenglish-next-oidc")!;
  expect(binding).toMatch(/Path=\/; HttpOnly; SameSite=Lax; Secure$/);
  expect(binding).not.toContain("Domain");
});

it("rotates the previous session at login", async () => {
  const first = await login("subject-A");
  const second = await login("subject-A", context(), first.cookie);
  expect(await authenticate(req("/", { headers: { cookie: first.cookie! } }), context())).toBeNull();
  expect(await authenticate(req("/", { headers: { cookie: second.cookie! } }), context())).not.toBeNull();
});

it("redirects with safe codes and creates no session on failure, replay or cancellation", async () => {
  const ctx = context();
  const start = await startLogin(req("/oauth2/authorization/google"), ctx);
  const binding = cookieOf(start, "tenglish-next-oidc")!.split(";")[0];
  const bad = await completeLogin(req("/login/oauth2/code/google?code=x&state=forged", { headers: { cookie: binding } }), ctx);
  expect(bad.headers.get("location")).toBe(`${ORIGIN}/login?error=oauth`);
  expect(cookieOf(bad, "tenglish-next-session")).toBeUndefined();
  const state = new URL(start.headers.get("location")!).searchParams.get("state")!;
  const denied = await completeLogin(req(`/login/oauth2/code/google?error=access_denied&state=${state}`, { headers: { cookie: binding } }), ctx);
  expect(denied.headers.get("location")).toBe(`${ORIGIN}/login?error=canceled`);
  const noCookie = await completeLogin(req("/login/oauth2/code/google?code=x&state=" + state), ctx);
  expect(noCookie.headers.get("location")).toBe(`${ORIGIN}/login?error=oauth`);
  expect(await pool.query("SELECT 1 FROM next_sessions")).toHaveProperty("rowCount", 0);
});

it("rejects a replayed callback", async () => {
  const ctx = context();
  const start = await startLogin(req("/oauth2/authorization/google"), ctx);
  const binding = cookieOf(start, "tenglish-next-oidc")!.split(";")[0];
  const params = provider.approve(new URL(start.headers.get("location")!), "subject-A");
  const call = () => completeLogin(req(`/login/oauth2/code/google?${params}`, { headers: { cookie: binding } }), ctx);
  expect((await call()).headers.get("location")).toBe(`${ORIGIN}/home`);
  expect((await call()).headers.get("location")).toBe(`${ORIGIN}/login?error=oauth`);
});

it("denies login to deleting accounts and reports the guard/misconfiguration cases", async () => {
  await login("subject-A");
  await pool.query("UPDATE users SET status='deleting'");
  const again = await login("subject-A");
  expect(again.callback.headers.get("location")).toBe(`${ORIGIN}/login?error=unavailable`);
  expect(again.session).toBeUndefined();
  const unconfigured = await startLogin(req("/oauth2/authorization/google"), context({ oauthConfigured: false }));
  expect(unconfigured.headers.get("location")).toBe(`${ORIGIN}/login?error=configuration`);
  expect(unconfigured.headers.getSetCookie()).toHaveLength(0);
  expect((await startLogin(req("/oauth2/authorization/google?reauth=deletion"), context())).status).toBe(404);
  expect((await startLogin(req("/oauth2/authorization/google", { method: "POST" }), context())).status).toBe(405);
});

it("exposes the CSRF contract and binds tokens to the session", async () => {
  const a = await login("subject-A"), b = await login("subject-B");
  const get = async (cookie?: string) => (await csrf(req("/api/v1/auth/csrf", cookie ? { headers: { cookie } } : {}), context())).json();
  const [ta, tb, anon] = [await get(a.cookie), await get(b.cookie), await get()];
  expect(Object.keys(ta).sort()).toEqual(["headerName", "parameterName", "token"]);
  expect(ta).toMatchObject({ headerName: "X-XSRF-TOKEN", parameterName: "_csrf" });
  expect(ta.token).toBe((await get(a.cookie)).token);
  expect(new Set([ta.token, tb.token, anon.token]).size).toBe(3);
  const res = await csrf(req("/api/v1/auth/csrf"), context());
  expect(res.headers.get("cache-control")).toBe("no-store");
});

it("guards private handlers: CSRF first, then 401, then roles; User A cannot use User B's token", async () => {
  const ctx = context();
  const a = await login("subject-A"), b = await login("subject-B");
  const tokenFor = (cookie: string) => csrfTokenFor(ctx.config.csrfKey, valueOf(cookie));
  const post = (cookie: string | undefined, headers: Record<string, string> = {}) =>
    requireSession(req("/api/v1/me/x", { method: "POST", headers: { ...(cookie ? { cookie } : {}), ...headers } }), ctx);
  const status = async (guard: Awaited<ReturnType<typeof post>>) => (guard.ok ? 200 : guard.response.status);

  expect(await status(await post(a.cookie))).toBe(403);
  expect(await status(await post(a.cookie, { "X-XSRF-TOKEN": tokenFor(b.cookie!) }))).toBe(403);
  expect(await status(await post(a.cookie, { "X-XSRF-TOKEN": a.cookie!.split("=")[1] }))).toBe(403);
  expect(await status(await post(a.cookie, { "X-XSRF-TOKEN": tokenFor(a.cookie!), Origin: "https://evil.example" }))).toBe(403);
  expect(await status(await post(a.cookie, { "X-XSRF-TOKEN": tokenFor(a.cookie!), "Sec-Fetch-Site": "cross-site" }))).toBe(403);
  const ok = await post(a.cookie, { "X-XSRF-TOKEN": tokenFor(a.cookie!), Origin: ORIGIN });
  expect(ok.ok && ok.auth.principal.userId).not.toBe(false);
  const other = await post(b.cookie, { "X-XSRF-TOKEN": tokenFor(b.cookie!) });
  expect(ok.ok && other.ok && ok.auth.principal.userId !== other.auth.principal.userId).toBe(true);
  // No session: valid anonymous CSRF token still yields 401, never an identity.
  expect(await status(await post(undefined, { "X-XSRF-TOKEN": csrfTokenFor(ctx.config.csrfKey, null) }))).toBe(401);
  expect(await status(await requireSession(req("/api/v1/me", { headers: { cookie: a.cookie! } }), ctx))).toBe(200);
  expect(await status(await requireSession(req("/api/v1/admin", { headers: { cookie: a.cookie! } }), ctx, { anyRole: ["ADMIN"] }))).toBe(403);
});

it("rejects tampered, expired (idle and absolute) and deleted-account sessions", async () => {
  const { cookie } = await login("subject-A");
  const tampered = cookie!.slice(0, -1) + (cookie!.endsWith("A") ? "B" : "A");
  expect(await authenticate(req("/", { headers: { cookie: tampered } }), context())).toBeNull();
  const idle = context({}, fixedClock(new Date(Date.now() + SESSION_IDLE_MS + 1000).toISOString()));
  expect(await authenticate(req("/", { headers: { cookie: cookie! } }), idle)).toBeNull();
  const second = await login("subject-B");
  const absolute = context({}, fixedClock(new Date(Date.now() + SESSION_ABSOLUTE_MS + 1000).toISOString()));
  expect(await authenticate(req("/", { headers: { cookie: second.cookie! } }), absolute)).toBeNull();
  const third = await login("subject-C");
  await pool.query("UPDATE users SET status='deleting' WHERE display_name IS NOT NULL AND id=(SELECT user_id FROM user_identities WHERE provider_subject='subject-C')");
  expect(await authenticate(req("/", { headers: { cookie: third.cookie! } }), context())).toBeNull();
});

it("logout requires CSRF, revokes the server-side session and clears cookies", async () => {
  const ctx = context();
  const { cookie } = await login("subject-A");
  const post = (headers: Record<string, string>) => logout(req("/logout", { method: "POST", headers: { cookie: cookie!, ...headers } }), ctx);
  expect((await post({})).status).toBe(403);
  expect(await authenticate(req("/", { headers: { cookie: cookie! } }), ctx)).not.toBeNull();
  const done = await post({ "X-XSRF-TOKEN": csrfTokenFor(ctx.config.csrfKey, valueOf(cookie!)), Origin: ORIGIN });
  expect(done.status).toBe(204);
  expect(done.headers.getSetCookie().filter(c => c.includes("Max-Age=0"))).toHaveLength(2);
  expect(await authenticate(req("/", { headers: { cookie: cookie! } }), ctx)).toBeNull();
  expect((await logout(req("/logout"), ctx)).status).toBe(405);
});
