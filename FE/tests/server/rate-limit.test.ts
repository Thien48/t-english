import { afterAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomBytes } from "node:crypto";
import { anonymousClientId, createLimiter, LimiterUnavailableError } from "@/server/rate-limit";
import { fixedClock, type Clock } from "@/server/clock";
import { runTransaction, type Database } from "@/server/db";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
// Two pools model two application replicas sharing one PostgreSQL.
const poolA = new Pool({ connectionString: url.toString(), max: 8 }), poolB = new Pool({ connectionString: url.toString(), max: 8 });
const dbOf = (pool: Pool): Database => ({ transaction: async work => runTransaction(await pool.connect(), work), query: ((text: string, values?: unknown[]) => pool.query(text, values)) as Database["query"] });
afterAll(async () => { await poolA.end(); await poolB.end(); });
beforeEach(async () => { await poolA.query("DELETE FROM next_rate_windows"); await poolA.query("DELETE FROM next_provider_leases"); });

const key = randomBytes(32);
const T0 = Date.parse("2026-03-01T10:00:30Z");
const at = (ms: number): Clock => fixedClock(new Date(T0 + ms).toISOString());
const limiter = (pool = poolA, clock: Clock = at(0)) => createLimiter(dbOf(pool), key, clock);

it("allows exactly `limit` requests per window, even under concurrency and across replicas", async () => {
  const a = limiter(poolA), b = limiter(poolB);
  const results = await Promise.all(Array.from({ length: 60 }, (_, i) => (i % 2 ? a : b).consume("test-window", "client-1", 20, 60_000)));
  expect(results.filter(Boolean)).toHaveLength(20);
  expect((await poolA.query("SELECT request_count FROM next_rate_windows")).rows[0].request_count).toBe(20);
  expect(await a.consume("test-window", "client-1", 20, 60_000)).toBe(false);
});

it("keeps identifiers and scopes independent, stores only HMAC digests, and resets with the window", async () => {
  const l = limiter();
  for (let i = 0; i < 20; i++) expect(await l.consume("test-window", "192.0.2.10", 20, 60_000)).toBe(true);
  expect(await l.consume("test-window", "192.0.2.10", 20, 60_000)).toBe(false);
  expect(await l.consume("test-window", "192.0.2.11", 20, 60_000)).toBe(true);
  expect(await l.consume("other-scope", "192.0.2.10", 20, 60_000)).toBe(true);
  const rows = (await poolA.query("SELECT bucket_digest,expires_at,window_start FROM next_rate_windows")).rows;
  for (const row of rows) { expect(row.bucket_digest).toMatch(/^[0-9a-f]{64}$/); expect(row.expires_at.getTime()).toBeGreaterThan(row.window_start.getTime()); }
  expect(JSON.stringify(rows)).not.toContain("192.0.2");
  expect(await limiter(poolA, at(60_000)).consume("test-window", "192.0.2.10", 20, 60_000)).toBe(true);
  // A different key (another deployment secret) maps the same client to a different bucket.
  expect(await createLimiter(dbOf(poolA), randomBytes(32), at(0)).consume("test-window", "192.0.2.10", 20, 60_000)).toBe(true);
});

it("reserves a daily budget atomically and resets on the next UTC day", async () => {
  const l = limiter();
  expect(await l.reserveDaily("test-budget", 4000, 4500)).toBe(true);
  expect(await l.reserveDaily("test-budget", 600, 4500)).toBe(false);
  expect(await l.reserveDaily("test-budget", 500, 4500)).toBe(true);
  expect(await l.reserveDaily("test-budget", 1, 4500)).toBe(false);
  for (const bad of [0, -5, 4501, 1.5]) expect(await l.reserveDaily("test-budget", bad, 4500)).toBe(false);
  expect(await limiter(poolA, at(86_400_000)).reserveDaily("test-budget", 4500, 4500)).toBe(true);
  await poolA.query("DELETE FROM next_rate_windows");
  const burst = await Promise.all(Array.from({ length: 30 }, (_, i) => (i % 2 ? limiter(poolA) : limiter(poolB)).reserveDaily("test-budget", 500, 4500)));
  expect(burst.filter(Boolean)).toHaveLength(9);
});

it("bounds concurrent leases across replicas, frees them on release and lets stale ones expire", async () => {
  const a = limiter(poolA), b = limiter(poolB);
  const burst = await Promise.all(Array.from({ length: 12 }, (_, i) => (i % 2 ? a : b).acquireLease("test-lease", 4, 30_000)));
  const held = burst.filter(Boolean) as Array<() => Promise<void>>;
  expect(held).toHaveLength(4);
  expect(await a.acquireLease("test-lease", 4, 30_000)).toBeNull();
  await held[0](); await held[0](); // release is idempotent
  const again = await a.acquireLease("test-lease", 4, 30_000);
  expect(again).not.toBeNull();
  expect(await a.acquireLease("test-lease", 4, 30_000)).toBeNull();
  expect(await a.acquireLease("other-lease", 4, 30_000)).not.toBeNull();
  const later = limiter(poolA, at(31_000));
  expect(await later.acquireLease("test-lease", 4, 30_000)).not.toBeNull();
  expect((await poolA.query("SELECT count(*)::int c FROM next_provider_leases WHERE scope='test-lease'")).rows[0].c).toBe(1);
});

it("fails with LimiterUnavailableError, never open, when the store is unavailable", async () => {
  const broken: Database = { transaction: async () => { throw new Error("postgres://secret"); }, query: (async () => { throw new Error("postgres://secret"); }) as Database["query"] };
  const l = createLimiter(broken, key, at(0));
  for (const call of [() => l.consume("s", "c", 1, 1000), () => l.reserveDaily("s", 1, 10), () => l.acquireLease("s", 1, 1000)]) {
    const error = await call().then(() => null, e => e);
    expect(error).toBeInstanceOf(LimiterUnavailableError);
    expect(String(error.message)).not.toContain("secret");
  }
});

it("derives the anonymous client only from the configured trusted header", () => {
  const forged = new Headers({ "x-forwarded-for": "203.0.113.9", forwarded: "for=203.0.113.9", "x-real-ip": "198.51.100.7" });
  expect(anonymousClientId(forged, null)).toBe("untrusted");
  expect(anonymousClientId(forged, "x-real-ip")).toBe("198.51.100.7");
  // An ingress appends the real peer last; entries a client forged before it are ignored.
  expect(anonymousClientId(new Headers({ "x-forwarded-for": "203.0.113.9, 198.51.100.7" }), "x-forwarded-for")).toBe("198.51.100.7");
  expect(anonymousClientId(new Headers({ "x-forwarded-for": "2001:DB8::1" }), "x-forwarded-for")).toBe("2001:db8::1");
  for (const value of ["", "not-an-ip", "1.2.3.4; drop", "a".repeat(60), "1.2.3.4:80x"]) expect(anonymousClientId(new Headers({ "x-real-ip": value }), "x-real-ip")).toBe("untrusted");
  expect(anonymousClientId(new Headers(), "x-real-ip")).toBe("untrusted");
});
