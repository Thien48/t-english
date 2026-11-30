import { collectLessonDocuments } from "@/server/content/lesson-documents";
const documents = collectLessonDocuments();
export const lessonContentFixture = Object.fromEntries((["reading", "listening", "speaking", "writing"] as const).map(section => [
  section,
  documents.filter(document => document.section === section).map(document => ({
    key: document.key, section: document.section, format: document.format, body: document.body,
  })),
]));
