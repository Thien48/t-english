import "server-only";
import { isWellFormedToken } from "./session-store";

// ADR 0005: host-prefixed names when the public origin is HTTPS; distinct names for local HTTP.
export type CookieNames = Readonly<{ session: string; oidc: string; deletion: string }>;

export function cookieNames(secure: boolean): CookieNames {
  return secure
    ? { session: "__Host-tenglish-next-session", oidc: "__Host-tenglish-next-oidc", deletion: "__Host-tenglish-next-deletion" }
    : { session: "tenglish-next-session", oidc: "tenglish-next-oidc", deletion: "tenglish-next-deletion" };
}

/** Returns the cookie value only when it has the exact opaque-token shape. */
export function readTokenCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0 || part.slice(0, index).trim() !== name) continue;
    const value = part.slice(index + 1).trim();
    return isWellFormedToken(value) ? value : null;
  }
  return null;
}

export function setTokenCookie(name: string, value: string, secure: boolean, maxAgeSeconds: number): string {
  return `${name}=${value}; Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function clearCookie(name: string, secure: boolean): string {
  return `${name}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/** Raw cookie value (no token-shape check) for signed, self-describing cookies. */
export function readRawCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index >= 0 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim().slice(0, 200);
  }
  return null;
}
