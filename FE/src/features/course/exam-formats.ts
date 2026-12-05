/**
 * Public exam structure the validator checks against. Values come from official format pages listed in
 * harness/english-path-plan.md section 9 and estudyme-research/sources.json (src-23..31). Re-check them on the
 * current ETS/IELTS pages when a feature depends on a value; `null` means "not verified yet", never "none".
 */

/** TOEIC Listening & Reading: question count per part (ETS examinee handbook; Part 7 = 29 single + 25 multiple). */
export const toeicListeningReadingParts = {
  1: { section: "listening", name: "Photographs", questions: 6 },
  2: { section: "listening", name: "Question–Response", questions: 25 },
  3: { section: "listening", name: "Conversations", questions: 39 },
  4: { section: "listening", name: "Talks", questions: 30 },
  5: { section: "reading", name: "Incomplete Sentences", questions: 30 },
  6: { section: "reading", name: "Text Completion", questions: 16 },
  7: { section: "reading", name: "Reading Comprehension", questions: 54 },
} as const;

export const toeicSectionMinutes = { listening: 45, reading: 75 } as const;

type Timed = { prepSeconds: number; responseSeconds: number };
/**
 * TOEIC Speaking questions 1–11 (ETS "About the TOEIC Speaking and Writing tests" and the S&W examinee handbook).
 * Questions 5–10 give 3 seconds to prepare each answer; 8–10 also give 45 seconds to read the information first (CONTENT-013).
 */
export const toeicSpeakingQuestions: Record<number, Timed & { task: string }> = {
  1: { task: "read-aloud", prepSeconds: 45, responseSeconds: 45 },
  2: { task: "read-aloud", prepSeconds: 45, responseSeconds: 45 },
  3: { task: "describe-picture", prepSeconds: 45, responseSeconds: 30 },
  4: { task: "describe-picture", prepSeconds: 45, responseSeconds: 30 },
  5: { task: "respond-questions", prepSeconds: 3, responseSeconds: 15 },
  6: { task: "respond-questions", prepSeconds: 3, responseSeconds: 15 },
  7: { task: "respond-questions", prepSeconds: 3, responseSeconds: 30 },
  8: { task: "respond-using-information", prepSeconds: 3, responseSeconds: 15 },
  9: { task: "respond-using-information", prepSeconds: 3, responseSeconds: 15 },
  10: { task: "respond-using-information", prepSeconds: 3, responseSeconds: 30 },
  11: { task: "express-opinion", prepSeconds: 45, responseSeconds: 60 },
};

/** TOEIC Writing questions 1–8. Only the opinion essay has a published length guide ("typically at least 300 words"). */
export const toeicWritingQuestions: Record<number, { task: string; minWords: number | null }> = {
  1: { task: "picture-sentence", minWords: null },
  2: { task: "picture-sentence", minWords: null },
  3: { task: "picture-sentence", minWords: null },
  4: { task: "picture-sentence", minWords: null },
  5: { task: "picture-sentence", minWords: null },
  6: { task: "respond-request", minWords: null },
  7: { task: "respond-request", minWords: null },
  8: { task: "opinion-essay", minWords: 300 },
};

/** IELTS (ielts.org format pages): listening 4 sections / 40 questions; reading 3 sections / 40 questions in 60 minutes. */
export const ieltsListeningSections = [1, 2, 3, 4] as const;
export const ieltsReadingMinutes = 60;
/** Minimum words for both variants; Task 1 is a chart/process (Academic) or a letter (General Training). */
export const ieltsWritingMinWords = { 1: 150, 2: 250 } as const;
/** Speaking Part 2: one minute to prepare, then up to two minutes. Parts 1 and 3 have no per-answer timer. */
export const ieltsSpeakingPart2 = { prepSeconds: 60, maxResponseSeconds: 120 } as const;
