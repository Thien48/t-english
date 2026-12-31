import { readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { expect, it } from "vitest";

// REVIEW-001 ($horizontal-rollout): every renderer that shows multiple-choice feedback is either wired to the missed-question
// review or listed here with the reason it is not yet. A new multiple-choice renderer fails this test until it is classified.
const root = resolve(__dirname, "../..");
const wired = [
  "src/features/reading/components/reading-practice.tsx",
  "src/features/listening/components/listening-practice.tsx",
  "src/features/listening/components/toeic-listening-session.tsx",
  "src/features/japanese/comprehension-ui.tsx", // Minna and Riki reading only: it passes `reviewKey`; Japanese listening and Riki exercises do not
];
// Reading practice also renders the TOEIC and IELTS reading lessons, and the TOEIC session every TOEIC, graphic, starter and everyday set:
// the resolver in features/review/item-catalog.ts knows them all, so they report through the same hook.
const MIXED_ITEMS = "exam sets mix item types (blanks, matching, typed answers, photos) that do not fit a standalone multiple-choice card; needs a card per item type";
const GENERATED = "its questions are built per round from word lists or banks, so there is no fixed catalog question to return to";
const NEEDS_AUDIO = "its items play synthesized speech or audio and need a review card with a player";
const deferred: Record<string, string> = {
  "src/features/ai-engineering/deep-quiz.tsx": "AI handbook practice has session-local scoring and review; its scenario bank is separate from persisted language-learning missed-item catalogs",
  "src/features/review/missed-review.tsx": "this is the review session itself; it rates through the review endpoint",
  "src/features/reading/components/exam-reading-session.tsx": MIXED_ITEMS,
  "src/features/listening/components/exam-listening-session.tsx": MIXED_ITEMS,
  "src/features/listening/components/ielts-listening-session.tsx": MIXED_ITEMS,
  "src/features/ipa/components/ipa-quiz.tsx": GENERATED,
  "src/features/ipa/components/prosody-drills.tsx": NEEDS_AUDIO,
  "src/features/japanese/japanese-grammar-quiz.tsx": GENERATED,
  "src/features/japanese/japanese-practice.tsx": GENERATED,
  "src/features/japanese/kana-quiz-panel.tsx": "kana items are generated at random, so there is no catalog question to return to",
  "src/features/tests/tests-practice.tsx": GENERATED,
  "src/features/vocabulary/components/word-quiz.tsx": "word quizzes are generated from the notebook; saved-word review (VOCAB-008) already covers them",
  "src/features/word-sets/word-set-practice.tsx": "word-set questions are generated; word review already covers the words",
};

const users = (readdirSync(resolve(root, "src"), { recursive: true }) as string[])
  .filter(file => /\.tsx$/.test(file) && file !== "components/option-feedback.tsx")
  .map(file => relative(root, resolve(root, "src", file)).split("\\").join("/"))
  .filter(file => readFileSync(resolve(root, file), "utf8").includes("OptionFeedbackText"))
  .sort();

it("classifies every multiple-choice renderer as wired or deferred with a reason", () => {
  expect(users).toEqual([...wired, ...Object.keys(deferred)].sort());
  for (const reason of Object.values(deferred)) expect(reason.length).toBeGreaterThan(20);
});

it("every wired renderer reports misses through the shared hook", () => {
  for (const file of wired) expect(readFileSync(resolve(root, file), "utf8"), file).toMatch(/useReport(Answered)?Misses\(/);
});

it("no deferred renderer reports on its own", () => {
  for (const file of Object.keys(deferred)) expect(readFileSync(resolve(root, file), "utf8"), file).not.toMatch(/reportMissedItem|useReportMisses/);
});
