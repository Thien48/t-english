// Plain ESM with no dependencies so both the Next server code and the standalone worker (plain `node`) share one
// definition of what "expired" means. Parameterized SQL only; callers pass the instant from an injectable clock.

/** @typedef {{ query(text: string, values?: unknown[]): Promise<{ rowCount: number | null }> }} Queryable */

export const CLEANUP_SESSIONS_SQL = "DELETE FROM next_sessions WHERE idle_expires_at <= $1 OR absolute_expires_at <= $1";
export const CLEANUP_OIDC_TRANSACTIONS_SQL = "DELETE FROM next_oidc_transactions WHERE expires_at <= $1";
export const CLEANUP_RATE_WINDOWS_SQL = "DELETE FROM next_rate_windows WHERE expires_at <= $1";
export const CLEANUP_PROVIDER_LEASES_SQL = "DELETE FROM next_provider_leases WHERE expires_at <= $1";

// Port of AccountDeletionService.purgeExpiredAccounts (V11): thirty-day retention, batch of 100, SKIP LOCKED so replicas
// never purge the same rows, and only rows already in 'deleting' with a recorded request time. Foreign keys cascade.
export const ACCOUNT_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
export const ACCOUNT_PURGE_BATCH = 100;
export const PURGE_ACCOUNTS_SQL = `WITH candidates AS (
  SELECT id FROM users WHERE status = 'deleting' AND deletion_requested_at <= $1
  ORDER BY deletion_requested_at, id LIMIT $2 FOR UPDATE SKIP LOCKED)
DELETE FROM users AS account USING candidates WHERE account.id = candidates.id`;

/**
 * @param {Queryable} db
 * @param {Date} now
 * @returns {Promise<{ sessions: number, oidcTransactions: number, rateWindows: number, providerLeases: number, accounts: number }>}
 */
export async function runCleanup(db, now) {
  const sessions = await db.query(CLEANUP_SESSIONS_SQL, [now]);
  const oidc = await db.query(CLEANUP_OIDC_TRANSACTIONS_SQL, [now]);
  const windows = await db.query(CLEANUP_RATE_WINDOWS_SQL, [now]);
  const leases = await db.query(CLEANUP_PROVIDER_LEASES_SQL, [now]);
  // Own transaction so the row locks last only as long as the delete.
  const accounts = await purgeExpiredAccounts(db, now);
  return {
    accounts,
    sessions: sessions.rowCount ?? 0, oidcTransactions: oidc.rowCount ?? 0,
    rateWindows: windows.rowCount ?? 0, providerLeases: leases.rowCount ?? 0,
  };
}

/**
 * @param {Queryable} db
 * @param {Date} now
 */
export async function purgeExpiredAccounts(db, now) {
  const cutoff = new Date(now.getTime() - ACCOUNT_RETENTION_MS);
  const purged = await db.query(PURGE_ACCOUNTS_SQL, [cutoff, ACCOUNT_PURGE_BATCH]);
  return purged.rowCount ?? 0;
}
