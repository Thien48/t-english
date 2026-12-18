import type { LearningContentLocale } from "@/i18n/messages";
import { parseMissedItemKey, type MissedItemKind } from "@/lib/review-item-key";
import type { LocalizedNote } from "@/lib/option-notes";
import type { ToeicListeningSet } from "@/features/listening/toeic-listening";

/** A missed multiple-choice question, resolved from the static catalogs in the shape the review screen renders. */
export type ResolvedItem = {
  key: string; kind: MissedItemKind; lessonId: string; lessonTitle: string; questionId: string;
  prompt: string; options: readonly string[]; correctIndex: number;
  explanation: Partial<Record<LearningContentLocale, string>> | string; optionNotes?: readonly (LocalizedNote | string | null)[];
  /** `ja`: Japanese comprehension. Prompt, options and text carry {漢字|よみ} furigana markup; explanation and notes are Vietnamese strings. */
  language: "en" | "ja"; explanationBy?: "ai"; optionNotesBy?: "ai";
  /** Text the learner can reread (reading passage or listening script); shown with the feedback. */
  evidence?: string;
  /** The passage, script or graphic text the question refers to, for the "show text" disclosure. */
  context?: string;
};
type Question = { id: string; prompt: string; options: readonly string[]; correctIndex: number; explanation: Partial<Record<LearningContentLocale, string>> | string; optionNotes?: readonly (LocalizedNote | string | null)[]; evidence?: string; explanationBy?: "ai"; optionNotesBy?: "ai" };
type Lesson = { id: string; title: string; context?: string; language?: "ja"; questions: readonly Question[] };

/** The catalogs a key can point into. Loaded on demand so the heavy course data stays out of the main bundle (PERF-001). */
const loaders: Record<MissedItemKind, () => Promise<readonly Lesson[]>> = {
  reading: async () => {
    const [practice, toeic, ielts] = await Promise.all([import("@/features/reading/catalog"), import("@/features/reading/toeic-lessons"), import("@/features/reading/ielts-lessons")]);
    return [...practice.readingLessons, ...toeic.toeicReadingLessons, ...ielts.ieltsReadingLessons]
      .map(lesson => ({ id: lesson.id, title: lesson.title, context: [...(lesson.heading ?? []), ...lesson.paragraphs].join("\n\n"), questions: lesson.questions }));
  },
  listening: async () => {
    const [practice, toeic, starter, graphic, everyday, phase2] = await Promise.all([import("@/features/listening/catalog"), import("@/features/listening/toeic-listening"),
      import("@/features/listening/exam-starter-sets"), import("@/features/listening/toeic-graphic-sets"), import("@/features/listening/everyday-sets"), import("@/features/listening/phase2-listening")]);
    const lessons: Lesson[] = practice.listeningLessons.map(lesson => ({ id: lesson.id, title: lesson.title, context: lesson.script, questions: lesson.questions }));
    // Every set the TOEIC session renders. Exam sets (dictation, forms, photos) and IELTS sets have other item types and are not listed.
    const sets = [...toeic.toeicListeningSets, ...starter.starterListeningSets.filter(set => !starter.isExamSet(set)), ...graphic.graphicToeicSets, ...everyday.everydayListeningSets] as readonly ToeicListeningSet[];
    for (const set of sets) {
      if (set.part === 2) lessons.push({ id: set.id, title: set.title, questions: set.items.map(item => ({ id: item.id, prompt: item.prompt, options: item.responses, correctIndex: item.correctIndex, explanation: item.explanation, optionNotes: item.optionNotes })) });
      else lessons.push({ id: set.id, title: set.title, questions: set.questions,
        context: [...set.lines.map(line => line.text), ...("graphic" in set && set.graphic ? [phase2.graphicText(set.graphic)] : [])].join("\n") });
    }
    return lessons;
  },
  // Only comprehension with a fixed question order. Listening needs audio; grammar, vocabulary and kana drills are generated per round.
  japanese: async () => {
    const [minna, riki] = await Promise.all([import("@/features/japanese/minna-reading"), import("@/features/japanese/riki-n5")]);
    const lessons: Lesson[] = minna.readingPassages.map(passage => ({ id: `minna-reading-${passage.lesson}`, title: passage.title, context: passage.text, language: "ja" as const,
      questions: passage.questions.map((question, index) => {
        const shown = minna.arrangeOptions(question, passage.lesson, index); // the same rotation the lesson screen uses
        return { id: `q${index + 1}`, prompt: question.question, options: shown.options, correctIndex: shown.answer, explanation: question.explanation, optionNotes: shown.optionNotes,
          explanationBy: question.explanationBy, optionNotesBy: question.optionNotesBy };
      }) }));
    for (const passage of riki.rikiPassages) {
      const choices = riki.choiceQuestions(passage.questions);
      if (choices.length) lessons.push({ id: `riki-reading-${passage.lesson}`, title: passage.title, context: passage.text, language: "ja", questions: choices.map((choice, index) => ({
        id: `q${index + 1}`, prompt: choice.question, options: choice.options, correctIndex: choice.answer, explanation: choice.explanation, optionNotes: choice.optionNotes,
        explanationBy: choice.explanationBy, optionNotesBy: choice.optionNotesBy })) });
    }
    return lessons;
  },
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
    correctIndex: question.correctIndex, explanation: question.explanation, optionNotes: question.optionNotes, evidence: question.evidence, context: lesson.context,
    language: lesson.language ?? "en", explanationBy: question.explanationBy, optionNotesBy: question.optionNotesBy };
}
