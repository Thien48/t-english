import "server-only";
import { randomUUID } from "node:crypto";
import * as client from "openid-client";
import { createRemoteJWKSet, jwtVerify } from "jose";
import type { Clock } from "../clock";
import { decrypt, encrypt, hmacBase64Url } from "./crypto";
import { newOpaqueToken, sha256Hex, type SessionDb } from "./session-store";

export const OIDC_TRANSACTION_TTL_MS = 10 * 60 * 1000;
export const DELETION_REAUTH_MAX_AGE_SECONDS = 300;

export type OidcSettings = Readonly<{
  issuer: string;
  clientId: string;
  clientSecret: string;
  /** Exact registered callback URL. Never derived from request headers. */
  redirectUri: string;
  /** Secret for AES-256-GCM of PKCE verifiers and HMAC derivation of nonces. */
  encryptionKey: Buffer;
  /** Only for controlled test providers on loopback; always false in production. */
  allowInsecureHttp?: boolean;
}>;

export type OidcIntent = "login" | "deletion_reauth";
export type OidcFailureCode = "invalid_transaction" | "provider_error" | "token_rejected";
export class OidcFlowError extends Error {
  constructor(readonly code: OidcFailureCode) { super(code); this.name = "OidcFlowError"; }
}

export type VerifiedIdentity = Readonly<{
  provider: "google";
  issuer: string;
  subject: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  avatarUrl: string | null;
  authTime: number | null;
  hostedDomain: string | null;
  intent: OidcIntent;
  expectedUserId: string | null;
  returnPath: string;
}>;

type Provider = Readonly<{ config: client.Configuration; keys: ReturnType<typeof createRemoteJWKSet> }>;
const configurations = new Map<string, Promise<Provider>>();

// openid-client validates claims but, per OIDC Core 3.1.3.7, does not verify the signature of an ID token
// returned by the token endpoint. We verify it with jose against the JWKS from the discovered metadata.
const SIGNING_ALGORITHMS = ["RS256", "ES256"];

function configuration(settings: OidcSettings): Promise<Provider> {
  const key = `${settings.issuer}\0${settings.clientId}\0${settings.allowInsecureHttp ? "i" : "s"}`;
  let cached = configurations.get(key);
  if (!cached) {
    cached = client.discovery(new URL(settings.issuer), settings.clientId, settings.clientSecret, undefined,
      settings.allowInsecureHttp ? { execute: [client.allowInsecureRequests] } : undefined).then(config => {
      const jwksUri = config.serverMetadata().jwks_uri;
      if (!jwksUri) throw new Error("Provider metadata has no jwks_uri");
      return { config, keys: createRemoteJWKSet(new URL(jwksUri), { timeoutDuration: 3_000, cooldownDuration: 30_000 }) };
    });
    cached.catch(() => configurations.delete(key));
    configurations.set(key, cached);
  }
  return cached;
}

export function resetOidcConfigurationCacheForTests() { configurations.clear(); }

/** Same-origin relative paths only; anything else falls back to /home. */
export function safeReturnPath(value: unknown): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 256) return "/home";
  if (!value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return "/home";
  try {
    const parsed = new URL(value, "http://local.invalid");
    if (parsed.origin !== "http://local.invalid") return "/home";
  } catch { return "/home"; }
  return value;
}

// The nonce is recomputable from the state, so only digests are stored.
function nonceFor(settings: OidcSettings, state: string) { return hmacBase64Url(settings.encryptionKey, "oidc-nonce", state); }

