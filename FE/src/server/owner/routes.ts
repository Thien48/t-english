import "server-only";
import type { AuthContext } from "../auth/handlers";
import { defaultDictionaryDeps } from "../dictionary/context";
import type { DictionaryDeps } from "../dictionary/handlers";
import { handleIpaCompletions } from "../ipa/completions";
import { problem, problemResponse } from "../problem";
import { handleDailyGoal } from "../progress/daily-goal";
import { handleLessonActivities } from "../progress/lesson-activities";
import { handleProgress } from "../progress/progress";
import { handleStreak } from "../progress/streak";
import { defaultPronunciationDeps } from "../pronunciation/context";
import { handlePronunciation, type PronunciationDeps } from "../pronunciation/handlers";
import { handleMissedItems, handleReviewSummary } from "../review/missed-items";
import { handleSavedVocabulary } from "../vocabulary/saved";
import { handleWordNotes } from "../vocabulary/notes";
import { handleLearnedWords } from "../vocabulary/learned-words";

/**
 * Owner-scoped `/api/v1/me/**` routes ported in ARCH-005. Returns null for paths this feature does not own so the
 * caller can fall through to its safe 404/503 handling; it never forwards to Spring.
 */
export async function dispatchOwner(request: Request, path: string, ctx: AuthContext, overrides: { dictionary?: DictionaryDeps; pronunciation?: PronunciationDeps } = {}): Promise<Response | null> {
  const completions = /^\/api\/v1\/me\/ipa-completions(?:\/([^/]+))?$/.exec(path);
  if (completions) return handleIpaCompletions(request, ctx, completions[1]);
  const progress = /^\/api\/v1\/me\/progress(?:\/([^/]+))?$/.exec(path);
  if (progress) return handleProgress(request, ctx, progress[1]);
  // CONTENT-007 retired server-graded attempts (V23); answer 410 so clients do not treat it as a transient 503.
  if (/^\/api\/v1\/me\/exercise-attempts(?:\/[^/]+)?$/.test(path)) return problemResponse(problem(410, "Gone", "Exercise attempts were retired."));
  if (path === "/api/v1/me/streak") return handleStreak(request, ctx);
  if (path === "/api/v1/me/lesson-activities") return handleLessonActivities(request, ctx);
  if (path === "/api/v1/me/daily-goal") return handleDailyGoal(request, ctx);
  if (path === "/api/v1/me/word-sets/learned") return handleLearnedWords(request, ctx);
  // REVIEW-001: spaced review of missed multiple-choice questions and the combined due count.
  if (path === "/api/v1/me/review/summary") return handleReviewSummary(request, ctx);
  const missed = /^\/api\/v1\/me\/missed-items((?:\/[^/]+){0,1})$/.exec(path);
  if (missed) return handleMissedItems(request, ctx, missed[1].split("/").filter(Boolean));
  const saved = /^\/api\/v1\/me\/saved-vocabulary(?:\/([^/]+))?$/.exec(path);
  if (saved) return handleSavedVocabulary(request, ctx, saved[1]);
  const notes = /^\/api\/v1\/me\/word-notes((?:\/[^/]+){0,2})$/.exec(path);
  if (notes) return handleWordNotes(request, ctx, () => overrides.dictionary ?? defaultDictionaryDeps(ctx), notes[1].split("/").filter(Boolean));
  if (path === "/api/v1/me/pronunciation-feedback") return handlePronunciation(request, ctx, overrides.pronunciation ?? defaultPronunciationDeps(ctx));
  return null;
}
