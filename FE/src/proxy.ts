import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { appBackend, NEXT_BACKEND_PREFIX } from "@/server/backend";

const DISPATCH_HEADER = "x-next-backend-dispatch";

const problem = (status: number, title: string) =>
  NextResponse.json({ type: "about:blank", title, status }, { status, headers: { "Content-Type": "application/problem+json", "Cache-Control": "no-store" } });

// Proof that the internal URL was produced by this proxy, not typed by a client. Derived from a server secret.
function dispatchMarker(): string | null {
  const key = process.env.AUTH_SECRET_KEY?.trim();
  return key ? createHmac("sha256", key).update("next-backend-dispatch").digest("base64url") : null;
}

function isInternalPath(pathname: string) { return pathname === NEXT_BACKEND_PREFIX || pathname.startsWith(`${NEXT_BACKEND_PREFIX}/`); }

function hasMarker(request: NextRequest): boolean {
  const expected = dispatchMarker(), supplied = request.headers.get(DISPATCH_HEADER);
  if (!expected || !supplied || supplied.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
}

// Backend dispatch: the public API/auth paths are rewritten to the internal Next handler. Spring is retired (ARCH-007),
// so there is no pass-through mode; an invalid APP_BACKEND value or a missing server secret answers 503.
// The rewritten URL is routed through this proxy again, so the internal prefix is only let through with the marker.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  let mode;
  try { mode = appBackend(); } catch { return problem(503, "Service Unavailable"); }
  if (isInternalPath(pathname)) return mode === "next" && hasMarker(request) ? NextResponse.next() : problem(404, "Not Found");
  const marker = dispatchMarker();
  if (!marker) return problem(503, "Service Unavailable");
  const headers = new Headers(request.headers);
  headers.set(DISPATCH_HEADER, marker);
  return NextResponse.rewrite(new URL(`${NEXT_BACKEND_PREFIX}${pathname}${search}`, request.url), { request: { headers } });
}

export const config = {
  matcher: ["/api/:path*", "/oauth2/:path*", "/login/oauth2/:path*", "/logout", "/actuator/:path*", "/next-backend/:path*"],
};
