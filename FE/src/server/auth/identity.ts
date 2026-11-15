import "server-only";
import { randomUUID } from "node:crypto";
import type { Clock } from "../clock";
import type { Database, TransactionClient } from "../db";
import type { VerifiedIdentity } from "./oidc";

// Port of Spring's UserIdentityResolver, AdminEnrollmentService and AdminAccountManagementService.ensureBootstrapAdmin.
// Accounts are keyed by (provider, validated issuer, subject); email is mutable metadata and never a merge key.

export type Role = "USER" | "ADMIN";
export type LocalPrincipal = Readonly<{ userId: string; roles: readonly Role[] }>;
export type EnrollmentSettings = Readonly<{ enabled: boolean; email: string; subject: string }>;
export type IdentitySettings = Readonly<{ canonicalIssuer: string; enrollment: EnrollmentSettings }>;

export type LoginFailure = "unauthorized" | "unavailable" | "persistence";
export class AccountUnavailableError extends Error { constructor() { super("Account unavailable"); this.name = "AccountUnavailableError"; } }
export class AdminAccessDeniedError extends Error { constructor() { super("Administrator access denied"); this.name = "AdminAccessDeniedError"; } }
export class IdentityResolutionError extends Error { constructor() { super("Identity conflict did not resolve"); this.name = "IdentityResolutionError"; } }

/** Same safe codes Spring redirects to on /login?error=. */
export function loginFailureFor(error: unknown): LoginFailure {
  if (error instanceof AdminAccessDeniedError) return "unauthorized";
  if (error instanceof AccountUnavailableError) return "unavailable";
  return "persistence";
}

const isUniqueViolation = (error: unknown) => typeof error === "object" && error !== null && (error as { code?: string }).code === "23505";
type Tx = Pick<TransactionClient, "query">;

async function rolesOf(tx: Tx, userId: string): Promise<Role[]> {
  const result = await tx.query<{ role: Role }>("SELECT role FROM user_roles WHERE user_id=$1 ORDER BY role", [userId]);
  return result.rows.map(row => row.role);
}

async function grantMandatoryUser(tx: Tx, userId: string, clock: Clock) {
  await tx.query(
    `INSERT INTO user_roles(user_id,role,granted_at,granted_by_user_id)
     SELECT $1,'USER',$2,NULL WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id=$1 AND role='USER')`,
    [userId, clock.now()]);
}

async function principalOf(tx: Tx, userId: string, clock: Clock): Promise<LocalPrincipal> {
  let roles = await rolesOf(tx, userId);
  if (!roles.includes("USER")) { await grantMandatoryUser(tx, userId, clock); roles = await rolesOf(tx, userId); }
  return { userId, roles };
}

function assertCanonical(identity: VerifiedIdentity, settings: IdentitySettings) {
  if (identity.provider !== "google" || identity.issuer !== settings.canonicalIssuer || !identity.subject.trim()) throw new AccountUnavailableError();
}

async function resolveExisting(tx: Tx, identity: VerifiedIdentity, clock: Clock, refreshProfile: boolean): Promise<LocalPrincipal | null> {
  const found = await tx.query<{ user_id: string }>(
    "SELECT user_id FROM user_identities WHERE provider=$1 AND issuer=$2 AND provider_subject=$3", [identity.provider, identity.issuer, identity.subject]);
  const userId = found.rows[0]?.user_id;
  if (!userId) return null;
  // Lock the row and read committed status so a concurrent deletion is observed.
  const locked = await tx.query<{ status: string }>("SELECT status FROM users WHERE id=$1 FOR UPDATE", [userId]);
  if (locked.rows[0]?.status !== "active") throw new AccountUnavailableError();
  if (refreshProfile) {
    await tx.query("UPDATE users SET contact_email=$2, display_name=$3, avatar_url=$4, updated_at=GREATEST(created_at,$5) WHERE id=$1",
      [userId, identity.email, identity.displayName, identity.avatarUrl, clock.now()]);
  }
  return principalOf(tx, userId, clock);
}

async function createAccount(tx: Tx, identity: VerifiedIdentity, clock: Clock): Promise<LocalPrincipal> {
  const now = clock.now(), userId = randomUUID();
  await tx.query(
    `INSERT INTO users(id,contact_email,display_name,avatar_url,preferred_language,timezone,status,created_at,updated_at)
     VALUES ($1,$2,$3,$4,'vi',NULL,'active',$5,$5)`, [userId, identity.email, identity.displayName, identity.avatarUrl, now]);
  await tx.query("INSERT INTO user_identities(id,user_id,provider,issuer,provider_subject,created_at) VALUES ($1,$2,$3,$4,$5,$6)",
    [randomUUID(), userId, identity.provider, identity.issuer, identity.subject, now]);
  await grantMandatoryUser(tx, userId, clock);
  return principalOf(tx, userId, clock);
}

/** Finds or creates the local account. A unique-identity race rolls back the loser and reloads the winner. */
export async function resolveLearner(db: Database, identity: VerifiedIdentity, settings: IdentitySettings, clock: Clock): Promise<LocalPrincipal> {
  assertCanonical(identity, settings);
  const existing = await db.transaction(tx => resolveExisting(tx, identity, clock, true));
  if (existing) return existing;
  try {
    return await db.transaction(tx => createAccount(tx, identity, clock));
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const winner = await db.transaction(tx => resolveExisting(tx, identity, clock, false));
    if (!winner) throw new IdentityResolutionError();
    return winner;
  }
}

