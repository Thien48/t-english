import { afterAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { runLoop, runOnce, WORKER_LOCK_KEY } from "@/server/jobs/auth-worker.mjs";
import { issueSession, resolveSession, sha256Hex } from "@/server/auth/session-store";
import { fixedClock } from "@/server/clock";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 4 });
afterAll(async () => pool.end());
beforeEach(async () => { await pool.query("DELETE FROM next_rate_windows"); await pool.query("DELETE FROM next_provider_leases"); await pool.query("DELETE FROM next_sessions"); await pool.query("DELETE FROM next_oidc_transactions"); await pool.query("DELETE FROM users"); });

const DAY = 86_400_000, T0 = Date.parse("2026-01-01T00:00:00Z");
async function seed() {
  const userId = randomUUID();
  await pool.query("INSERT INTO users(id) VALUES ($1)", [userId]);
  const live = await issueSession(pool, userId, fixedClock(new Date(T0).toISOString()));
  await issueSession(pool, userId, fixedClock(new Date(T0 - 8 * DAY).toISOString()));
  for (const offset of [-1000, 60_000]) {
    await pool.query(
      `INSERT INTO next_oidc_transactions(id,browser_digest,state_digest,nonce_digest,pkce_verifier_ciphertext,intent,return_path,expires_at,created_at)
       VALUES ($1,$2,$3,$4,$5,'login','/home',$6,$6)`, [randomUUID(), sha256Hex("b"), sha256Hex(randomUUID()), sha256Hex("n"), Buffer.from([0]), new Date(T0 + offset)]);
  }
  for (const offset of [-1000, 60_000]) {
    await pool.query("INSERT INTO next_rate_windows(scope,bucket_digest,window_start,request_count,expires_at) VALUES ('seed',$1,$2,1,$2)", [sha256Hex(String(offset)), new Date(T0 + offset)]);
    await pool.query("INSERT INTO next_provider_leases(scope,lease_id,expires_at,created_at) VALUES ('seed',$1,$2,$2)", [randomUUID(), new Date(T0 + offset)]);
  }
  return { userId, live };
}

it("removes only expired sessions and OIDC transactions", async () => {
  const { userId, live } = await seed();
  expect(await runOnce(pool, new Date(T0))).toEqual({ sessions: 1, oidcTransactions: 1, rateWindows: 1, providerLeases: 1, accounts: 0 });
  expect(await resolveSession(pool, live.token, fixedClock(new Date(T0 + 1000).toISOString()))).toEqual({ userId });
  expect((await pool.query("SELECT count(*)::int c FROM next_oidc_transactions")).rows[0].c).toBe(1);
  expect((await pool.query("SELECT (SELECT count(*) FROM next_rate_windows)::int w, (SELECT count(*) FROM next_provider_leases)::int l")).rows[0]).toEqual({ w: 1, l: 1 });
  expect(await runOnce(pool, new Date(T0))).toEqual({ sessions: 0, oidcTransactions: 0, rateWindows: 0, providerLeases: 0, accounts: 0 });
});

it("does not run concurrently: a held advisory lock makes a second worker skip", async () => {
  await seed();
  const holder = await pool.connect();
  try {
    await holder.query("SELECT pg_advisory_lock($1)", [WORKER_LOCK_KEY]);
    expect(await runOnce(pool, new Date(T0))).toBeNull();
    expect((await pool.query("SELECT count(*)::int c FROM next_oidc_transactions")).rows[0].c).toBe(2);
  } finally {
    await holder.query("SELECT pg_advisory_unlock($1)", [WORKER_LOCK_KEY]);
    holder.release();
  }
  expect(await runOnce(pool, new Date(T0))).toEqual({ sessions: 1, oidcTransactions: 1, rateWindows: 1, providerLeases: 1, accounts: 0 });
  // The lock is released after a normal pass, so a later pass can acquire it again.
  expect(await runOnce(pool, new Date(T0))).toEqual({ sessions: 0, oidcTransactions: 0, rateWindows: 0, providerLeases: 0, accounts: 0 });
});

it("loops on the injected interval, stops on abort, and logs counts without row data", async () => {
  await seed();
  const logs: string[] = [];
  const controller = new AbortController();
  let ticks = 0;
  const done = runLoop(pool, { intervalMs: 5, signal: controller.signal, now: () => { if (++ticks === 3) controller.abort(); return new Date(T0); }, log: m => logs.push(m) });
  await done;
  expect(ticks).toBeGreaterThanOrEqual(3);
  expect(logs).toEqual(["cleanup removed sessions=1 oidcTransactions=1 rateWindows=1 providerLeases=1 accountsPurged=0"]);
});

it("keeps running and reports only an error code when the database fails", async () => {
  const broken = { connect: async () => { throw Object.assign(new Error("secret connection string postgres://u:p@h/db"), { code: "ECONNREFUSED" }); } };
  const logs: string[] = [];
  const controller = new AbortController();
  let attempts = 0;
  await runLoop(broken as never, { intervalMs: 1, signal: controller.signal, now: () => { if (++attempts === 2) controller.abort(); return new Date(); }, log: m => logs.push(m) });
  expect(logs.length).toBeGreaterThanOrEqual(1);
  for (const line of logs) { expect(line).toBe("cleanup failed code=ECONNREFUSED"); expect(line).not.toContain("postgres://"); }
});
