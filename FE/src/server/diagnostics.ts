import "server-only";
import { SchemaMismatchError } from "./schema";

/**
 * A short, secret-free reason for an initialization failure, for operator logs. Only an error code or our own
 * configuration/schema message is returned; anything that looks like it carries a URL, credential or address is replaced.
 */
export function safeReason(error: unknown): string {
  if (!(error instanceof Error)) return "unknown";
  if (error instanceof SchemaMismatchError) return error.message.slice(0, 400);
  const code = (error as { code?: unknown }).code;
  const message = error.message.length <= 160 && !/[:@\/\\]\S|\b\d{1,3}(?:\.\d{1,3}){3}\b|password/i.test(error.message) ? error.message : "";
  if (typeof code === "string" && /^[A-Z0-9_]{2,40}$/.test(code)) return message ? `${code}: ${message}` : code;
  return message || error.name;
}

export function logUnavailable(stage: "config" | "initialize", error: unknown): void {
  console.error(JSON.stringify({ event: "next_backend_unavailable", stage, reason: safeReason(error) }));
}
