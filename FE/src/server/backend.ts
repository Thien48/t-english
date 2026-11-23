// Backend selector (ADR 0005). Deliberately not "server-only": it only parses a mode name, holds no secrets, and is also
// read by proxy.ts. Spring was retired by ARCH-007 (2026-11-23; last commit with BE/ is b71acb4), so Next is the only
// backend. APP_BACKEND may be unset or "next"; any other value, including a stale "spring", fails closed (503).
export type AppBackend = "next";

export function appBackend(env: Readonly<Record<string, string | undefined>> = process.env): AppBackend {
  const value = env.APP_BACKEND?.trim();
  if (!value || value === "next") return "next";
  throw new Error("APP_BACKEND must be unset or next.");
}

/** Internal route-handler prefix. It is never reachable directly; proxy.ts rewrites to it with a server-issued marker. */
export const NEXT_BACKEND_PREFIX = "/next-backend";