export async function beginAuthorization(db: SessionDb, settings: OidcSettings, clock: Clock, input: {
  intent: OidcIntent; expectedUserId?: string; returnPath?: unknown;
}): Promise<{ authorizationUrl: URL; browserToken: string; expiresAt: Date }> {
  if (input.intent === "deletion_reauth" ? !input.expectedUserId : input.expectedUserId) throw new Error("Invalid OIDC intent");
  const { config } = await configuration(settings);
  const id = randomUUID();
  const state = client.randomState();
  const nonce = nonceFor(settings, state);
  const verifier = client.randomPKCECodeVerifier();
  const browserToken = newOpaqueToken();
  const now = clock.now();
  const expiresAt = new Date(now.getTime() + OIDC_TRANSACTION_TTL_MS);
  await db.query(
    `INSERT INTO next_oidc_transactions(id,browser_digest,state_digest,nonce_digest,pkce_verifier_ciphertext,intent,expected_user_id,return_path,expires_at,created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [id, sha256Hex(browserToken), sha256Hex(state), sha256Hex(nonce), encrypt(settings.encryptionKey, verifier, id),
      input.intent, input.expectedUserId ?? null, safeReturnPath(input.returnPath), expiresAt, now]);
  const parameters: Record<string, string> = {
    redirect_uri: settings.redirectUri,
    response_type: "code",
    scope: "openid profile email",
    code_challenge: await client.calculatePKCECodeChallenge(verifier),
    code_challenge_method: "S256",
    state,
    nonce,
  };
  if (input.intent === "deletion_reauth") {
    parameters.prompt = "login";
    parameters.max_age = String(DELETION_REAUTH_MAX_AGE_SECONDS);
  }
  return { authorizationUrl: client.buildAuthorizationUrl(config, parameters), browserToken, expiresAt };
}

type TransactionRow = {
  id: string; pkce_verifier_ciphertext: Buffer; nonce_digest: string; intent: OidcIntent; expected_user_id: string | null; return_path: string;
};

/**
 * Consumes the one-time transaction (atomically) then lets openid-client verify state, PKCE, issuer,
 * audience, signature, expiry and nonce. Provider tokens are discarded; only verified claims leave.
 */
export async function completeAuthorization(db: SessionDb, settings: OidcSettings, clock: Clock, input: {
  params: URLSearchParams; browserToken: unknown;
}): Promise<VerifiedIdentity> {
  const state = input.params.get("state");
  if (!state || state.length > 256 || typeof input.browserToken !== "string" || input.browserToken.length > 128) throw new OidcFlowError("invalid_transaction");
  const consumed = await db.query<TransactionRow>(
    `DELETE FROM next_oidc_transactions
      WHERE state_digest=$1 AND browser_digest=$2 AND expires_at > $3
      RETURNING id,pkce_verifier_ciphertext,nonce_digest,intent,expected_user_id,return_path`,
    [sha256Hex(state), sha256Hex(input.browserToken), clock.now()]);
  const tx = consumed.rows[0];
  if (!tx) throw new OidcFlowError("invalid_transaction");
  if (input.params.has("error")) throw new OidcFlowError("provider_error");
  const nonce = nonceFor(settings, state);
  if (sha256Hex(nonce) !== tx.nonce_digest) throw new OidcFlowError("invalid_transaction");
  let claims: client.IDToken | undefined;
  try {
    const verifier = decrypt(settings.encryptionKey, tx.pkce_verifier_ciphertext, tx.id);
    const { config, keys } = await configuration(settings);
    const currentUrl = new URL(settings.redirectUri);
    currentUrl.search = input.params.toString();
    const tokens = await client.authorizationCodeGrant(config, currentUrl, {
      pkceCodeVerifier: verifier,
      expectedState: state,
      expectedNonce: nonce,
      idTokenExpected: true,
      ...(tx.intent === "deletion_reauth" ? { maxAge: DELETION_REAUTH_MAX_AGE_SECONDS } : {}),
    });
    claims = tokens.claims();
    if (!tokens.id_token) throw new Error("missing id_token");
    // Signature, issuer, audience and expiry of the same token the claims came from.
    await jwtVerify(tokens.id_token, keys, { issuer: config.serverMetadata().issuer, audience: settings.clientId, algorithms: SIGNING_ALGORITHMS });
  } catch {
    throw new OidcFlowError("token_rejected");
  }
  const subject = claims?.sub;
  if (!claims || typeof subject !== "string" || subject.length === 0 || subject.length > 255 || claims.iss !== settings.issuer.replace(/\/$/, "") && claims.iss !== settings.issuer) {
    throw new OidcFlowError("token_rejected");
  }
  const text = (value: unknown, max: number) => (typeof value === "string" && value.length > 0 ? value.slice(0, max) : null);
  return {
    provider: "google",
    issuer: claims.iss,
    subject,
    email: text(claims.email, 320),
    emailVerified: claims.email_verified === true,
    displayName: text(claims.name, 200),
    avatarUrl: text(claims.picture, 2048),
    authTime: typeof claims.auth_time === "number" ? claims.auth_time : null,
    hostedDomain: text(claims.hd, 255),
    intent: tx.intent,
    expectedUserId: tx.expected_user_id,
    returnPath: tx.return_path,
  };
}
