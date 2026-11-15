import { appBackend } from "@/server/backend";
import { nextAuthContext } from "@/server/auth/context";
import { dispatchNextBackend } from "@/server/auth/dispatch";
import { logUnavailable } from "@/server/diagnostics";
import { operationalRoute, serverHandler } from "@/server/http";
import { asProblemResponse, problem, problemResponse } from "@/server/problem";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Internal target of proxy.ts in APP_BACKEND=next mode. Direct requests are rejected by proxy.ts, and this
// handler refuses to serve unless Next mode is selected, so Spring mode never touches Next-owned state.
async function dispatch(request: Request, segments: readonly string[]): Promise<Response> {
  try {
    if (appBackend() !== "next") return problemResponse(problem(404, "Not Found"));
  } catch (error) {
    logUnavailable("config", error);
    return problemResponse(problem(503, "Service Unavailable"));
  }
  const operational = operationalRoute(request.method, `/${segments.join("/")}`);
  if (operational) return operational; // liveness only; unknown /actuator and /api/internal paths are a 404
  let context;
  try {
    context = await nextAuthContext();
  } catch (error) {
    logUnavailable("initialize", error);
    return problemResponse(problem(503, "Service Unavailable", "The service is temporarily unavailable."));
  }
  try {
    return await dispatchNextBackend(request, segments, context);
  } catch (error) {
    return asProblemResponse(error);
  }
}

// serverHandler adds X-Request-ID, request context and one sanitized completion/failure log per request (RequestCorrelationFilter).
async function handle(request: Request, { params }: { params: Promise<{ path?: string[] }> }): Promise<Response> {
  const segments = (await params).path ?? [];
  const response = await serverHandler("/next-backend/[...path]", incoming => dispatch(incoming, segments))(request);
  // Spring Security's default response headers, which API clients of the Spring backend already received.
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS };
