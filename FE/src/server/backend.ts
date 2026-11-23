// Whole-backend selector (ADR 0005, ARCH-003). Deliberately not "server-only": it only parses a mode name,
// holds no secrets, and is also read by proxy.ts. Unset means Next (ARCH-007 cutover, 2026-11-23); "spring" is the explicit
// fallback until BE/ is retired; any other value fails closed.
export type AppBackend = "spring" | "next";

export function appBackend(env: Readonly<Record<string, string | undefined>> = process.env): AppBackend {
  const value = env.APP_BACKEND?.trim();
  if (!value || value === "next") return "next";
  if (value === "spring") return "spring";
  throw new Error("APP_BACKEND must be spring or next.");
}

/** Internal route-handler prefix. It is never reachable directly; proxy.ts rewrites to it in Next mode only. */
export const NEXT_BACKEND_PREFIX = "/next-backend";
