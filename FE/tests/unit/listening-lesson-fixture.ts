import { collectLessonDocuments } from "@/server/content/lesson-documents";
import type { ListeningLesson } from "@/features/listening/catalog";
export function listeningLessonFixture(id: string): ListeningLesson {
  const document = collectLessonDocuments().find(item => item.key === `listening:${id}` && item.format === "recorded");
  if (!document) throw new Error(`Missing listening fixture: ${id}`);
  const body = document.body as { lesson: ListeningLesson; gaps: NonNullable<ListeningLesson["gapExercises"]>; dictation: NonNullable<ListeningLesson["dictationSentences"]> };
  return { ...body.lesson, gapExercises: body.gaps, dictationSentences: body.dictation };
}
