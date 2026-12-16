import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { readingLessons } from "@/features/reading/catalog";
import { toeicReadingLessons } from "@/features/reading/toeic-lessons";
import { ieltsReadingLessons } from "@/features/reading/ielts-lessons";
import { listeningLessons } from "@/features/listening/catalog";
import { toeicListeningSets } from "@/features/listening/toeic-listening";
import { starterListeningSets } from "@/features/listening/exam-starter-sets";
import { graphicToeicSets } from "@/features/listening/toeic-graphic-sets";
import { ieltsListeningSets } from "@/features/listening/ielts-listening-sets";
import { everydayListeningSets } from "@/features/listening/everyday-sets";
import { examReadingSets } from "@/features/reading/exam-reading-sets";
import { speakingTasks } from "@/features/speaking/exam-speaking-tasks";
import { speakingTopics } from "@/features/speaking/catalog";
import { writingLessons } from "@/features/writing/lessons";
import { examWritingTasks } from "@/features/writing/exam-writing-tasks";

// PROGRESS-005: the server accepts streak credit only for these static lesson keys. The Next server reads a generated copy;
// this test keeps the copies equal to the catalogs. Regenerate with UPDATE_LESSON_KEYS=1 npm test -- lesson-activity-keys.
const expected = [
  ...[...readingLessons, ...toeicReadingLessons, ...ieltsReadingLessons, ...examReadingSets].map(lesson => `reading:${lesson.id}`),
  ...[...listeningLessons, ...toeicListeningSets, ...starterListeningSets, ...graphicToeicSets, ...ieltsListeningSets, ...everydayListeningSets].map(lesson => `listening:${lesson.id}`),
  ...[...speakingTopics, ...speakingTasks].map(topic => `speaking:${topic.id}`),
  ...[...writingLessons, ...examWritingTasks].map(lesson => `writing:${lesson.id}`),
];
const copies = [resolve(__dirname, "../../src/server/progress/lesson-activity-keys.json")];

it("lesson keys are unique, well formed and match the server allowlists", () => {
  const sorted = [...new Set(expected)].sort();
  expect(sorted).toHaveLength(expected.length);
  for (const key of sorted) expect(key).toMatch(/^(reading|listening|speaking|writing):[a-z0-9-]{1,80}$/);
  const contents = `${JSON.stringify(sorted, null, 2)}\n`;
  if (process.env.UPDATE_LESSON_KEYS === "1") for (const path of copies) writeFileSync(path, contents);
  for (const path of copies) expect(readFileSync(path, "utf8").replace(/\r\n/g, "\n"), path).toBe(contents);
});
