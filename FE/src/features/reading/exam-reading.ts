import type { LearningContentLocale } from "@/i18n/messages";

// READING-004: A1–A2+ exam-style reading practice. All texts and items are original practice material in the style of
// public task formats (TOEIC Reading Parts 5–7, IELTS True/False/Not Given); they are not official test material.
export type Localized = Record<LearningContentLocale, string>;
export type StarterLevel = "A1" | "A2" | "A2+";

/** What a Part 5 / Part 6 blank tests. */
export type GrammarPoint = "word-form" | "tense" | "preposition" | "conjunction" | "pronoun" | "vocabulary";
export const grammarPoints: readonly GrammarPoint[] = ["word-form", "tense", "preposition", "conjunction", "pronoun", "vocabulary"];

export type Part5Item = { id: string; point: GrammarPoint; sentence: string; options: [string, string, string, string]; correctIndex: number; clue: string };
export type Part5Set = { id: string; kind: "part5"; level: StarterLevel; title: string; items: Part5Item[] };

/** A Part 6 text marks each blank as [1]…[4]; blanks are word or phrase choices (no sentence insertion). */
export type Part6Blank = { id: string; point: GrammarPoint; options: [string, string, string, string]; correctIndex: number; clue: string };
export type Part6Set = { id: string; kind: "part6"; level: StarterLevel; title: string; textType: TextType; heading?: string[]; paragraphs: string[]; blanks: Part6Blank[] };

export type TextType = "email" | "notice" | "advertisement" | "article" | "message";
/** `part7` has four options; `notice` is True/False; `tfng` is True/False/Not Given. */
export type PassageVariant = "part7" | "notice" | "tfng";
/** `evidence` is the exact passage text that proves the answer; `null` means Not Given (the passage is silent). */
export type PassageQuestion = { id: string; prompt: string; options: string[]; correctIndex: number; evidence: string | null; explanation: Localized };
export type PassageSet = { id: string; kind: "passage"; variant: PassageVariant; level: StarterLevel; title: string; textType: TextType; heading?: string[]; paragraphs: string[]; questions: PassageQuestion[] };

export type ExamReadingSet = Part5Set | Part6Set | PassageSet;

/** Lesson-document formats of the exam-style reading sets (at most 24 characters, [a-z0-9-]). No content lives here, so the browser can import it. */
export const examReadingFormats = ["exam-part5", "exam-part6", "exam-part7", "exam-notice", "exam-tfng"] as const;
export function examReadingFormat(set: ExamReadingSet): string {
  if (set.kind === "part5") return "exam-part5";
  if (set.kind === "part6") return "exam-part6";
  return set.variant === "part7" ? "exam-part7" : set.variant === "notice" ? "exam-notice" : "exam-tfng";
}
export const questionCount = (set: ExamReadingSet) => set.kind === "part5" ? set.items.length : set.kind === "part6" ? set.blanks.length : set.questions.length;

export const blankToken = /\[(\d)\]/g;
export const trueFalse = ["True", "False"] as const;
export const trueFalseNotGiven = ["True", "False", "Not Given"] as const;

/** Part 5 sentence with the blank shown as a line, or filled with an option once checked. */
export function fillPart5(sentence: string, filler: string | null): string {
  return filler === null ? sentence : sentence.replace("____", filler);
}
/** Part 6 text with every blank written as "(n) ____" or filled with the given answers (index = blank number − 1). */
export function renderBlanks(text: string, fills?: readonly (string | undefined)[]): string {
  return text.replace(blankToken, (_, digit: string) => {
    const filled = fills?.[Number(digit) - 1];
    return filled ? `(${digit}) ${filled}` : `(${digit}) ____`;
  });
}
/** The sentence of a Part 6 paragraph that contains blank n: evidence for that answer. */
export function blankSentence(paragraphs: readonly string[], n: number): string | undefined {
  for (const paragraph of paragraphs) for (const sentence of paragraph.split(/(?<=[.!?])\s+/)) if (sentence.includes(`[${n}]`)) return sentence;
  return undefined;
}
/** All text of a set's passage as one searchable string (paragraphs and heading lines). */
export const passageText = (set: { paragraphs: readonly string[]; heading?: readonly string[] }) => [...(set.heading ?? []), ...set.paragraphs].join("\n");

