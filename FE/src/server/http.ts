import "server-only";

import { problem, problemResponse } from "./problem";
import { asProblemResponse, ProblemError } from "./problem";
import { completed, currentRequestId, failed, requestLogger, withRequestContext } from "./request-context";
import type { Logger } from "pino";

// The route template is a constant supplied by registration, never request.url.
export function serverHandler(routeTemplate: string, handler: (request: Request) => Promise<Response>, logger?: Logger) {
  return (request: Request) => withRequestContext(request.headers, async () => {
    const log = requestLogger(logger);
    let response: Response;
    try { response = await handler(request); }
    catch (error) {
      response = asProblemResponse(error);
      if (!(error instanceof ProblemError) && response.status >= 500) failed(log, routeTemplate, error);
    }
    response.headers.set("X-Request-ID", currentRequestId()!);
    completed(log, routeTemplate, response.status);
    return response;
  });
}

export function developmentCors(origin: string | null, allowedOrigins: readonly string[]): Headers {
  if (!origin || !allowedOrigins.includes(origin)) return new Headers();
  return new Headers({ "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Methods": "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept, X-XSRF-TOKEN", "Vary": "Origin" });
}

export function operationalRoute(method: string, path: string): Response | undefined {
  if (method === "GET" && (path === "/api/health" || path === "/actuator/health")) return Response.json({ status: "UP" }, { headers: { "Cache-Control": "no-store" } });
  if (path.startsWith("/actuator") || path.startsWith("/api/internal")) return problemResponse(problem(404, "Not Found"));
  return undefined;
}
