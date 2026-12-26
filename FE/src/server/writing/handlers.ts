import "server-only";
import { z } from "zod";
import { feedbackGoals, feedbackLevels, feedbackLocales, maxFeedbackRequestChars, maxFeedbackTextChars } from "@/features/writing/feedback-contract";
import { authenticate, type AuthContext } from "../auth/handlers";
import { cookieNames, readTokenCookie } from "../auth/cookies";
import { verifyCsrf } from "../auth/csrf";
import { problem, problemResponse, ProblemError } from "../problem";
import type { WritingService } from "./service";

export type WritingDeps = Readonly<{ service: WritingService }>;

// JSON may escape every accepted UTF-16 code unit as six ASCII bytes.
const MAX_BODY_BYTES = 20_480;
const invalid = () => problemResponse(problem(400, "Invalid request"));
const unavailable = () => problemResponse(problem(503, "Service Unavailable", "Writing feedback is unavailable."));

export const writingFeedbackRequest = z.object({
  text: z.string().trim().min(1).max(maxFeedbackTextChars),
  level: z.enum(feedbackLevels),
  locale: z.enum(feedbackLocales),
  goal: z.enum(feedbackGoals),
  request: z.string().trim().min(1).max(maxFeedbackRequestChars).optional(),
  consent: z.literal(true),
}).strict().superRefine((value, ctx) => {
  if ((value.goal === "auto") !== (value.request !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["request"], message: "Invalid request" });
  }
});

async function readBody(request: Request): Promise<unknown> {
  const declared = request.headers.get("content-length");
  if (declared !== null && /^\d+$/.test(declared) && Number(declared) > MAX_BODY_BYTES) return undefined;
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

/** POST /api/v1/writing/feedback: private, consented, and never cached. */
export async function handleWritingFeedback(request: Request, ctx: AuthContext, deps: WritingDeps): Promise<Response> {
  const sessionToken = readTokenCookie(request.headers.get("cookie"), cookieNames(ctx.config.secureCookies).session);
  if (request.method !== "POST") return problemResponse(problem(405, "Method Not Allowed"), { Allow: "POST" });
  if (!verifyCsrf(request, { key: ctx.config.csrfKey, origin: ctx.config.origin }, sessionToken)) return problemResponse(problem(403, "Forbidden", "Access denied"));
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return invalid();
  try {
    const body = await readBody(request);
    const checked = writingFeedbackRequest.safeParse(body);
    if (!checked.success) return invalid();
    const auth = await authenticate(request, ctx);
    if (!auth) return problemResponse(problem(401, "Unauthorized", "Authentication required"));
    const response = await deps.service.feedback(auth.principal.userId, checked.data, request.signal);
    return Response.json(response, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ProblemError && error.problem.status === 429) {
      return problemResponse(problem(429, "Too Many Requests", "Writing feedback limit reached."));
    }
    // Database, provider, orchestration and limiter failures share a content-free refusal.
    return unavailable();
  }
}
