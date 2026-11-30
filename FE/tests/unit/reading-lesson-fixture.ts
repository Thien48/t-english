import { collectLessonDocuments } from "@/server/content/lesson-documents";
import type { ReadingLesson } from "@/features/reading/catalog";
export function readingLessonFixture(id: string): ReadingLesson {
  const document = collectLessonDocuments().find(item => item.key === `reading:${id}`);
  if (!document) throw new Error(`Missing reading fixture: ${id}`);
  const body = document.body as { lesson: ReadingLesson; authoredWords: NonNullable<ReadingLesson["authoredWords"]>; sentenceTranslations: NonNullable<ReadingLesson["sentenceTranslations"]>; exampleTranslations: NonNullable<ReadingLesson["exampleTranslations"]> };
  return { ...body.lesson, authoredWords: body.authoredWords, sentenceTranslations: body.sentenceTranslations, exampleTranslations: body.exampleTranslations };
}
