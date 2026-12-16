// CONTENT-004: turns the static four-skill catalogs into versionable lesson documents for the lessons table (V20).
// Pure data code, no database access and no secrets, so the offline import command and unit tests can load it.
// Keys must stay equal to the PROGRESS-005 allowlist (src/server/progress/lesson-activity-keys.json).
import { readingLessons } from "@/features/reading/catalog";
import { toeicReadingLessons } from "@/features/reading/toeic-lessons";
import { ieltsReadingLessons } from "@/features/reading/ielts-lessons";
import { listeningLessons } from "@/features/listening/catalog";
import { toeicListeningSets } from "@/features/listening/toeic-listening";
import { isExamSet, starterListeningSets } from "@/features/listening/exam-starter-sets";
import { graphicToeicSets } from "@/features/listening/toeic-graphic-sets";
import { ieltsListeningSets } from "@/features/listening/ielts-listening-sets";
import { everydayListeningSets } from "@/features/listening/everyday-sets";
import { examReadingFormat, examReadingSets, questionCount } from "@/features/reading/exam-reading-sets";
import { gapFillExercises } from "@/features/listening/gap-fill";
import { dictationSentences } from "@/features/listening/dictation";
import { extraListeningQuestions } from "@/features/listening/extra-questions";
import { speakingTopics } from "@/features/speaking/catalog";
import { speakingTasks } from "@/features/speaking/exam-speaking-tasks";
import { stepCount } from "@/features/speaking/exam-speaking";
import { writingLessons } from "@/features/writing/lessons";
import { examWritingTasks } from "@/features/writing/exam-writing-tasks";
import { authoredWord, splitSentences } from "@/features/reading/word-entries";
import { sentenceTranslations } from "@/features/reading/sentence-translations";
import { exampleTranslations } from "@/features/reading/example-translations";
import { contentHash } from "./canonical";

export type LessonSection = "reading" | "listening" | "speaking" | "writing";
export type ResumeSchema = { schemaVersion: 1; stepKeys: string[]; itemCount?: number };

/** One lesson as stored in `lessons`: `body` keeps the catalog shape with EN/VI/ES text inline. */
export type LessonDocument = {
  key: string;
  section: LessonSection;
  cefr: string;
  format: string;
  bodySchemaVersion: 1;
  body: Record<string, unknown>;
  resumeSchema: ResumeSchema;
  /** SHA-256 of the canonical JSON of everything above except the key; stored as body_sha256. */
  sha256: string;
};

type Draft = Omit<LessonDocument, "sha256">;

/** The hash covers every stored document field, so any content change produces a new version. */
export function documentHash(document: Pick<LessonDocument, "section" | "cefr" | "format" | "bodySchemaVersion" | "body" | "resumeSchema">) {
  const { section, cefr, format, bodySchemaVersion, body, resumeSchema } = document;
  return contentHash({ section, cefr, format, bodySchemaVersion, body, resumeSchema });
}

// The lessons.cefr column (V20) allows A0–C2 only; the editorial "A2+" tag stays in the body and is stored as A2.
const storedCefr = (level: string) => level === "A2+" ? "A2" : level;
const finish = (draft: Draft): LessonDocument => ({ ...draft, sha256: documentHash(draft) });

