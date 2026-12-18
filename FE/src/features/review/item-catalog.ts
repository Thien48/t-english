import type { LearningContentLocale } from "@/i18n/messages";
import { parseMissedItemKey, type MissedItemKind } from "@/lib/review-item-key";
import type { LocalizedNote } from "@/lib/option-notes";

/** A missed multiple-choice question, resolved from the static catalogs in the shape the review screen renders. */
export type ResolvedItem = {
  key: string; kind: MissedItemKind; lessonId: string; lessonTitle: string; questionId: string;
  prompt: string; options: readonly string[]; correctIndex: number;
  explanation: Partial<Record<LearningContentLocale, string>>; optionNotes?: readonly (LocalizedNote | null)[];
  /** Text the learner can reread (reading passage or listening script); shown with the feedback. */
  evidence?: string;
};
type Question = { id: string; prompt: string; options: readonly string[]; correctIndex: number; explanation: Partial<Record<LearningContentLocale, string>>; optionNotes?: readonly (LocalizedNote | null)[]; evidence?: string };
type Lesson = { id: string; title: string; questions: readonly Question[] };

/** The catalogs a key can point into. Loaded on demand so the heavy course data stays out of the main bundle (PERF-001). */
const loaders: Record<MissedItemKind, () => Promise<readonly Lesson[]>> = {
  reading: async () => (await import("@/features/reading/catalog")).readingLessons,
  listening: async () => (await import("@/features/listening/catalog")).listeningLessons,
};

/** Every key the catalogs can produce: the generated server allowlist is checked against this list. */
export async function allMissedItemKeys(): Promise<string[]> {
  const keys: string[] = [];
  for (const kind of Object.keys(loaders) as MissedItemKind[])
    for (const lesson of await loaders[kind]()) for (const question of lesson.questions) keys.push(`${kind}:${lesson.id}:${question.id}`);
  return keys;
}

/** The question a key names, or null when the catalog no longer has it (renamed or removed content): callers skip it. */
export async function resolveMissedItem(key: string): Promise<ResolvedItem | null> {
  const ref = parseMissedItemKey(key);
  if (!ref) return null;
  const lesson = (await loaders[ref.kind]()).find(candidate => candidate.id === ref.lessonId);
  const question = lesson?.questions.find(candidate => candidate.id === ref.questionId);
  if (!lesson || !question) return null;
  return { key, kind: ref.kind, lessonId: lesson.id, lessonTitle: lesson.title, questionId: question.id, prompt: question.prompt, options: question.options,
    correctIndex: question.correctIndex, explanation: question.explanation, optionNotes: question.optionNotes, evidence: question.evidence };
}
