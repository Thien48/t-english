import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { Pool } from "pg";
import { randomBytes } from "node:crypto";
import type { AuthConfig } from "@/server/auth/config";
import { deriveKey } from "@/server/auth/crypto";
import { csrfTokenFor } from "@/server/auth/csrf";
import { dispatchNextBackend } from "@/server/auth/dispatch";
import type { AuthContext } from "@/server/auth/handlers";
import { issueSession } from "@/server/auth/session-store";
import { systemClock } from "@/server/clock";
import { runTransaction, type Database } from "@/server/db";
import { safeAvatarUrl } from "@/server/profile";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 5 });
const db: Database = { transaction: async work => runTransaction(await pool.connect(), work), query: ((text: string, values?: unknown[]) => pool.query(text, values)) as Database["query"] };

const ORIGIN = "http://localhost:3000";
let ctx: AuthContext;
beforeAll(() => {
  const master = randomBytes(32);
  const config: AuthConfig = { origin: ORIGIN, secureCookies: false, oauthConfigured: true, csrfKey: deriveKey(master, "csrf"),
    oidc: { issuer: "http://127.0.0.1:1", clientId: "c", clientSecret: "s", redirectUri: `${ORIGIN}/login/oauth2/code/google`, encryptionKey: deriveKey(master, "oidc") },
    identity: { canonicalIssuer: "http://127.0.0.1:1", enrollment: { enabled: false, email: "", subject: "" } } };
  ctx = { config, db, clock: systemClock };
});
afterAll(async () => pool.end());
beforeEach(async () => { await pool.query("DELETE FROM next_sessions"); await pool.query("DELETE FROM users"); });

async function account(roles: string[], profile: Record<string, string | null> = {}) {
  const id = crypto.randomUUID();
  await pool.query("INSERT INTO users(id,contact_email,display_name,avatar_url,preferred_language,timezone) VALUES ($1,$2,$3,$4,$5,$6)",
    [id, profile.email ?? "who@example.test", profile.name ?? "Who", profile.avatar ?? null, profile.lang ?? "vi", profile.tz ?? null]);
  for (const role of roles) await pool.query("INSERT INTO user_roles(user_id,role,granted_at) VALUES ($1,$2,now())", [id, role]);
  const session = await db.transaction(tx => issueSession(tx, id, systemClock));
  return { id, cookie: `tenglish-next-session=${session.token}`, token: session.token };
}
const run = (method: string, path: string, headers: Record<string, string> = {}) =>
  dispatchNextBackend(new Request(`${ORIGIN}${path}`, { method, headers }), path.split("?")[0].split("/").filter(Boolean), ctx);

it("serves the profile contract used by getAdminProfile, with USER and ADMIN roles", async () => {
  const learner = await account(["USER"], { email: "l@example.test", name: "Learner", lang: "en", tz: "Asia/Ho_Chi_Minh" });
  const admin = await account(["USER", "ADMIN"], { avatar: "https://lh3.googleusercontent.com/a/abc" });
  const a = await run("GET", "/api/v1/me", { cookie: learner.cookie });
  expect(a.status).toBe(200);
  expect(a.headers.get("cache-control")).toBe("no-store");
  expect(await a.json()).toEqual({ id: learner.id, email: "l@example.test", displayName: "Learner", role: "USER", roles: ["USER"], avatarUrl: null, preferredLanguage: "en", timezone: "Asia/Ho_Chi_Minh" });
  expect(await (await run("GET", "/api/v1/me", { cookie: admin.cookie })).json()).toMatchObject({ id: admin.id, role: "ADMIN", roles: ["ADMIN", "USER"], avatarUrl: "https://lh3.googleusercontent.com/a/abc" });
});

it("returns 401 without a session and never another user's profile", async () => {
  const a = await account(["USER"], { name: "A" }), b = await account(["USER"], { name: "B" });
  const none = await run("GET", "/api/v1/me");
  expect(none.status).toBe(401);
  expect(none.headers.get("content-type")).toContain("application/problem+json");
  expect((await (await run("GET", "/api/v1/me?id=" + b.id, { cookie: a.cookie })).json()).displayName).toBe("A");
  await pool.query("UPDATE users SET status='deleting' WHERE id=$1", [a.id]);
  expect((await run("GET", "/api/v1/me", { cookie: a.cookie })).status).toBe(401);
});

it("fails safely for endpoints not yet ported and never contacts Spring", async () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  const user = await account(["USER"]);
  for (const [method, path] of [["GET", "/api/v1/me/progress"], ["POST", "/api/v1/me/saved-vocabulary"], ["GET", "/api/v1/me/word-notes"],
    ["GET", "/api/v1/admin/accounts"], ["PATCH", "/api/v1/me"], ["GET", "/api"]]) {
    const response = await run(method, path, { cookie: user.cookie });
    expect(response.status, `${method} ${path}`).toBe(503);
    expect(response.headers.get("content-type")).toContain("application/problem+json");
    expect(response.headers.get("cache-control")).toBe("no-store");
  }
  for (const path of ["/oauth2/other", "/login/oauth2/code/other", "/nothing"]) expect((await run("GET", path)).status).toBe(404);
  expect(fetchSpy).not.toHaveBeenCalled();
});

it("routes the auth endpoints and enforces methods", async () => {
  const user = await account(["USER"]);
  const csrf = await (await run("GET", "/api/v1/auth/csrf", { cookie: user.cookie })).json();
  expect(csrf).toEqual({ token: csrfTokenFor(ctx.config.csrfKey, user.token), headerName: "X-XSRF-TOKEN", parameterName: "_csrf" });
  expect((await run("POST", "/api/v1/auth/csrf")).status).toBe(405);
  expect((await run("PUT", "/api/v1/me", { cookie: user.cookie })).status).toBe(405);
  expect((await run("POST", "/logout", { cookie: user.cookie })).status).toBe(403);
  expect((await run("GET", "/logout")).status).toBe(405);
  expect((await run("GET", "/oauth2/authorization/google?reauth=deletion")).status).toBe(404);
});

it("only returns safe Google avatar URLs", () => {
  expect(safeAvatarUrl("https://lh3.googleusercontent.com/a/x")).not.toBeNull();
  for (const bad of [null, "", "http://lh3.googleusercontent.com/a", "https://evil.example/a", "https://user@lh3.googleusercontent.com/a",
    "https://lh3.googleusercontent.com:444/a", "https://lh3.googleusercontent.com/a#x", "https://notgoogleusercontent.com/a", "javascript:alert(1)", "https://lh3.googleusercontent.com/a b"]) {
    expect(safeAvatarUrl(bad), String(bad)).toBeNull();
  }
});
