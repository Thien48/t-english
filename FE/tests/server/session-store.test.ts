import { afterAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { cleanupExpired, issueSession, resolveSession, revokeSession, revokeUserSessions, sha256Hex, SESSION_ABSOLUTE_MS, SESSION_IDLE_MS } from "@/server/auth/session-store";
import { fixedClock } from "@/server/clock";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString() });
afterAll(async () => pool.end());

const T0 = Date.parse("2026-01-01T00:00:00Z");
const at = (ms: number) => fixedClock(new Date(T0 + ms).toISOString());
async function user(status = "active") {
  const id = randomUUID();
  await pool.query("INSERT INTO users(id,status) VALUES ($1,$2)", [id, status]);
  return id;
}
beforeEach(async () => {
  await pool.query("DELETE FROM next_sessions");
  await pool.query("DELETE FROM next_oidc_transactions");
});

it("stores only a digest and isolates users", async () => {
  const a = await user(), b = await user();
  const sa = await issueSession(pool, a, at(0)), sb = await issueSession(pool, b, at(0));
  expect((await pool.query("SELECT token_digest FROM next_sessions WHERE user_id=$1", [a])).rows[0].token_digest).toBe(sha256Hex(sa.token));
  expect((await pool.query("SELECT count(*)::int c FROM next_sessions WHERE token_digest=$1", [sa.token])).rows[0].c).toBe(0);
  expect(await resolveSession(pool, sa.token, at(1000))).toEqual({ userId: a });
  expect(await resolveSession(pool, sb.token, at(1000))).toEqual({ userId: b });
});

it("rejects malformed, unknown and forged tokens", async () => {
  for (const t of [undefined, "", "short", "x".repeat(43) + "!", "A".repeat(43), null]) expect(await resolveSession(pool, t, at(0))).toBeNull();
});

it("rotation revokes the previous token", async () => {
  const u = await user();
  const old = await issueSession(pool, u, at(0));
  const fresh = await issueSession(pool, u, at(10), old.token);
  expect(await resolveSession(pool, old.token, at(20))).toBeNull();
  expect(await resolveSession(pool, fresh.token, at(20))).toEqual({ userId: u });
});

it("expires after seven idle days, slides on activity, and never passes thirty absolute days", async () => {
  const u = await user();
  const idle = await issueSession(pool, u, at(0));
  expect(await resolveSession(pool, idle.token, at(SESSION_IDLE_MS))).toBeNull();

  const s = await issueSession(pool, u, at(0));
  const step = SESSION_IDLE_MS - 1000;
  for (let i = 1; i <= 4; i++) expect(await resolveSession(pool, s.token, at(i * step))).toEqual({ userId: u });
  const row = (await pool.query("SELECT idle_expires_at,absolute_expires_at FROM next_sessions WHERE token_digest=$1", [sha256Hex(s.token)])).rows[0];
  expect(row.idle_expires_at.getTime()).toBeLessThanOrEqual(row.absolute_expires_at.getTime());
  expect(row.absolute_expires_at.getTime()).toBe(T0 + SESSION_ABSOLUTE_MS);
  // Keep sliding close to the absolute limit, then cross it.
  for (let t = 4 * step; t + step < SESSION_ABSOLUTE_MS; t += step) await resolveSession(pool, s.token, at(t + step));
  const last = (await pool.query("SELECT idle_expires_at FROM next_sessions WHERE token_digest=$1", [sha256Hex(s.token)])).rows[0];
  expect(last.idle_expires_at.getTime()).toBeLessThanOrEqual(T0 + SESSION_ABSOLUTE_MS);
  expect(await resolveSession(pool, s.token, at(SESSION_ABSOLUTE_MS))).toBeNull();
});

it("denies sessions of deleting or disabled accounts", async () => {
  for (const status of ["deleting", "disabled"]) {
    const u = await user(status);
    const s = await issueSession(pool, u, at(0));
    expect(await resolveSession(pool, s.token, at(1))).toBeNull();
  }
});

it("logout and account-wide revocation invalidate server-side", async () => {
  const u = await user(), other = await user();
  const s1 = await issueSession(pool, u, at(0)), s2 = await issueSession(pool, u, at(0)), so = await issueSession(pool, other, at(0));
  await revokeSession(pool, s1.token);
  expect(await resolveSession(pool, s1.token, at(1))).toBeNull();
  expect(await revokeUserSessions(pool, u)).toBe(1);
  expect(await resolveSession(pool, s2.token, at(1))).toBeNull();
  expect(await resolveSession(pool, so.token, at(1))).toEqual({ userId: other });
});

it("cleanup removes only expired sessions and OIDC transactions", async () => {
  const u = await user();
  const live = await issueSession(pool, u, at(0));
  await issueSession(pool, u, at(-SESSION_IDLE_MS - 1));
  const insert = (offset: number) => pool.query(
    `INSERT INTO next_oidc_transactions(id,browser_digest,state_digest,nonce_digest,pkce_verifier_ciphertext,intent,return_path,expires_at,created_at)
     VALUES ($1,$2,$3,$4,$5,'login','/home',$6,$6)`,
    [randomUUID(), sha256Hex("b"), sha256Hex(randomUUID()), sha256Hex("n"), Buffer.from([0]), new Date(T0 + offset)]);
  await insert(-1000);
  await insert(60_000);
  expect(await cleanupExpired(pool, at(0))).toMatchObject({ sessions: 1, oidcTransactions: 1 });
  expect(await resolveSession(pool, live.token, at(1))).toEqual({ userId: u });
});