// Resume positions are not written for these lessons yet (CONTENT-007 decides); the schema keeps that option open and
// is accepted by the existing progress services ({schemaVersion, stepKeys, itemCount}).
export function collectLessonDocuments(): LessonDocument[] {
  const documents: Draft[] = [];
  for (const lesson of [...readingLessons, ...toeicReadingLessons, ...ieltsReadingLessons]) {
    const authoredWords = Object.fromEntries(lesson.vocabulary.flatMap(item => {
      const entry = authoredWord(item.word, lesson);
      return entry ? [[item.word.toLowerCase(), entry]] : [];
    }));
    const examples = new Set(lesson.paragraphs.flatMap(splitSentences));
    const lessonExampleTranslations = Object.fromEntries(Object.entries(exampleTranslations).filter(([example]) => examples.has(example)));
    documents.push({
      key: `reading:${lesson.id}`, section: "reading", cefr: lesson.level, format: lesson.format ?? "story", bodySchemaVersion: 1,
      body: { lesson, authoredWords, sentenceTranslations: sentenceTranslations[lesson.id] ?? {}, exampleTranslations: lessonExampleTranslations }, resumeSchema: { schemaVersion: 1, stepKeys: ["read", "questions"], itemCount: lesson.questions.length },
    });
  }
  // READING-004: A1–A2+ exam-style reading sets (Part 5, Part 6, Part 7, notices, True / False / Not Given).
  for (const set of examReadingSets) {
    documents.push({
      key: `reading:${set.id}`, section: "reading", cefr: storedCefr(set.level), format: examReadingFormat(set), bodySchemaVersion: 1,
      body: { set }, resumeSchema: { schemaVersion: 1, stepKeys: set.kind === "part5" ? ["questions"] : ["read", "questions"], itemCount: questionCount(set) },
    });
  }
  for (const lesson of listeningLessons) {
    const gaps = gapFillExercises[lesson.id] ?? [], dictation = dictationSentences[lesson.id] ?? [];
    const extraQuestions = extraListeningQuestions[lesson.id] ?? [];
    documents.push({
      key: `listening:${lesson.id}`, section: "listening", cefr: lesson.level, format: "recorded", bodySchemaVersion: 1,
      body: { lesson, gaps, dictation, extraQuestions },
      resumeSchema: { schemaVersion: 1, stepKeys: ["listen", "questions", "practice"], itemCount: lesson.questions.length + extraQuestions.length },
    });
  }
  for (const set of toeicListeningSets) {
    const items = set.part === 2 ? set.items.length : set.questions.length;
    documents.push({
      key: `listening:${set.id}`, section: "listening", cefr: set.level, format: `toeic-part${set.part}`, bodySchemaVersion: 1,
      body: { set }, resumeSchema: { schemaVersion: 1, stepKeys: ["listen", "questions"], itemCount: items },
    });
  }
  // LISTENING-009: A1–A2+ exam-style sets. Parts 2–4 keep the TOEIC-style format names; the other kinds get their own.
  for (const set of starterListeningSets) {
    if (!isExamSet(set)) {
      documents.push({
        key: `listening:${set.id}`, section: "listening", cefr: storedCefr(set.level), format: `toeic-part${set.part}`, bodySchemaVersion: 1,
        body: { set }, resumeSchema: { schemaVersion: 1, stepKeys: ["listen", "questions"], itemCount: set.part === 2 ? set.items.length : set.questions.length },
      });
      continue;
    }
    documents.push({
      key: `listening:${set.id}`, section: "listening", cefr: storedCefr(set.level), format: set.kind === "photo" ? "toeic-part1" : set.kind === "dictation" ? "listening-dictation" : "ielts-section1-form", bodySchemaVersion: 1,
      body: { set }, resumeSchema: { schemaVersion: 1, stepKeys: ["listen", "questions"], itemCount: set.kind === "form" ? set.fields.length : set.items.length },
    });
  }
  // LISTENING-010: B1–B2 TOEIC Part 3/4 sets with a graphic, and IELTS Sections 2–4 style sets.
  for (const set of graphicToeicSets) {
    documents.push({
      key: `listening:${set.id}`, section: "listening", cefr: set.level, format: `toeic-part${set.part}`, bodySchemaVersion: 1,
      body: { set }, resumeSchema: { schemaVersion: 1, stepKeys: ["listen", "questions"], itemCount: set.questions.length },
    });
  }
  // CONTENT-017: everyday conversations and talks; same body shape as Parts 3–4, but their own format name.
  for (const set of everydayListeningSets) {
    documents.push({
      key: `listening:${set.id}`, section: "listening", cefr: set.level, format: "listening-everyday", bodySchemaVersion: 1,
      body: { set }, resumeSchema: { schemaVersion: 1, stepKeys: ["listen", "questions"], itemCount: set.questions.length },
    });
  }
  for (const set of ieltsListeningSets) {
    documents.push({
      key: `listening:${set.id}`, section: "listening", cefr: set.level, bodySchemaVersion: 1,
      format: set.kind === "match" ? "ielts-listening-match" : set.kind === "multi" ? "ielts-listening-multi" : "ielts-listening-notes",
      body: { set }, resumeSchema: { schemaVersion: 1, stepKeys: ["listen", "questions"], itemCount: set.kind === "completion" ? set.fields.length : set.items.length },
    });
  }
  for (const topic of speakingTopics) {
    documents.push({
      key: `speaking:${topic.id}`, section: "speaking", cefr: topic.level, format: "topic", bodySchemaVersion: 1,
      body: { topic }, resumeSchema: { schemaVersion: 1, stepKeys: ["prepare", "record"] },
    });
  }
  // SPEAKING-003: exam-format speaking tasks (TOEIC Speaking questions 1–11, IELTS Speaking Parts 1–3).
  for (const task of speakingTasks) {
    documents.push({
      key: `speaking:${task.id}`, section: "speaking", cefr: task.level, format: "exam-speaking", bodySchemaVersion: 1,
      body: { task }, resumeSchema: { schemaVersion: 1, stepKeys: ["prepare", "record"], itemCount: stepCount(task) },
    });
  }
  for (const lesson of writingLessons) {
    documents.push({
      key: `writing:${lesson.id}`, section: "writing", cefr: lesson.level, format: "practice", bodySchemaVersion: 1,
      body: { lesson }, resumeSchema: { schemaVersion: 1, stepKeys: ["tasks"], itemCount: lesson.tasks.length },
    });
  }
  // WRITING-003: exam-format writing tasks. Drafts never reach the server; only the task content is stored.
  for (const task of examWritingTasks) {
    documents.push({
      key: `writing:${task.id}`, section: "writing", cefr: task.level, format: "exam-writing", bodySchemaVersion: 1,
      body: { task }, resumeSchema: { schemaVersion: 1, stepKeys: task.kind === "picture" ? ["pictures"] : ["plan", "write", "check"], itemCount: task.kind === "picture" ? task.items.length : 1 },
    });
  }
  // Catalog arrays are frozen in some modules; a JSON round trip gives plain, detached data with no undefined fields.
  return documents.map(document => finish(JSON.parse(JSON.stringify(document)) as Draft));
}
