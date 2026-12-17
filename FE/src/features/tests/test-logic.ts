import { notesFor, type LocalizedNote, type NoteTable } from "../../lib/option-notes";
import type { LearningContentLocale } from "@/i18n/messages";
import { matchesExamAnswer, withinWordLimit, type WordLimit } from "@/features/listening/exam-listening-logic";
import { sameAnswer } from "@/features/grammar/check";
import type { Segment } from "@/features/listening/use-script-speech";

// TEST-001: unit checkpoints, timed section practice and a Phase 1 mock. This module holds no content, so the page can
// import it; the question banks live in test-banks.ts and are loaded when a test starts.
// Results are counts and a readiness label only: no predicted TOEIC score or IELTS band and no exam conversion.
export type Localized = Record<LearningContentLocale, string>;

export type Skill = "grammar" | "vocabulary" | "listening" | "reading";
export type Mode = "practice" | "exam";
export type MockFormat = "toeic" | "ielts";
export type SectionId = "listening" | "reading";

/** Parts reported separately in a result; checkpoints use "grammar" and "vocabulary". */
export type PartId = "grammar" | "vocabulary" | "toeic-l1" | "toeic-l2" | "toeic-l3" | "toeic-l4" | "toeic-r5" | "toeic-r6" | "toeic-r7" | "ielts-l1" | "ielts-r"
  | "ielts-s1" | "ielts-s2" | "ielts-s3" | "ielts-s4" | "ielts-p1" | "ielts-p2" | "ielts-p3";

/** Where a learner can review: a grammar point, the words of a unit, or a skill page. */
export type Review = { section: "grammar" | "unit-words" | "listening" | "reading"; param?: string; unit?: number };

export type TestQuestion = {
  id: string; skill: Skill; part: PartId;
  /** Item type used to group the error log, for example "TOEIC Part 5" or a grammar point title. */
  type: Localized;
  /** Tested grammar point, for the error log's second grouping; empty when none applies. */
  point: Localized | null;
  /** The question in English: shown during the test unless `ask` gives it in the learner's language, and used in reviews. */
  prompt: string;
  /** The question in the learner's language, for items whose stem is not English content (vocabulary meaning). */
  ask?: Localized;
  /** What to do, in the learner's language, for item types that the stem alone does not explain (error finding). */
  instruction?: Localized;
  /** Passage paragraphs shown with the question. */
  context?: string[];
  /** Read aloud by the browser's voice; the text is only shown after the test (and on request when audio fails). */
  audio?: Segment[];
  /** Questions that share one recording (a full-test part) share this key, so moving between them keeps it playing. */
  audioKey?: string;
  /** A Part 1 picture (features/listening/components/photo-scenes). */
  scene?: string;
  kind: "choice" | "gap";
  options?: string[]; answer?: number;
  /** Options in the learner's language, index for index with `options` (vocabulary meanings); `options` stays English. */
  optionText?: Localized[];
  accepted?: string[]; limit?: WordLimit;
  explanation?: Localized;
  /** Why each wrong option is wrong, aligned with `options`, `null` at the key ($option-feedback). */
  optionNotes?: (LocalizedNote | null)[];
  /** Text that supports the answer, shown in the review. */
  evidence?: string;
  review: Review;
};

/** The text and language of a choice option for a learner whose content language is `content`. */
/** CONTENT-018: notes for the wrong options of a full test, stored by question id and option text. */
export function withTestNotes(questions: TestQuestion[], table: NoteTable): TestQuestion[] {
  return questions.map(question => {
    const optionNotes = question.kind === "choice" ? notesFor(table, question.id, question.options!, question.answer!) : undefined;
    return optionNotes ? { ...question, optionNotes } : question;
  });
}

export function optionLabel(question: TestQuestion, at: number, content: LearningContentLocale): { text: string; lang: string } {
  const local = question.optionText?.[at];
  return local ? { text: local[content], lang: content } : { text: question.options![at], lang: "en" };
}

/** The stem to show while testing: the localized question when there is one, otherwise the English prompt. */
export function stemText(question: TestQuestion, content: LearningContentLocale): { text: string; lang: string } {
  return question.ask ? { text: question.ask[content], lang: content } : { text: question.prompt, lang: "en" };
}

/**
 * An error-finding item is fair in a test only when the marked part is itself wrong. When the marked part appears unchanged
 * in the corrected sentence ("He teacher" → "He is a teacher"), the mistake is a missing word that no option shows.
 */
export function marksWrongPart(parts: readonly string[], wrong: number, corrected: string): boolean {
  const part = parts[wrong]?.trim().replace(/[.!?,]+$/, "");
  if (!part) return false;
  const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return !new RegExp(`(^|[^A-Za-z'])${escaped}([^A-Za-z']|$)`).test(corrected);
}

export type Answer = number | string | undefined;
export type Answers = Record<string, Answer>;

export function isAnswered(answer: Answer) { return answer !== undefined && String(answer).trim() !== ""; }

export function isCorrect(question: TestQuestion, answer: Answer): boolean {
  if (!isAnswered(answer)) return false;
  if (question.kind === "choice") return answer === question.answer;
  const text = String(answer), accepted = question.accepted ?? [];
  if (question.limit) return withinWordLimit(text, question.limit) && matchesExamAnswer(text, accepted);
  return accepted.some(item => sameAnswer(item, text)) || matchesExamAnswer(text, accepted);
}

