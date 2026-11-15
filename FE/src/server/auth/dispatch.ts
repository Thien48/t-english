import "server-only";
import { problem, problemResponse } from "../problem";
import { loadProfile } from "../profile";
import { AccountUnavailableError } from "./identity";
import { completeLogin, csrf, logout, requireSession, startLogin, type AuthContext } from "./handlers";
import { defaultDictionaryDeps } from "../dictionary/context";
import { handleDictionary, handleSenses, type DictionaryDeps } from "../dictionary/handlers";
import { handleSounds } from "../ipa/sounds";
import { dispatchOwner } from "../owner/routes";
import type { PronunciationDeps } from "../pronunciation/handlers";

export type DispatchOverrides = Readonly<{ dictionary?: DictionaryDeps; pronunciation?: PronunciationDeps }>;

const NO_STORE = { "Cache-Control": "no-store" };

async function me(request: Request, ctx: AuthContext): Promise<Response> {
  if (request.method === "GET") {
    const guard = await requireSession(request, ctx);
    if (!guard.ok) return guard.response;
    try {
      return Response.json(await loadProfile(ctx.db, guard.auth.principal.userId), { headers: NO_STORE });
    } catch (error) {
      if (error instanceof AccountUnavailableError) return problemResponse(problem(401, "Unauthorized", "Authentication required"));
      throw error;
    }
  }
  // PATCH /api/v1/me is ARCH-006; fail safely rather than reaching Spring with an incompatible session.
  if (request.method === "PATCH") return notYetAvailable();
  return problemResponse(problem(405, "Method Not Allowed"), { Allow: "GET" });
}

const notYetAvailable = () => problemResponse(problem(503, "Service Unavailable", "This endpoint is not yet available in the Next.js backend."));

/** Routes implemented in Next mode. Everything else is a safe 404/503: never a fallback to Spring. */
export async function dispatchNextBackend(request: Request, segments: readonly string[], ctx: AuthContext, overrides: DispatchOverrides = {}): Promise<Response> {
  const path = `/${segments.join("/")}`;
  const sound = /^\/api\/v1\/ipa\/sounds(?:\/([^/]+))?$/.exec(path);
  if (sound) return handleSounds(request, ctx.db, sound[1]);
  const owner = await dispatchOwner(request, path, ctx, overrides);
  if (owner) return owner;
  switch (path) {
    case "/api/v1/dictionary": return handleDictionary(request, ctx, overrides.dictionary ?? defaultDictionaryDeps(ctx));
    case "/api/v1/dictionary/senses": return handleSenses(request, ctx, overrides.dictionary ?? defaultDictionaryDeps(ctx));
    case "/oauth2/authorization/google": return startLogin(request, ctx);
    case "/login/oauth2/code/google": return completeLogin(request, ctx);
    case "/logout": return logout(request, ctx);
    case "/api/v1/auth/csrf": return csrf(request, ctx);
    case "/api/v1/me": return me(request, ctx);
  }
  return path === "/api" || path.startsWith("/api/") ? notYetAvailable() : problemResponse(problem(404, "Not Found"));
}
