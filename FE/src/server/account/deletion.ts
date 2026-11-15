import "server-only";
import { clearCookie, cookieNames, readRawCookie, readTokenCookie, setTokenCookie } from "../auth/cookies";
import { constantTimeEquals, deriveKey, hmacBase64Url } from "../auth/crypto";
import type { AuthConfig } from "../auth/config";
import { beginAuthorization, OIDC_TRANSACTION_TTL_MS } from "../auth/oidc";
import { authenticate, requireSession, type AuthContext } from "../auth/handlers";
import { revokeUserSessions } from "../auth/session-store";
import { problem, problemResponse } from "../problem";
import { lockActiveOwner, methodNotAllowed, NO_STORE, OwnerProblem, ownerProblemFor } from "../owner/http";

// Re-authentication for account deletion (V11). Spring kept two session attributes (pending challenge, verified
// proof). Here each is a signed cookie bound to the opaque session token and the user id, so it cannot be moved to
// another session or account, expires in minutes, and dies with the session (deletion revokes every session).
export const CHALLENGE_LIFETIME_MS = 5 * 60_000;
export const RECENT_AUTHENTICATION_MS = 5 * 60_000;
export const CLOCK_SKEW_MS = 30_000;
export const REAUTH_PATH = "/oauth2/authorization/google?reauth=deletion";
export const REAUTH_RETURN_PATH = "/home/profile?deletion=confirm";

type Kind = "p" | "v"; // pending challenge | verified re-authentication
const SHAPE = /^([pv])\.(\d{10,16})\.([A-Za-z0-9_-]{43})$/;

const proofKey = (config: AuthConfig) => deriveKey(config.csrfKey, "deletion-proof");
const macFor = (config: AuthConfig, kind: Kind, at: number, sessionToken: string, userId: string) =>
  hmacBase64Url(proofKey(config), `deletion-${kind}`, `${sessionToken}\0${userId}\0${at}`);

/** Set-Cookie value for a proof of `kind` at `atMs`, valid only with this session token and user. */
export function deletionProofCookie(config: AuthConfig, kind: Kind, atMs: number, sessionToken: string, userId: string): string {
  return setTokenCookie(cookieNames(config.secureCookies).deletion, `${kind}.${Math.trunc(atMs)}.${macFor(config, kind, Math.trunc(atMs), sessionToken, userId)}`, config.secureCookies, RECENT_AUTHENTICATION_MS / 1000 + 60);
}

export const clearDeletionProof = (config: AuthConfig) => clearCookie(cookieNames(config.secureCookies).deletion, config.secureCookies);

/** Returns the proof timestamp only when the signature matches this session and user. */
export function readDeletionProof(header: string | null, config: AuthConfig, kind: Kind, sessionToken: string, userId: string): number | null {
  const raw = readRawCookie(header, cookieNames(config.secureCookies).deletion);
  const match = raw ? SHAPE.exec(raw) : null;
  if (!match || match[1] !== kind) return null;
  const at = Number(match[2]);
  return constantTimeEquals(match[3], macFor(config, kind, at, sessionToken, userId)) ? at : null;
}

const refuse = (status: number) => new Response(null, { status, headers: NO_STORE });

/** POST /api/v1/me/deletion/reauth — starts a same-user, fresh-login challenge bound to this session. */
export async function handleDeletionReauth(request: Request, ctx: AuthContext): Promise<Response> {
  if (request.method !== "POST") return methodNotAllowed("POST");
  const guard = await requireSession(request, ctx, { anyRole: ["USER"] });
  if (!guard.ok) return guard.response;
  const headers = new Headers(NO_STORE);
  headers.append("Set-Cookie", deletionProofCookie(ctx.config, "p", ctx.clock.now().getTime(), guard.auth.sessionToken, guard.auth.principal.userId));
  return Response.json({ authorizationUrl: REAUTH_PATH }, { headers });
}