export type PartScore = { part: PartId; correct: number; total: number };
export type Score = { correct: number; total: number; answered: number; byPart: PartScore[] };

export function scoreTest(questions: readonly TestQuestion[], answers: Answers): Score {
  const byPart: PartScore[] = [];
  let correct = 0, answered = 0;
  for (const question of questions) {
    let entry = byPart.find(item => item.part === question.part);
    if (!entry) { entry = { part: question.part, correct: 0, total: 0 }; byPart.push(entry); }
    entry.total++;
    if (isAnswered(answers[question.id])) answered++;
    if (isCorrect(question, answers[question.id])) { entry.correct++; correct++; }
  }
  return { correct, total: questions.length, answered, byPart };
}

/** Editorial thresholds for the readiness label of the short mock, as a share of correct answers. They are study guidance only. */
export const READINESS = { approachingFrom: 0.5, readyFrom: 0.75 } as const;
export type Readiness = "not-yet" | "approaching" | "ready";
export function readiness(correct: number, total: number): Readiness {
  const share = total ? correct / total : 0;
  return share >= READINESS.readyFrom ? "ready" : share >= READINESS.approachingFrom ? "approaching" : "not-yet";
}

/** A checkpoint suggests continuing at this share of correct answers; below it, it names the units to review. */
export const CHECKPOINT = { continueFrom: 0.8, questions: 20, grammar: 12, vocabulary: 8, maxReviewUnits: 3 } as const;
export const checkpointUnits = [4, 8, 12, 16, 20, 24] as const;
export const checkpointRange = (unit: number): [first: number, last: number] => [unit - 3, unit];

export type Suggestion = { kind: "continue" } | { kind: "review"; units: { unit: number; wrong: number }[] };
export function suggestFor(questions: readonly TestQuestion[], answers: Answers): Suggestion {
  const score = scoreTest(questions, answers);
  const wrongByUnit = new Map<number, number>();
  for (const question of questions) if (question.review.unit !== undefined && !isCorrect(question, answers[question.id])) wrongByUnit.set(question.review.unit, (wrongByUnit.get(question.review.unit) ?? 0) + 1);
  const units = [...wrongByUnit].map(([unit, wrong]) => ({ unit, wrong })).sort((a, b) => b.wrong - a.wrong || a.unit - b.unit).slice(0, CHECKPOINT.maxReviewUnits);
  return score.total && score.correct / score.total >= CHECKPOINT.continueFrom || !units.length ? { kind: "continue" } : { kind: "review", units };
}

/** Short Phase 1 forms. The minutes are editorial (the official tests are 45 + 75 minutes for TOEIC and 30 + 60 for IELTS). */
export const mockSections: Record<MockFormat, { id: SectionId; minutes: number }[]> = {
  toeic: [{ id: "listening", minutes: 12 }, { id: "reading", minutes: 15 }],
  ielts: [{ id: "listening", minutes: 12 }, { id: "reading", minutes: 15 }],
};

/** Text warnings as the clock runs down: when half the time, a quarter and the last minute are reached. */
export type TimerWarning = "half" | "quarter" | "minute";
export function timerWarning(remaining: number, total: number): TimerWarning | null {
  if (total <= 0 || remaining <= 0) return null;
  if (remaining <= 60) return "minute";
  if (remaining <= total / 4) return "quarter";
  if (remaining <= total / 2) return "half";
  return null;
}

/** One second of the clock: a paused clock (practice mode only) does not move. */
export function tick(remaining: number, paused: boolean): number { return paused ? remaining : Math.max(0, remaining - 1); }
export const canPause = (mode: Mode) => mode === "practice";
/** Only the exam mode submits without asking, and it also submits when the time is up; practice mode asks first and never auto-submits. */
export const submitsWithoutConfirmation = (mode: Mode) => mode === "exam";
export const autoSubmitsAtZero = (mode: Mode) => mode === "exam";

export type LogEntry = { question: TestQuestion; yourAnswer: Answer; addedAt: number };
export type LogGroup = { key: string; label: Localized; entries: LogEntry[] };
const noPoint: Localized = { en: "No specific grammar point", vi: "Không thuộc điểm ngữ pháp cụ thể", es: "Sin punto gramatical concreto" };

/** Groups the session error log by item type or by grammar point; groups with more entries come first. */
export function groupLog(entries: readonly LogEntry[], by: "type" | "point"): LogGroup[] {
  const groups = new Map<string, LogGroup>();
  for (const entry of entries) {
    const label = by === "type" ? entry.question.type : entry.question.point ?? noPoint;
    const key = label.en;
    const group = groups.get(key) ?? { key, label, entries: [] };
    group.entries.push(entry); groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b.entries.length - a.entries.length || a.key.localeCompare(b.key));
}

/** Adds the wrong answers of a test to the log without duplicating a question already logged. */
export function addWrong(log: readonly LogEntry[], questions: readonly TestQuestion[], answers: Answers, now: number): LogEntry[] {
  const known = new Set(log.map(entry => entry.question.id));
  const added = questions.filter(question => !isCorrect(question, answers[question.id]) && !known.has(question.id)).map((question, index) => ({ question, yourAnswer: answers[question.id], addedAt: now + index }));
  return [...log, ...added];
}

export const clockText = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index--) { const swap = Math.floor(random() * (index + 1)); [copy[index], copy[swap]] = [copy[swap], copy[index]]; }
  return copy;
}
