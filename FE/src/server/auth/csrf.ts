import "server-only";
import { constantTimeEquals, hmacBase64Url } from "./crypto";

// Synchronizer token derived with HMAC from the server-held key and the server-validated session token.
// There is no client-held cookie to forge: an attacker cannot compute a token for a victim's session.
export const CSRF_HEADER_NAME = "X-XSRF-TOKEN";
export const CSRF_PARAMETER_NAME = "_csrf";
const ACCEPTED_HEADERS = [CSRF_HEADER_NAME, "X-CSRF-TOKEN"];
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export const isSafeMethod = (method: string) => SAFE_METHODS.has(method.toUpperCase());

/** `sessionToken` is null for anonymous requests, which carry no ambient authority to protect. */
export function csrfTokenFor(key: Buffer, sessionToken: string | null): string {
  return hmacBase64Url(key, "csrf", sessionToken ?? "anonymous");
}

export type CsrfCheck = Readonly<{ key: Buffer; origin: string }>;

/** Unsafe-method check: exact-origin defense in depth plus the HMAC token. Rotates implicitly with the session. */
export function verifyCsrf(request: Request, check: CsrfCheck, sessionToken: string | null): boolean {
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== check.origin) return false;
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const supplied = ACCEPTED_HEADERS.map(name => request.headers.get(name)).find(Boolean);
  if (!supplied || supplied.length > 128) return false;
  return constantTimeEquals(supplied, csrfTokenFor(check.key, sessionToken));
}
