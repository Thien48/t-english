import "server-only";
import type { Clock } from "../clock";
import type { Database } from "../db";
import { problem, problemResponse } from "../problem";
import type { AuthConfig } from "./config";
import { clearCookie, cookieNames, readTokenCookie, setTokenCookie } from "./cookies";
import { CSRF_HEADER_NAME, CSRF_PARAMETER_NAME, csrfTokenFor, isSafeMethod, verifyCsrf } from "./csrf";
import { AccountUnavailableError, loadActivePrincipal, loginFailureFor, signInWithIdentity, type LocalPrincipal, type Role } from "./identity";
import { beginAuthorization, completeAuthorization, OidcFlowError, OIDC_TRANSACTION_TTL_MS } from "./oidc";
import { clearDeletionProof, REAUTH_RETURN_PATH, startDeletionReauth, verifiedProofFor } from "../account/deletion";
import { issueSession, resolveSession, revokeSession, SESSION_ABSOLUTE_MS } from "./session-store";

// Framework-agnostic handlers (Request -> Response) so route files stay thin and tests need no Next runtime.
export type AuthContext = Readonly<{ config: AuthConfig; db: Database; clock: Clock }>;

const NO_STORE = { "Cache-Control": "no-store" };

function redirect(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ ...NO_STORE, Location: location });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

const loginError = (ctx: AuthContext, code: string) => `${ctx.config.origin}/login?error=${code}`;

/** GET /oauth2/authorization/google */
export async function startLogin(request: Request, ctx: AuthContext): Promise<Response> {
  if (request.method !== "GET") return problemResponse(problem(405, "Method Not Allowed"), { Allow: "GET" });
  // Deletion re-authentication is reachable only through its own signed, session-bound challenge; any other value is a 404.
  const reauth = new URL(request.url).searchParams.getAll("reauth");
  if (reauth.length) return reauth.length === 1 && reauth[0] === "deletion" ? startDeletionReauth(request, ctx, redirect) : problemResponse(problem(404, "Not Found"));
  if (!ctx.config.oauthConfigured) return redirect(loginError(ctx, "configuration"));
  const names = cookieNames(ctx.config.secureCookies);
  try {
    const begin = await beginAuthorization(ctx.db, ctx.config.oidc, ctx.clock, { intent: "login", returnPath: "/home" });
    return redirect(begin.authorizationUrl.toString(), [setTokenCookie(names.oidc, begin.browserToken, ctx.config.secureCookies, OIDC_TRANSACTION_TTL_MS / 1000)]);
  } catch {
    return redirect(loginError(ctx, "oauth"));
  }
}

/** GET /login/oauth2/code/google */
export async function completeLogin(request: Request, ctx: AuthContext): Promise<Response> {
  if (request.method !== "GET") return problemResponse(problem(405, "Method Not Allowed"), { Allow: "GET" });
  const { secureCookies } = ctx.config;
  const names = cookieNames(secureCookies);
  const clearOidc = clearCookie(names.oidc, secureCookies);
  const params = new URL(request.url).searchParams;
  const cookieHeader = request.headers.get("cookie");
  const failure = (code: string) => redirect(loginError(ctx, code), [clearOidc]);
  let reauthenticating = false;
  try {
    // The one-time transaction is consumed (auto-commit) before any network call to the provider.
    const identity = await completeAuthorization(ctx.db, ctx.config.oidc, ctx.clock, { params, browserToken: readTokenCookie(cookieHeader, names.oidc) });
    reauthenticating = identity.intent === "deletion_reauth";
    const account = await signInWithIdentity(ctx.db, identity, ctx.config.identity, ctx.clock);
    const previous = readTokenCookie(cookieHeader, names.session) ?? undefined;
    if (account.intent === "deletion_reauth") return await completeDeletionReauth(ctx, cookieHeader, identity.authTime, account.principal.userId, identity.expectedUserId, clearOidc, failure);
    const session = await ctx.db.transaction(tx => issueSession(tx, account.principal.userId, ctx.clock, previous));
    return redirect(`${ctx.config.origin}${account.returnPath}`, [
      setTokenCookie(names.session, session.token, secureCookies, SESSION_ABSOLUTE_MS / 1000), clearOidc]);
  } catch (error) {
    if (error instanceof OidcFlowError) return failure(error.code === "provider_error" && params.get("error") === "access_denied" ? "canceled" : "oauth");
    // Spring invalidates the session when a deletion re-authentication cannot be honored.
    if (reauthenticating) return denyReauthentication(ctx, cookieHeader, failure("unavailable"));
    return failure(loginFailureFor(error));
  }
}

async function denyReauthentication(ctx: AuthContext, cookieHeader: string | null, denied: Response): Promise<Response> {
  const names = cookieNames(ctx.config.secureCookies);
  const sessionToken = readTokenCookie(cookieHeader, names.session);
  if (sessionToken) await revokeSession(ctx.db, sessionToken);
  denied.headers.append("Set-Cookie", clearCookie(names.session, ctx.config.secureCookies));
  denied.headers.append("Set-Cookie", clearDeletionProof(ctx.config));
  return denied;
}

