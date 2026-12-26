import "server-only";
import { problem, problemResponse } from "../problem";
import { handleAdminAccounts } from "../account/admin";
import { handleMe } from "../account/profile";
import { handleAccountDeletion, handleDeletionReauth } from "../account/deletion";
import { completeLogin, csrf, logout, startLogin, type AuthContext } from "./handlers";
import { defaultDictionaryDeps } from "../dictionary/context";
import { handleDictionary, handleSenses, type DictionaryDeps } from "../dictionary/handlers";
import { handleSounds } from "../ipa/sounds";
import { dispatchOwner } from "../owner/routes";
import type { PronunciationDeps } from "../pronunciation/handlers";
import { defaultTranslateDeps } from "../translate/context";
import { handleReading, handleTranslate, type TranslateDeps } from "../translate/handlers";
import { defaultLessonContentDeps } from "../content/read-context";
import { handleLessonContent, type LessonContentDeps } from "../content/read-api";
import { runWritingFeedback } from "../ai/orchestrator/run";
import { defaultWritingDeps } from "../writing/context";
import { handleWritingFeedback, type WritingDeps } from "../writing/handlers";

export type DispatchOverrides = Readonly<{ dictionary?: DictionaryDeps; pronunciation?: PronunciationDeps; translate?: TranslateDeps; lessonContent?: LessonContentDeps; writing?: WritingDeps }>;

const notYetAvailable = () => problemResponse(problem(503, "Service Unavailable", "This endpoint is not yet available in the Next.js backend."));

/** Routes implemented in Next mode. Everything else is a safe 404/503: never a fallback to Spring. */
export async function dispatchNextBackend(request: Request, segments: readonly string[], ctx: AuthContext, overrides: DispatchOverrides = {}): Promise<Response> {
  const path = `/${segments.join("/")}`;
  const sound = /^\/api\/v1\/ipa\/sounds(?:\/([^/]+))?$/.exec(path);
  if (sound) return handleSounds(request, ctx.db, sound[1]);
  if (path === "/api/v1/lessons") return handleLessonContent(request, overrides.lessonContent ?? defaultLessonContentDeps(ctx));
  if (path.startsWith("/api/v1/lessons/")) {
    const lessonPath = path.slice("/api/v1/lessons/".length).split("/");
    return handleLessonContent(request, overrides.lessonContent ?? defaultLessonContentDeps(ctx), lessonPath);
  }
  const owner = await dispatchOwner(request, path, ctx, overrides);
  if (owner) return owner;
  const admin = /^\/api\/v1\/admin\/accounts((?:\/[^/]+){0,3})$/.exec(path);
  if (admin) return handleAdminAccounts(request, ctx, admin[1].split("/").filter(Boolean));
  switch (path) {
    case "/api/v1/dictionary": return handleDictionary(request, ctx, overrides.dictionary ?? defaultDictionaryDeps(ctx));
    case "/api/v1/dictionary/senses": return handleSenses(request, ctx, overrides.dictionary ?? defaultDictionaryDeps(ctx));
    case "/api/v1/translate": return handleTranslate(request, ctx, overrides.translate ?? defaultTranslateDeps(ctx));
    case "/api/v1/translate/reading": return handleReading(request, ctx, overrides.translate ?? defaultTranslateDeps(ctx));
    case "/api/v1/writing/feedback": return handleWritingFeedback(request, ctx, overrides.writing ?? defaultWritingDeps(ctx, runWritingFeedback));
    case "/oauth2/authorization/google": return startLogin(request, ctx);
    case "/login/oauth2/code/google": return completeLogin(request, ctx);
    case "/logout": return logout(request, ctx);
    case "/api/v1/auth/csrf": return csrf(request, ctx);
    case "/api/v1/me": return request.method === "DELETE" ? handleAccountDeletion(request, ctx) : handleMe(request, ctx);
    case "/api/v1/me/deletion/reauth": return handleDeletionReauth(request, ctx);
  }
  return path === "/api" || path.startsWith("/api/") ? notYetAvailable() : problemResponse(problem(404, "Not Found"));
}
