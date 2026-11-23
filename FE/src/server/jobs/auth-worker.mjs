// Separate Node worker command (ADR 0005): `node jobs/auth-worker.mjs`. Not timers spawned by request handlers.
// Active when APP_BACKEND is next or unset; with APP_BACKEND=spring it idles so exactly one backend owns jobs. Logs counts only.
import { pathToFileURL } from "node:url";
import pg from "pg";
import { runCleanup } from "./cleanup.mjs";

export const WORKER_LOCK_KEY = 7203001;
export const DEFAULT_INTERVAL_MS = 60_000;

/**
 * One cleanup pass guarded by a PostgreSQL advisory lock, so replicas never run it concurrently.
 * Returns null when another worker holds the lock.
 * @param {import("pg").Pool} pool
 * @param {Date} [now]
 */
export async function runOnce(pool, now = new Date()) {
  const client = await pool.connect();
  try {
    const lock = await client.query("SELECT pg_try_advisory_lock($1) AS ok", [WORKER_LOCK_KEY]);
    if (!lock.rows[0].ok) return null;
    try {
      return await runCleanup(client, now);
    } finally {
      await client.query("SELECT pg_advisory_unlock($1)", [WORKER_LOCK_KEY]);
    }
  } finally {
    client.release();
  }
}

/**
 * @param {import("pg").Pool} pool
 * @param {{ intervalMs?: number, signal?: AbortSignal, now?: () => Date, log?: (message: string) => void }} [options]
 */
export async function runLoop(pool, { intervalMs = DEFAULT_INTERVAL_MS, signal, now = () => new Date(), log = () => {} } = {}) {
  while (!signal?.aborted) {
    try {
      const result = await runOnce(pool, now());
      if (result && Object.values(result).some(Boolean)) log(`cleanup removed sessions=${result.sessions} oidcTransactions=${result.oidcTransactions} rateWindows=${result.rateWindows} providerLeases=${result.providerLeases} accountsPurged=${result.accounts}`);
    } catch (error) {
      // Never log connection strings or row data; the error code is enough to triage.
      log(`cleanup failed code=${error && typeof error === "object" && "code" in error ? String(error.code) : "unknown"}`);
    }
    await new Promise(resolve => {
      const timer = setTimeout(resolve, intervalMs);
      signal?.addEventListener("abort", () => { clearTimeout(timer); resolve(undefined); }, { once: true });
    });
  }
}

/**
 * `--once` runs a single guarded pass and exits, for schedulers (cron, CI) where no long-lived process exists.
 * @param {Record<string, string | undefined>} [env]
 * @param {readonly string[]} [args]
 */
export async function main(env = process.env, args = process.argv.slice(2)) {
  const backend = env.APP_BACKEND?.trim() || "next"; // same default as src/server/backend.ts (ARCH-007 cutover)
  const once = args.includes("--once");
  const controller = new AbortController();
  for (const name of ["SIGINT", "SIGTERM"]) process.on(name, () => controller.abort());
  if (backend !== "next") {
    if (once) { console.log(`auth worker skipped: APP_BACKEND=${backend === "spring" ? "spring" : "invalid"}`); return; }
    console.log(`auth worker idle: APP_BACKEND=${backend === "spring" ? "spring" : "invalid"}`);
    await new Promise(resolve => controller.signal.addEventListener("abort", resolve, { once: true }));
    return;
  }
  const url = env.DATABASE_URL?.trim();
  if (!url || !/^postgres(ql)?:\/\//.test(url)) throw new Error("DATABASE_URL must be a PostgreSQL URL.");
  const pool = new pg.Pool({ connectionString: url, max: 2, connectionTimeoutMillis: 3_000, statement_timeout: 5_000 });
  try {
    if (once) {
      const result = await runOnce(pool);
      if (!result) console.log("auth worker: another worker holds the lock; nothing done");
      else console.log(`auth worker: cleanup removed sessions=${result.sessions} oidcTransactions=${result.oidcTransactions} rateWindows=${result.rateWindows} providerLeases=${result.providerLeases} accountsPurged=${result.accounts}`);
      return;
    }
    await runLoop(pool, { signal: controller.signal, log: message => console.log(`auth worker: ${message}`) });
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(`auth worker failed: ${error instanceof Error ? error.message : "unknown"}`); process.exitCode = 1; });
}
