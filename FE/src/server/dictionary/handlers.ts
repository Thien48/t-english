import "server-only";
import { problem, problemResponse } from "../problem";
import { authenticate, requireSession, type AuthContext } from "../auth/handlers";
import { cookieNames, readTokenCookie } from "../auth/cookies";
import { verifyCsrf } from "../auth/csrf";
import { AccountUnavailableError } from "../auth/identity";
import { anonymousClientId, LimiterUnavailableError } from "../rate-limit";
import { InvalidWordError } from "../words/word-data";
import { WordProblem, type Client, type DictionaryService } from "./service";

export type DictionaryDeps = Readonly<{ service: DictionaryService; trustedClientIpHeader: string | null }>;

const REASONS: Record<number, string> = { 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 429: "Too Many Requests", 503: "Service Unavailable" };
const fail = (status: number, detail: string) => problemResponse(problem(status, REASONS[status] ?? "Error", detail));

export function wordProblemResponse(error: unknown): Response {
  if (error instanceof InvalidWordError) return fail(400, "Invalid word request.");
  if (error instanceof WordProblem) return fail(error.status, error.message);
  if (error instanceof AccountUnavailableError) return fail(401, "Account unavailable.");
  // Limiter failure is a bounded refusal, never a bypass; the cause (database details) is not exposed.
  if (error instanceof LimiterUnavailableError) return fail(503, "Word lookup is unavailable.");
  throw error;
}

async function wrongMethod(request: Request, ctx: AuthContext): Promise<Response> {
  const cookie = readTokenCookie(request.headers.get("cookie"), cookieNames(ctx.config.secureCookies).session);
  if (!verifyCsrf(request, { key: ctx.config.csrfKey, origin: ctx.config.origin }, cookie)) return fail(403, "Access denied");
  return problemResponse(problem(405, "Method Not Allowed"), { Allow: "GET" });
}

function params(request: Request): { term: unknown; locale: string } {
  const query = new URL(request.url).searchParams;
  return { term: query.get("term"), locale: query.get("locale") ?? "en" };
}

/** GET /api/v1/dictionary: public; a valid session switches the caller to its own per-user bucket. */
export async function handleDictionary(request: Request, ctx: AuthContext, deps: DictionaryDeps): Promise<Response> {
  if (request.method !== "GET") return wrongMethod(request, ctx);
  try {
    const auth = await authenticate(request, ctx);
    const client: Client = auth
      ? { scope: "dictionary-user", id: auth.principal.userId }
      : { scope: "dictionary-anon", id: anonymousClientId(request.headers, deps.trustedClientIpHeader) };
    const { term, locale } = params(request);
    if (term === null) throw new InvalidWordError();
    return Response.json(await deps.service.lookup(client, term, locale), { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return wordProblemResponse(error); }
}

/** GET /api/v1/dictionary/senses: private to signed-in learners (USER role), same CSRF/401/403 order as Spring. */
export async function handleSenses(request: Request, ctx: AuthContext, deps: DictionaryDeps): Promise<Response> {
  if (request.method !== "GET") return wrongMethod(request, ctx);
  const guard = await requireSession(request, ctx, { anyRole: ["USER"] });
  if (!guard.ok) return guard.response;
  try {
    const { term, locale } = params(request);
    if (term === null) throw new InvalidWordError();
    const primary = new URL(request.url).searchParams.get("primary");
    if (primary !== null && primary !== "include") throw new InvalidWordError();
    const client: Client = { scope: "dictionary-user", id: guard.auth.principal.userId };
    return Response.json(await deps.service.senses(client, term, locale, primary === "include"), { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return wordProblemResponse(error); }
}
