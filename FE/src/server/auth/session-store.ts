import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { TransactionClient } from "../db";
import type { Clock } from "../clock";
import { runCleanup } from "../jobs/cleanup.mjs";

// ADR 0005 opaque-session v1: only the SHA-256 digest of a 32-byte random token is stored.
export const SESSION_IDLE_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_ABSOLUTE_MS = 30 * 24 * 60 * 60 * 1000;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export type SessionDb = Pick<TransactionClient, "query">;
export type IssuedSession = Readonly<{ token: string; idleExpiresAt: Date; absoluteExpiresAt: Date }>;

export function newOpaqueToken(): string { return randomBytes(32).toString("base64url"); }
export function sha256Hex(value: string): string { return createHash("sha256").update(value).digest("hex"); }
export function isWellFormedToken(token: unknown): token is string { return typeof token === "string" && TOKEN_PATTERN.test(token); }

/** Creates a session. Pass the caller's previous token to rotate (revoke) it in the same transaction. */
export async function issueSession(db: SessionDb, userId: string, clock: Clock, previousToken?: string): Promise<IssuedSession> {
  if (isWellFormedToken(previousToken)) await revokeSession(db, previousToken);
  const now = clock.now();
  const absoluteExpiresAt = new Date(now.getTime() + SESSION_ABSOLUTE_MS);
  const idleExpiresAt = new Date(Math.min(now.getTime() + SESSION_IDLE_MS, absoluteExpiresAt.getTime()));
  const token = newOpaqueToken();
  await db.query(
    `INSERT INTO next_sessions(id,user_id,token_digest,authenticated_at,last_seen_at,idle_expires_at,absolute_expires_at,created_at)
     VALUES ($1,$2,$3,$4,$4,$5,$6,$4)`,
    [randomUUID(), userId, sha256Hex(token), now, idleExpiresAt, absoluteExpiresAt]);
  return { token, idleExpiresAt, absoluteExpiresAt };
}

/** Returns the owning user id for a live session of an active account and slides the idle window; otherwise null. */
export async function resolveSession(db: SessionDb, token: unknown, clock: Clock): Promise<{ userId: string } | null> {
  if (!isWellFormedToken(token)) return null;
  const now = clock.now();
  const result = await db.query<{ user_id: string }>(
    `UPDATE next_sessions s
        SET last_seen_at=$2::timestamptz,
            idle_expires_at=LEAST($2::timestamptz + ($3::int8 * interval '1 millisecond'), s.absolute_expires_at)
       FROM users u
      WHERE s.token_digest=$1 AND u.id=s.user_id AND u.status='active'
        AND s.idle_expires_at > $2::timestamptz AND s.absolute_expires_at > $2::timestamptz
      RETURNING s.user_id`,
    [sha256Hex(token), now, SESSION_IDLE_MS]);
  const row = result.rows[0];
  return row ? { userId: row.user_id } : null;
}

export async function revokeSession(db: SessionDb, token: unknown): Promise<void> {
  if (!isWellFormedToken(token)) return;
  await db.query("DELETE FROM next_sessions WHERE token_digest=$1", [sha256Hex(token)]);
}

export async function revokeUserSessions(db: SessionDb, userId: string): Promise<number> {
  const result = await db.query("DELETE FROM next_sessions WHERE user_id=$1", [userId]);
  return result.rowCount ?? 0;
}

/** Worker entry point: removes expired sessions and OIDC transactions. */
export async function cleanupExpired(db: SessionDb, clock: Clock): Promise<{ sessions: number; oidcTransactions: number; rateWindows: number; providerLeases: number; accounts: number }> {
  return runCleanup(db, clock.now());
}
