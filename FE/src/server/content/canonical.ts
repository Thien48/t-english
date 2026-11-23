import { createHash } from "node:crypto";

/**
 * JSON with object keys sorted at every level. PostgreSQL JSONB reorders keys, so hashes of stored and source
 * documents only match when both sides are serialized this way.
 */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    if (typeof value === "number" && !Number.isFinite(value)) throw new Error("Non-finite numbers cannot be stored as JSON.");
    if (value === undefined) throw new Error("undefined cannot be stored as JSON.");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>).filter(([, item]) => item !== undefined)
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(",")}}`;
}

export const contentHash = (value: unknown) => createHash("sha256").update(canonicalJson(value)).digest("hex");