/** Re-authentication never rotates or creates a session: it only proves the same user is present on this session. */
async function completeDeletionReauth(ctx: AuthContext, cookieHeader: string | null, authTime: number | null, verifiedUserId: string, expectedUserId: string | null, clearOidc: string, failure: (code: string) => Response): Promise<Response> {
  const names = cookieNames(ctx.config.secureCookies);
  const sessionToken = readTokenCookie(cookieHeader, names.session);
  const session = sessionToken ? await authenticate(new Request(ctx.config.origin, { headers: { cookie: cookieHeader ?? "" } }), ctx) : null;
  const proof = session && sessionToken && expectedUserId === verifiedUserId
    ? verifiedProofFor(cookieHeader, ctx.config, ctx.clock.now().getTime(), { sessionToken, sessionUserId: session.principal.userId, expectedUserId, authTimeSeconds: authTime })
    : null;
  if (!proof) return denyReauthentication(ctx, cookieHeader, failure("unavailable"));
  return redirect(`${ctx.config.origin}${REAUTH_RETURN_PATH}`, [proof, clearOidc]);
}

export type Authenticated = Readonly<{ principal: LocalPrincipal; sessionToken: string }>;

/** Resolves the cookie to a live session of an active account, or null. Never trusts client-supplied identity. */
export async function authenticate(request: Request, ctx: AuthContext): Promise<Authenticated | null> {
  const token = readTokenCookie(request.headers.get("cookie"), cookieNames(ctx.config.secureCookies).session);
  if (!token) return null;
  const session = await ctx.db.transaction(tx => resolveSession(tx, token, ctx.clock));
  if (!session) return null;
  try {
    return { principal: await loadActivePrincipal(ctx.db, session.userId, ctx.clock), sessionToken: token };
  } catch (error) {
    if (error instanceof AccountUnavailableError) return null;
    throw error;
  }
}

export type Guard = { ok: true; auth: Authenticated } | { ok: false; response: Response };

/**
 * Shared wrapper for private handlers, in Spring's order: CSRF (unsafe methods) -> 401 -> 403 role check.
 * Roles are loaded from PostgreSQL per request, so revocation takes effect immediately.
 */
export async function requireSession(request: Request, ctx: AuthContext, options: { anyRole?: readonly Role[] } = {}): Promise<Guard> {
  const names = cookieNames(ctx.config.secureCookies);
  if (!isSafeMethod(request.method)) {
    const cookieToken = readTokenCookie(request.headers.get("cookie"), names.session);
    if (!verifyCsrf(request, { key: ctx.config.csrfKey, origin: ctx.config.origin }, cookieToken)) {
      return { ok: false, response: problemResponse(problem(403, "Forbidden", "Access denied")) };
    }
  }
  const auth = await authenticate(request, ctx);
  if (!auth) return { ok: false, response: problemResponse(problem(401, "Unauthorized", "Authentication required")) };
  if (options.anyRole && !options.anyRole.some(role => auth.principal.roles.includes(role))) {
    return { ok: false, response: problemResponse(problem(403, "Forbidden", "Access denied")) };
  }
  return { ok: true, auth };
}

/** GET /api/v1/auth/csrf — same JSON contract the FE client already consumes. */
export async function csrf(request: Request, ctx: AuthContext): Promise<Response> {
  if (request.method !== "GET") return problemResponse(problem(405, "Method Not Allowed"), { Allow: "GET" });
  const token = readTokenCookie(request.headers.get("cookie"), cookieNames(ctx.config.secureCookies).session);
  return Response.json({ token: csrfTokenFor(ctx.config.csrfKey, token), headerName: CSRF_HEADER_NAME, parameterName: CSRF_PARAMETER_NAME }, { headers: NO_STORE });
}

/** POST /logout — CSRF protected, revokes the server-side session and clears our cookies. */
export async function logout(request: Request, ctx: AuthContext): Promise<Response> {
  if (request.method !== "POST") return problemResponse(problem(405, "Method Not Allowed"), { Allow: "POST" });
  const { secureCookies } = ctx.config;
  const names = cookieNames(secureCookies);
  const token = readTokenCookie(request.headers.get("cookie"), names.session);
  if (!verifyCsrf(request, { key: ctx.config.csrfKey, origin: ctx.config.origin }, token)) {
    return problemResponse(problem(403, "Forbidden", "Access denied"));
  }
  if (token) await revokeSession(ctx.db, token);
  const headers = new Headers(NO_STORE);
  headers.append("Set-Cookie", clearCookie(names.session, secureCookies));
  headers.append("Set-Cookie", clearCookie(names.oidc, secureCookies));
  return new Response(null, { status: 204, headers });
}
