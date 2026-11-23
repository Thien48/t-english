import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { config, proxy } from "@/proxy";

const KEY = Buffer.alloc(32, 7).toString("base64");
const MARKER_RESPONSE_HEADER = "x-middleware-request-x-next-backend-dispatch";

function call(path: string, backend: string | undefined, init: { key?: string | null; marker?: string } = {}) {
  vi.stubEnv("APP_BACKEND", backend ?? "");
  vi.stubEnv("AUTH_SECRET_KEY", init.key === null ? "" : init.key ?? KEY);
  const headers = init.marker ? { "x-next-backend-dispatch": init.marker } : undefined;
  return proxy(new NextRequest(`http://localhost:3000${path}`, { headers }));
}
afterEach(() => vi.unstubAllEnvs());

describe("APP_BACKEND dispatch", () => {
  it.each(["spring", " spring "])("passes through to the Spring fallback rewrites when APP_BACKEND is %j (no secret needed)", backend => {
    const response = call("/api/v1/me?x=1", backend, { key: null });
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it.each([undefined, "", " next "])("defaults to the Next handler when APP_BACKEND is %j (ARCH-007 cutover)", backend => {
    const response = call("/api/v1/me?x=1", backend);
    expect(new URL(response.headers.get("x-middleware-rewrite")!).pathname).toBe("/next-backend/api/v1/me");
    expect(response.headers.get("x-middleware-next")).toBeNull();
    // Without the server secret the default fails closed instead of reaching Spring.
    expect(call("/api/v1/me", backend, { key: null }).status).toBe(503);
  });

  it.each(["/api/v1/me?x=1", "/oauth2/authorization/google", "/login/oauth2/code/google?code=a&state=b", "/logout", "/api/v1/unknown/endpoint"])(
    "rewrites %s to the internal Next handler and never to Spring", path => {
      const response = call(path, "next");
      const target = new URL(response.headers.get("x-middleware-rewrite")!);
      expect(target.origin).toBe("http://localhost:3000");
      expect(`${target.pathname}${target.search}`).toBe(`/next-backend${path}`);
      expect(response.headers.get(MARKER_RESPONSE_HEADER)).toMatch(/^[A-Za-z0-9_-]{43}$/);
    });

  it("fails closed for an unknown selector value or a missing server secret in Next mode", () => {
    for (const backend of ["Next", "both", "spring,next", "1"]) {
      const response = call("/api/v1/me", backend);
      expect(response.status).toBe(503);
      expect(response.headers.get("x-middleware-next")).toBeNull();
    }
    expect(call("/api/v1/me", "next", { key: null }).status).toBe(503);
  });

  it("only lets the internal prefix through with the proxy-issued marker, and only in Next mode", () => {
    const marker = call("/api/v1/me", "next").headers.get(MARKER_RESPONSE_HEADER)!;
    const internal = "/next-backend/api/v1/me";
    expect(call(internal, "next", { marker }).headers.get("x-middleware-next")).toBe("1");
    expect(call(internal, undefined, { marker }).headers.get("x-middleware-next")).toBe("1");
    for (const attempt of [call(internal, "next"), call(internal, "next", { marker: "forged" }), call(internal, "next", { marker: marker.slice(1) + "A" }),
      call(internal, "spring", { marker }), call(internal, " spring ", { marker }), call("/next-backend", "next")]) {
      expect(attempt.status).toBe(404);
      expect(attempt.headers.get("cache-control")).toBe("no-store");
    }
    // A marker made with a different secret (another deployment) is rejected.
    const other = call("/api/v1/me", "next", { key: Buffer.alloc(32, 9).toString("base64") }).headers.get(MARKER_RESPONSE_HEADER)!;
    expect(call(internal, "next", { marker: other }).status).toBe(404);
  });

  it("covers exactly the routes that next.config.ts forwards to Spring, plus the internal prefix", () => {
    expect(config.matcher).toEqual(["/api/:path*", "/oauth2/:path*", "/login/oauth2/:path*", "/logout", "/actuator/:path*", "/next-backend/:path*"]);
  });
});
