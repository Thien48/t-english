// Plain ESM with no dependencies so both the Next server code and the standalone worker (plain `node`) share one
// definition of what "expired" means. Parameterized SQL only; callers pass the instant from an injectable clock.

/** @typedef {{ query(text: string, values?: unknown[]): Promise<{ rowCount: number | null }> }} Queryable */

export const CLEANUP_SESSIONS_SQL = "DELETE FROM next_sessions WHERE idle_expires_at <= $1 OR absolute_expires_at <= $1";
export const CLEANUP_OIDC_TRANSACTIONS_SQL = "DELETE FROM next_oidc_transactions WHERE expires_at <= $1";
export const CLEANUP_RATE_WINDOWS_SQL = "DELETE FROM next_rate_windows WHERE expires_at <= $1";
export const CLEANUP_PROVIDER_LEASES_SQL = "DELETE FROM next_provider_leases WHERE expires_at <= $1";

/**
 * @param {Queryable} db
 * @param {Date} now
 * @returns {Promise<{ sessions: number, oidcTransactions: number, rateWindows: number, providerLeases: number }>}
 */
export async function runCleanup(db, now) {
  const sessions = await db.query(CLEANUP_SESSIONS_SQL, [now]);
  const oidc = await db.query(CLEANUP_OIDC_TRANSACTIONS_SQL, [now]);
  const windows = await db.query(CLEANUP_RATE_WINDOWS_SQL, [now]);
  const leases = await db.query(CLEANUP_PROVIDER_LEASES_SQL, [now]);
  return {
    sessions: sessions.rowCount ?? 0, oidcTransactions: oidc.rowCount ?? 0,
    rateWindows: windows.rowCount ?? 0, providerLeases: leases.rowCount ?? 0,
  };
}
