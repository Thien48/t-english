import "server-only";
import { deriveKey, parseKey } from "../auth/crypto";

export type DictionaryConfig = Readonly<{ limiterKey: Buffer; trustedClientIpHeader: string | null }>;

// Headers that can never carry a client address, even if misconfigured.
const FORBIDDEN_HEADERS = new Set(["cookie", "set-cookie", "authorization", "host", "origin", "referer", "user-agent", "content-type", "accept", "x-xsrf-token", "x-csrf-token"]);

export function dictionaryConfig(env: Readonly<Record<string, string | undefined>> = process.env): DictionaryConfig {
  const header = env.TRUSTED_CLIENT_IP_HEADER?.trim().toLowerCase() || null;
  if (header && (!/^[a-z][a-z0-9-]{0,63}$/.test(header) || FORBIDDEN_HEADERS.has(header))) throw new Error("TRUSTED_CLIENT_IP_HEADER must name a proxy-set header.");
  return Object.freeze({ limiterKey: deriveKey(parseKey(env.AUTH_SECRET_KEY, "AUTH_SECRET_KEY"), "ratelimit"), trustedClientIpHeader: header });
}