/** GET /oauth2/authorization/google?reauth=deletion — only reachable with a live pending challenge for this session. */
export async function startDeletionReauth(request: Request, ctx: AuthContext, redirect: (location: string, cookies?: string[]) => Response): Promise<Response> {
  const unavailable = () => problemResponse(problem(404, "Not Found"));
  const names = cookieNames(ctx.config.secureCookies);
  const sessionToken = readTokenCookie(request.headers.get("cookie"), names.session);
  const auth = sessionToken ? await authenticate(request, ctx) : null;
  if (!auth || !auth.principal.roles.includes("USER")) return unavailable();
  const startedAt = readDeletionProof(request.headers.get("cookie"), ctx.config, "p", auth.sessionToken, auth.principal.userId);
  const now = ctx.clock.now().getTime();
  if (startedAt === null || startedAt + CHALLENGE_LIFETIME_MS <= now || startedAt > now + CLOCK_SKEW_MS) return unavailable();
  if (!ctx.config.oauthConfigured) return redirect(`${ctx.config.origin}/login?error=configuration`);
  try {
    const begin = await beginAuthorization(ctx.db, ctx.config.oidc, ctx.clock, { intent: "deletion_reauth", expectedUserId: auth.principal.userId, returnPath: REAUTH_RETURN_PATH });
    return redirect(begin.authorizationUrl.toString(), [setTokenCookie(names.oidc, begin.browserToken, ctx.config.secureCookies, OIDC_TRANSACTION_TTL_MS / 1000)]);
  } catch {
    return redirect(`${ctx.config.origin}/login?error=oauth`);
  }
}

/**
 * Callback side. The provider-verified identity already belongs to `expectedUserId`; here the current session must
 * belong to the same user and hold the pending challenge, and the provider's own `auth_time` must be fresh and no older
 * than the challenge. Returns the Set-Cookie value for the verified proof, or null (caller revokes the session).
 */
export function verifiedProofFor(header: string | null, config: AuthConfig, now: number, input: { sessionToken: string; sessionUserId: string; expectedUserId: string; authTimeSeconds: number | null }): string | null {
  if (input.sessionUserId !== input.expectedUserId || input.authTimeSeconds === null || !Number.isFinite(input.authTimeSeconds)) return null;
  const startedAt = readDeletionProof(header, config, "p", input.sessionToken, input.expectedUserId);
  if (startedAt === null || startedAt + CHALLENGE_LIFETIME_MS + CLOCK_SKEW_MS <= now) return null;
  const authenticatedAt = Math.trunc(input.authTimeSeconds * 1000);
  if (authenticatedAt < startedAt - CLOCK_SKEW_MS || authenticatedAt < now - RECENT_AUTHENTICATION_MS || authenticatedAt > now + CLOCK_SKEW_MS) return null;
  return deletionProofCookie(config, "v", authenticatedAt, input.sessionToken, input.expectedUserId);
}

/** DELETE /api/v1/me — needs a fresh same-user proof for this very session; then deletion starts and all sessions die. */
export async function handleAccountDeletion(request: Request, ctx: AuthContext): Promise<Response> {
  const guard = await requireSession(request, ctx, { anyRole: ["USER"] });
  if (!guard.ok) return guard.response;
  const { sessionToken, principal } = guard.auth;
  const verifiedAt = readDeletionProof(request.headers.get("cookie"), ctx.config, "v", sessionToken, principal.userId);
  const now = ctx.clock.now().getTime();
  if (verifiedAt === null || verifiedAt + RECENT_AUTHENTICATION_MS <= now) return refuse(428);
  try {
    await ctx.db.transaction(async tx => {
      // Same lock order as role changes (authorization lock, then the account row). Unlike Spring, an administrator cannot
      // delete themselves out of the "at least one active administrator" invariant (ADMIN-002).
      await tx.query("SELECT id FROM authorization_lock WHERE id=1 FOR UPDATE");
      await lockActiveOwner(tx, principal.userId);
      const admin = await tx.query("SELECT 1 FROM user_roles WHERE user_id=$1 AND role='ADMIN'", [principal.userId]);
      if (admin.rowCount === 1) {
        const active = await tx.query<{ n: string }>("SELECT COUNT(*) AS n FROM users u JOIN user_roles r ON r.user_id=u.id WHERE u.status='active' AND r.role='ADMIN'");
        if (Number(active.rows[0].n) <= 1) throw new OwnerProblem(409, "At least one active administrator must remain.", "Account deletion blocked");
      }
      await tx.query("UPDATE users SET status='deleting', deletion_requested_at=$2, updated_at=GREATEST(created_at,$2) WHERE id=$1", [principal.userId, ctx.clock.now()]);
      await revokeUserSessions(tx, principal.userId);
    });
  } catch (error) {
    return ownerProblemFor(error);
  }
  const names = cookieNames(ctx.config.secureCookies);
  const headers = new Headers(NO_STORE);
  headers.append("Set-Cookie", clearCookie(names.session, ctx.config.secureCookies));
  headers.append("Set-Cookie", clearDeletionProof(ctx.config));
  return new Response(null, { status: 202, headers });
}