export type ExamReadingIssue = { id: string; message: string };
const hasLocales = (value: Localized) => (["en", "vi", "es"] as const).every(locale => value[locale]?.trim().length > 1);
const four = (options: readonly string[]) => options.length === 4 && new Set(options.map(option => option.toLowerCase())).size === 4;

export function validateExamReading(sets: readonly ExamReadingSet[]): ExamReadingIssue[] {
  const issues: ExamReadingIssue[] = [];
  const report = (id: string, message: string) => issues.push({ id, message });
  const seen = new Set<string>();
  for (const set of sets) {
    if (seen.has(set.id)) report(set.id, "duplicate set id"); seen.add(set.id);
    if (!["A1", "A2", "A2+"].includes(set.level)) report(set.id, `level ${set.level} outside A1–A2+`);
    if (!/^[a-z0-9-]{1,80}$/.test(set.id)) report(set.id, "id must be [a-z0-9-]");
    if (set.kind === "part5") {
      const ids = new Set<string>();
      for (const item of set.items) {
        const id = `${set.id}/${item.id}`;
        if (ids.has(item.id)) report(id, "duplicate item id"); ids.add(item.id);
        if ((item.sentence.match(/____/g) ?? []).length !== 1) report(id, "sentence needs exactly one blank (____)");
        if (!four(item.options)) report(id, "needs four different options");
        if (!(item.correctIndex >= 0 && item.correctIndex < 4)) report(id, "answer out of range");
        if (!grammarPoints.includes(item.point)) report(id, "unknown tested point");
        if (!item.clue.trim()) report(id, "clue missing");
      }
    } else if (set.kind === "part6") {
      const text = set.paragraphs.join("\n");
      const markers = [...text.matchAll(blankToken)].map(match => Number(match[1]));
      if (markers.join() !== set.blanks.map((_, index) => index + 1).join()) report(set.id, "blanks [1]…[n] must each appear once, in order");
      for (const [index, blank] of set.blanks.entries()) {
        const id = `${set.id}/${blank.id}`;
        if (!four(blank.options)) report(id, "needs four different options");
        if (!(blank.correctIndex >= 0 && blank.correctIndex < 4)) report(id, "answer out of range");
        if (!blankSentence(set.paragraphs, index + 1)) report(id, "blank sentence not found");
        if (!blank.clue.trim()) report(id, "clue missing");
      }
    } else {
      const text = passageText(set);
      for (const question of set.questions) {
        const id = `${set.id}/${question.id}`;
        const expected = set.variant === "part7" ? null : set.variant === "notice" ? trueFalse : trueFalseNotGiven;
        if (expected ? question.options.join("|") !== expected.join("|") : !four(question.options)) report(id, "options do not fit the question type");
        if (!(question.correctIndex >= 0 && question.correctIndex < question.options.length)) report(id, "answer out of range");
        if (!hasLocales(question.explanation)) report(id, "explanation needs en/vi/es");
        const notGiven = set.variant === "tfng" && question.options[question.correctIndex] === "Not Given";
        if (notGiven) { if (question.evidence !== null) report(id, "Not Given must not quote evidence"); }
        else if (!question.evidence || !text.includes(question.evidence)) report(id, "evidence is not in the passage");
      }
      if (set.variant === "tfng") for (const option of trueFalseNotGiven) if (!set.questions.some(question => question.options[question.correctIndex] === option)) report(set.id, `no ${option} answer`);
      if (set.variant === "notice") for (const option of trueFalse) if (!set.questions.some(question => question.options[question.correctIndex] === option)) report(set.id, `no ${option} answer`);
    }
  }
  return issues;
}
