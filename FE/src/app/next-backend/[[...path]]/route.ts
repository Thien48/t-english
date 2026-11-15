import { appBackend } from "@/server/backend";
import { nextAuthContext } from "@/server/auth/context";
import { dispatchNextBackend } from "@/server/auth/dispatch";
import { asProblemResponse, problem, problemResponse } from "@/server/problem";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Internal target of proxy.ts in APP_BACKEND=next mode. Direct requests are rejected by proxy.ts, and this
// handler refuses to serve unless Next mode is selected, so Spring mode never touches Next-owned state.
async function handle(request: Request, { params }: { params: Promise<{ path?: string[] }> }): Promise<Response> {
  try {
    if (appBackend() !== "next") return problemResponse(problem(404, "Not Found"));
  } catch {
    return problemResponse(problem(503, "Service Unavailable"));
  }
  let context;
  try {
    context = await nextAuthContext();
  } catch {
    return problemResponse(problem(503, "Service Unavailable", "The service is temporarily unavailable."));
  }
  try {
    return await dispatchNextBackend(request, (await params).path ?? [], context);
  } catch (error) {
    return asProblemResponse(error);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS };
