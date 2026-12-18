import { readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { expect, it } from "vitest";

// REVIEW-001 ($horizontal-rollout): every renderer that shows multiple-choice feedback is either wired to the missed-question
// review or listed here with the reason it is not yet. A new multiple-choice renderer fails this test until it is classified.
const root = resolve(__dirname, "../..");
const wired = [
  "src/features/reading/components/reading-practice.tsx",
  "src/features/listening/components/listening-practice.tsx",
];
const NEEDS_KEYS = "its questions have no stable catalog key yet (generated or shuffled items); needs a key scheme and an allowlist entry";
const deferred: Record<string, string> = {
  "src/features/review/missed-review.tsx": "this is the review session itself; it rates through the review endpoint",
  "src/features/reading/components/exam-reading-session.tsx": "exam sets keep their own key space (reading exam set ids); add kind `reading-exam` to the key helper",
  "src/features/listening/components/exam-listening-session.tsx": "exam sets keep their own key space; add kind `listening-exam` to the key helper",
  "src/features/listening/components/ielts-listening-session.tsx": "IELTS sets keep their own key space; add kind `listening-ielts`",
  "src/features/listening/components/toeic-listening-session.tsx": "TOEIC sets keep their own key space; add kind `listening-toeic`",
  "src/features/ipa/components/ipa-quiz.tsx": NEEDS_KEYS,
  "src/features/ipa/components/prosody-drills.tsx": NEEDS_KEYS,
  "src/features/japanese/comprehension-ui.tsx": "Japanese comprehension items are keyed by course lesson; add kind `japanese-comprehension`",
  "src/features/japanese/japanese-grammar-quiz.tsx": NEEDS_KEYS,
  "src/features/japanese/japanese-practice.tsx": NEEDS_KEYS,
  "src/features/japanese/kana-quiz-panel.tsx": "kana items are generated at random, so there is no catalog question to return to",
  "src/features/tests/tests-practice.tsx": "checkpoint tests are generated from banks; needs a key per bank item",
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
  for (const file of wired) expect(readFileSync(resolve(root, file), "utf8"), file).toMatch(/useReportMisses\(/);
});

it("no deferred renderer reports on its own", () => {
  for (const file of Object.keys(deferred)) expect(readFileSync(resolve(root, file), "utf8"), file).not.toMatch(/reportMissedItem|useReportMisses/);
});