/** Deletion reauthentication: the verified identity must already exist, be active and own the expected user id. */
export async function requireExistingForReauthentication(db: Database, identity: VerifiedIdentity, expectedUserId: string, settings: IdentitySettings, clock: Clock): Promise<LocalPrincipal> {
  assertCanonical(identity, settings);
  return db.transaction(async tx => {
    const found = await tx.query<{ user_id: string; status: string }>(
      `SELECT i.user_id, u.status FROM user_identities i JOIN users u ON u.id=i.user_id
        WHERE i.provider=$1 AND i.issuer=$2 AND i.provider_subject=$3`, [identity.provider, identity.issuer, identity.subject]);
    const row = found.rows[0];
    if (!row || row.status !== "active" || row.user_id !== expectedUserId) throw new AccountUnavailableError();
    return principalOf(tx, row.user_id, clock);
  });
}

export async function loadActivePrincipal(db: Database, userId: string, clock: Clock): Promise<LocalPrincipal> {
  return db.transaction(async tx => {
    const found = await tx.query<{ status: string }>("SELECT status FROM users WHERE id=$1", [userId]);
    if (found.rows[0]?.status !== "active") throw new AccountUnavailableError();
    return principalOf(tx, userId, clock);
  });
}

function eligibleForEnrollment(identity: VerifiedIdentity, settings: EnrollmentSettings): boolean {
  if (!settings.enabled) return false;
  const subject = settings.subject.trim();
  if (subject) return subject === identity.subject;
  const configured = settings.email.trim().toLowerCase();
  const email = identity.email?.toLowerCase();
  if (!configured || !identity.emailVerified || !email || configured !== email) return false;
  return email.endsWith("@gmail.com") || Boolean(identity.hostedDomain?.trim());
}

/** Returns true when this identity is the enrolled (singleton) administrator. Throws if that account is disabled. */
export async function resolveAdminEnrollment(db: Database, identity: VerifiedIdentity, settings: EnrollmentSettings, clock: Clock): Promise<boolean> {
  const params = [identity.provider, identity.issuer, identity.subject];
  const existing = await db.transaction(async tx => {
    const found = await tx.query<{ id: string; status: string }>(
      "SELECT id,status FROM admin_accounts WHERE provider=$1 AND issuer=$2 AND provider_subject=$3 FOR UPDATE", params);
    const row = found.rows[0];
    if (!row) return null;
    if (row.status !== "active") throw new AdminAccessDeniedError();
    await tx.query("UPDATE admin_accounts SET contact_email=$2, display_name=$3, updated_at=GREATEST(created_at,$4) WHERE id=$1",
      [row.id, identity.email, identity.displayName, clock.now()]);
    return row.id;
  });
  if (existing) return true;
  const taken = await db.transaction(async tx => (await tx.query<{ n: number }>("SELECT count(*)::int AS n FROM admin_accounts")).rows[0].n > 0);
  if (taken || !eligibleForEnrollment(identity, settings)) return false;
  const now = clock.now();
  try {
    await db.transaction(tx => tx.query(
      `INSERT INTO admin_accounts(id,singleton_key,provider,issuer,provider_subject,contact_email,display_name,status,created_at,updated_at)
       VALUES ($1,1,$2,$3,$4,$5,$6,'active',$7,$7)`, [randomUUID(), ...params, identity.email, identity.displayName, now]));
    return true;
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const winner = await db.transaction(async tx => (await tx.query<{ status: string }>(
      "SELECT status FROM admin_accounts WHERE provider=$1 AND issuer=$2 AND provider_subject=$3", params)).rows[0]);
    if (winner?.status === "active") return true;
    throw new AdminAccessDeniedError();
  }
}

/** Grants USER and ADMIN to an active account under the global authorization lock (never overrides last-admin rules). */
export async function ensureBootstrapAdmin(db: Database, userId: string, clock: Clock): Promise<void> {
  await db.transaction(async tx => {
    await tx.query("SELECT id FROM authorization_lock WHERE id=1 FOR UPDATE");
    const target = await tx.query<{ status: string }>("SELECT status FROM users WHERE id=$1 FOR UPDATE", [userId]);
    if (target.rows[0]?.status !== "active") throw new AccountUnavailableError();
    await grantMandatoryUser(tx, userId, clock);
    await tx.query(
      `INSERT INTO user_roles(user_id,role,granted_at,granted_by_user_id)
       SELECT $1,'ADMIN',$2,NULL WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id=$1 AND role='ADMIN')`, [userId, clock.now()]);
  });
}

export type SignedInAccount = Readonly<{ principal: LocalPrincipal; returnPath: string; intent: VerifiedIdentity["intent"] }>;

/** Maps a verified OIDC identity to the local account exactly as Spring's success handler does. */
export async function signInWithIdentity(db: Database, identity: VerifiedIdentity, settings: IdentitySettings, clock: Clock): Promise<SignedInAccount> {
  if (identity.intent === "deletion_reauth") {
    if (!identity.expectedUserId) throw new AccountUnavailableError();
    const principal = await requireExistingForReauthentication(db, identity, identity.expectedUserId, settings, clock);
    return { principal, returnPath: "/home/profile?deletion=confirm", intent: identity.intent };
  }
  assertCanonical(identity, settings);
  const admin = await resolveAdminEnrollment(db, identity, settings.enrollment, clock);
  let principal = await resolveLearner(db, identity, settings, clock);
  if (admin) {
    await ensureBootstrapAdmin(db, principal.userId, clock);
    principal = await loadActivePrincipal(db, principal.userId, clock);
  }
  return { principal, returnPath: identity.returnPath, intent: identity.intent };
}
