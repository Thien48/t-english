import "server-only";
import { randomUUID } from "node:crypto";
import type { Clock } from "./clock";
import type { Database, TransactionClient } from "./db";
import { hmacHex } from "./auth/crypto";

// PostgreSQL-backed limits shared by every replica (ADR 0005). Identifiers are HMAC digests with an expiry, never raw
// IPs. Every store failure surfaces as LimiterUnavailableError so callers answer a bounded 503 instead of bypassing limits.
export class LimiterUnavailableError extends Error { constructor() { super("Rate limiter unavailable"); this.name = "LimiterUnavailableError"; } }

export type Limiter = Readonly<{
  /** Fixed-window counter. Returns false when the bucket is full; the count never exceeds `limit`. */
  consume(scope: string, identifier: string, limit: number, windowMs: number): Promise<boolean>;
  /** Adds `amount` to a UTC-day budget only if the total stays within `limit`. */
  reserveDaily(scope: string, amount: number, limit: number): Promise<boolean>;
  /** Expiring concurrency lease. Returns a release function, or null when `max` leases are active. */
  acquireLease(scope: string, max: number, ttlMs: number): Promise<(() => Promise<void>) | null>;
}>;

const wrap = async <T>(work: () => Promise<T>): Promise<T> => {
  try { return await work(); } catch { throw new LimiterUnavailableError(); }
};

export function createLimiter(db: Database, key: Buffer, clock: Clock): Limiter {
  const digest = (scope: string, identifier: string) => hmacHex(key, `limit:${scope}`, identifier);
  return Object.freeze({
    consume: (scope, identifier, limit, windowMs) => wrap(async () => {
      const now = clock.now().getTime();
      const start = new Date(Math.floor(now / windowMs) * windowMs);
      const expires = new Date(start.getTime() + windowMs * 2);
      const result = await db.query(
        `INSERT INTO next_rate_windows(scope,bucket_digest,window_start,request_count,expires_at) VALUES ($1,$2,$3,1,$4)
         ON CONFLICT (scope,bucket_digest,window_start) DO UPDATE SET request_count = next_rate_windows.request_count + 1
           WHERE next_rate_windows.request_count < $5
         RETURNING request_count`, [scope, digest(scope, identifier), start, expires, limit]);
      return (result.rowCount ?? 0) > 0;
    }),
    reserveDaily: (scope, amount, limit) => wrap(async () => {
      if (!Number.isInteger(amount) || amount < 1 || amount > limit) return false;
      const now = clock.now();
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
      const result = await db.query(
        `INSERT INTO next_rate_windows(scope,bucket_digest,window_start,request_count,expires_at) VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (scope,bucket_digest,window_start) DO UPDATE SET request_count = next_rate_windows.request_count + $4
           WHERE next_rate_windows.request_count + $4 <= $6
         RETURNING request_count`, [scope, digest(scope, "global"), start, amount, new Date(start.getTime() + 2 * 86_400_000), limit]);
      return (result.rowCount ?? 0) > 0;
    }),
    acquireLease: (scope, max, ttlMs) => wrap(async () => {
      const leaseId = randomUUID();
      const acquired = await db.transaction(async (tx: TransactionClient) => {
        // Serialize per scope so the count-then-insert below cannot oversubscribe across replicas.
        await tx.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`lease:${scope}`]);
        const now = clock.now();
        await tx.query("DELETE FROM next_provider_leases WHERE scope=$1 AND expires_at <= $2", [scope, now]);
        const active = await tx.query<{ n: number }>("SELECT count(*)::int AS n FROM next_provider_leases WHERE scope=$1", [scope]);
        if (active.rows[0].n >= max) return false;
        await tx.query("INSERT INTO next_provider_leases(scope,lease_id,expires_at,created_at) VALUES ($1,$2,$3,$4)",
          [scope, leaseId, new Date(now.getTime() + ttlMs), now]);
        return true;
      });
      if (!acquired) return null;
      let released = false;
      return async () => {
        if (released) return;
        released = true;
        try { await db.query("DELETE FROM next_provider_leases WHERE lease_id=$1", [leaseId]); } catch { /* expires on its own */ }
      };
    }),
  });
}

/**
 * Client identity for anonymous buckets. The client IP is read only from the header named by TRUSTED_CLIENT_IP_HEADER,
 * which the ingress must set after stripping any incoming copy. Without it every anonymous caller shares one bucket,
 * so forged forwarded headers can never buy extra quota.
 */
export function anonymousClientId(headers: Headers, trustedHeader: string | null): string {
  if (!trustedHeader) return "untrusted";
  const raw = headers.get(trustedHeader);
  const candidate = raw?.split(",").at(-1)?.trim();
  return candidate && candidate.length <= 45 && /^[0-9A-Fa-f:.]+$/.test(candidate) ? candidate.toLowerCase() : "untrusted";
}
