import "server-only";
import { z } from "zod";
import { authenticate, type AuthContext } from "../auth/handlers";
import { cookieNames, readTokenCookie } from "../auth/cookies";
import { verifyCsrf } from "../auth/csrf";
import { asProblemResponse, parseRequest, problem, problemResponse } from "../problem";
import { anonymousClientId, LimiterUnavailableError } from "../rate-limit";
import { DIRECTIONS, MAX_TRANSLATE_BYTES, MAX_TRANSLATE_CHARS, type TranslateClient, type TranslateService } from "./service";

export type TranslateDeps = Readonly<{ service: TranslateService; trustedClientIpHeader: string | null }>;

const MAX_BODY_BYTES = 2048;
const invalid = () => problemResponse(problem(400, "Invalid request"));

// The text travels in a POST body, never the URL, so it stays out of history, proxies and access logs.
export const translateRequest = z.object({
  text: z.string().trim().min(1).max(MAX_TRANSLATE_CHARS).refine(text => Buffer.byteLength(text, "utf8") <= MAX_TRANSLATE_BYTES, "Text is too long."),
  direction: z.enum(DIRECTIONS),
}).strict();

async function readBody(request: Request): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return undefined;
  const reader = request.body?.getReader();
  if (!reader) return undefined;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) { await reader.cancel(); return undefined; }
    chunks.push(value);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown; } catch { return undefined; }
}

export const readingRequest = z.object({
  text: z.string().trim().min(1).max(MAX_TRANSLATE_CHARS).refine(text => Buffer.byteLength(text, "utf8") <= MAX_TRANSLATE_BYTES, "Text is too long."),
}).strict();

/** POST /api/v1/translate: public (guests too). A valid session switches the caller to its own per-user bucket. */
export function handleTranslate(request: Request, ctx: AuthContext, deps: TranslateDeps): Promise<Response> {
  return handle(request, ctx, deps, body => {
    const { text, direction } = parseRequest(translateRequest, body);
    return client => deps.service.translate(client, text, direction);
  });
}

/** POST /api/v1/translate/reading: romaji of typed Japanese, same guards as translation, computed locally. */
export function handleReading(request: Request, ctx: AuthContext, deps: TranslateDeps): Promise<Response> {
  return handle(request, ctx, deps, body => {
    const { text } = parseRequest(readingRequest, body);
    return client => deps.service.romanize(client, text);
  });
}

async function handle(request: Request, ctx: AuthContext, deps: TranslateDeps, prepare: (body: unknown) => (client: TranslateClient) => Promise<unknown>): Promise<Response> {
  const sessionToken = readTokenCookie(request.headers.get("cookie"), cookieNames(ctx.config.secureCookies).session);
  if (request.method !== "POST") return problemResponse(problem(405, "Method Not Allowed"), { Allow: "POST" });
  if (!verifyCsrf(request, { key: ctx.config.csrfKey, origin: ctx.config.origin }, sessionToken)) return problemResponse(problem(403, "Forbidden", "Access denied"));
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return invalid();
  try {
    const body = await readBody(request);
    if (body === undefined) return invalid();
    // Validate before authenticating, so malformed requests never touch the session store.
    const run = prepare(body);
    const auth = await authenticate(request, ctx);
    const client: TranslateClient = auth
      ? { scope: "translate-user", id: auth.principal.userId }
      : { scope: "translate-anon", id: anonymousClientId(request.headers, deps.trustedClientIpHeader) };
    return Response.json(await run(client), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    // Limiter failure is a bounded refusal, never a bypass; the cause (database details) is not exposed.
    if (error instanceof LimiterUnavailableError) return problemResponse(problem(503, "Service Unavailable", "Translation is unavailable."));
    return asProblemResponse(error);
  }
}
