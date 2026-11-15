import "server-only";
import { deriveKey, parseKey } from "./crypto";
import type { IdentitySettings } from "./identity";
import type { OidcSettings } from "./oidc";

export const GOOGLE_ISSUER = "https://accounts.google.com";
export const CALLBACK_PATH = "/login/oauth2/code/google";

export type AuthConfig = Readonly<{
  /** Exact public origin, e.g. https://app.example. Redirects are never derived from request headers. */
  origin: string;
  secureCookies: boolean;
  /** Mirrors GOOGLE_OAUTH_CONFIGURED: when false the start route redirects to /login?error=configuration. */
  oauthConfigured: boolean;
  csrfKey: Buffer;
  oidc: OidcSettings;
  identity: IdentitySettings;
}>;

type Environment = Readonly<Record<string, string | undefined>>;

function serverValue(env: Environment, name: string): string {
  if (name.startsWith("NEXT_PUBLIC_")) throw new Error(`Server configuration must not use ${name}.`);
  const value = env[name]?.trim();
  if (!value) throw new Error(`Missing required server configuration: ${name}.`);
  return value;
}

function publicOrigin(value: string, production: boolean): string {
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("APP_PUBLIC_ORIGIN must be an absolute origin.");
  }
  if (production && url.protocol !== "https:") throw new Error("APP_PUBLIC_ORIGIN must use HTTPS in production.");
  return url.origin;
}

/** Strict, fail-fast configuration. Only called in Next mode, so Spring mode never requires these secrets. */
export function authConfig(env: Environment = process.env): AuthConfig {
  const production = env.NODE_ENV === "production";
  const origin = publicOrigin(env.APP_PUBLIC_ORIGIN?.trim() || "http://localhost:3000", production);
  const master = parseKey(serverValue(env, "AUTH_SECRET_KEY"), "AUTH_SECRET_KEY");
  const configured = env.GOOGLE_OAUTH_CONFIGURED === "true";
  return Object.freeze({
    origin,
    secureCookies: origin.startsWith("https://"),
    oauthConfigured: configured,
    csrfKey: deriveKey(master, "csrf"),
    oidc: Object.freeze({
      issuer: GOOGLE_ISSUER,
      clientId: configured ? serverValue(env, "GOOGLE_CLIENT_ID") : "unconfigured",
      clientSecret: configured ? serverValue(env, "GOOGLE_CLIENT_SECRET") : "unconfigured",
      redirectUri: `${origin}${CALLBACK_PATH}`,
      encryptionKey: deriveKey(master, "oidc"),
    }),
    identity: Object.freeze({
      canonicalIssuer: GOOGLE_ISSUER,
      enrollment: Object.freeze({
        enabled: env.ADMIN_ENROLLMENT_ENABLED === "true",
        email: env.ADMIN_ENROLLMENT_EMAIL?.trim() ?? "",
        subject: env.ADMIN_ENROLLMENT_SUBJECT?.trim() ?? "",
      }),
    }),
  });
}
