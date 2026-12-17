import type { LocalizedNote } from "@/lib/option-notes";
import type { LearningContentLocale } from "@/i18n/messages";
import { normalizeExamAnswer, withinWordLimit } from "@/features/listening/exam-listening-logic";

// READING-004: A1–A2+ exam-style reading practice. All texts and items are original practice material in the style of
// public task formats (TOEIC Reading Parts 5–7, IELTS True/False/Not Given); they are not official test material.
export type Localized = Record<LearningContentLocale, string>;
/** Why each wrong option is wrong, aligned with `options`, `null` at the key ($option-feedback). */
export type OptionNotes = (LocalizedNote | null)[];
export type StarterLevel = "A1" | "A2" | "A2+";
/** READING-005: Phase 2 sets (TOEIC 650 / IELTS 6.5 preparation). */
export type Phase2Level = "B1" | "B2";
export type ExamLevel = StarterLevel | Phase2Level;
export const starterLevels: readonly ExamLevel[] = ["A1", "A2", "A2+"];
export const phase2Levels: readonly ExamLevel[] = ["B1", "B2"];
export const isPhase2 = (set: { level: ExamLevel }) => phase2Levels.includes(set.level);

/** What a Part 5 / Part 6 blank tests. The last four are added at B1 (READING-005). */
export type GrammarPoint = "word-form" | "tense" | "preposition" | "conjunction" | "pronoun" | "vocabulary" | "passive" | "relative-clause" | "gerund-infinitive" | "comparison";
export const grammarPoints: readonly GrammarPoint[] = ["word-form", "tense", "preposition", "conjunction", "pronoun", "vocabulary", "passive", "relative-clause", "gerund-infinitive", "comparison"];
/** A Part 6 blank tests a grammar point or, from B1, the choice of a whole sentence that fits the text (`sentence`). */
export type BlankPoint = GrammarPoint | "sentence";

export type Part5Item = { id: string; point: GrammarPoint; sentence: string; options: [string, string, string, string]; correctIndex: number; clue: string; optionNotes?: OptionNotes };
export type Part5Set = { id: string; kind: "part5"; level: ExamLevel; title: string; items: Part5Item[] };

/** A Part 6 text marks each blank as [1]…[4]; a `sentence` blank stands alone between two sentences of the text. */
export type Part6Blank = { id: string; point: BlankPoint; options: [string, string, string, string]; correctIndex: number; clue: string; optionNotes?: OptionNotes };
export type Part6Set = { id: string; kind: "part6"; level: ExamLevel; title: string; textType: TextType; heading?: string[]; paragraphs: string[]; blanks: Part6Blank[] };

export type TextType = "email" | "notice" | "advertisement" | "article" | "message" | "memo" | "schedule" | "form" | "review" | "webpage" | "invoice";
export const textTypes: readonly TextType[] = ["email", "notice", "advertisement", "article", "message", "memo", "schedule", "form", "review", "webpage", "invoice"];
/** `part7` has four options; `notice` is True/False; `tfng` is True/False/Not Given. */
export type PassageVariant = "part7" | "notice" | "tfng";
/** `evidence` is the exact passage text that proves the answer; `null` means Not Given (the passage is silent). */
export type PassageQuestion = { id: string; prompt: string; options: string[]; correctIndex: number; evidence: string | null; explanation: Localized; optionNotes?: OptionNotes };
export type PassageSet = { id: string; kind: "passage"; variant: PassageVariant; level: ExamLevel; title: string; textType: TextType; heading?: string[]; paragraphs: string[]; questions: PassageQuestion[] };

/** READING-005: TOEIC Part 7 double and triple passages. Each answer quotes one or two texts by number (0-based `passage`). */
export type Passage = { textType: TextType; heading?: string[]; paragraphs: string[] };
export type EvidenceRef = { passage: number; text: string };
export type MultiQuestion = { id: string; prompt: string; options: [string, string, string, string]; correctIndex: number; evidence: EvidenceRef[]; optionNotes?: OptionNotes };
export type MultiSet = { id: string; kind: "multi"; level: Phase2Level; title: string; passages: Passage[]; questions: MultiQuestion[] };

/** READING-005: IELTS Reading sets. Paragraphs are lettered A, B, C… for the matching tasks. */
export type IeltsModule = "academic" | "general";
export type WordLimit = { words: number; number: boolean };
/** A one-answer item; `answer` indexes the group's options. `evidence` null = Not Given (T/F/NG and Y/N/NG only). */
export type ChoiceItem = { id: string; prompt: string; answer: number; evidence: string | null };
export type CompletionForm = "sentence" | "summary" | "table" | "flow-chart" | "short-answer";
/** Table, flow-chart and summary groups show one shared context with gaps [1]…[n] (group order); sentence and short-answer items carry their own prompt. */
export type CompletionContext = { kind: "table"; headers: string[]; rows: string[][] } | { kind: "flow"; steps: string[] } | { kind: "summary"; title: string; text: string };
export type TextItem = { id: string; prompt?: string; accepted: string[]; evidence: string };
export type IeltsGroup =
  | { type: "tfng" | "ynng"; items: ChoiceItem[] }
  | { type: "headings"; headings: string[]; items: (ChoiceItem & { paragraph: number })[] }
  | { type: "information"; items: ChoiceItem[] }
  | { type: "features"; features: string[]; items: ChoiceItem[] }
  | { type: "completion"; form: CompletionForm; limit: WordLimit; context?: CompletionContext; items: TextItem[] };
export type IeltsGroupType = IeltsGroup["type"];
export type IeltsSet = { id: string; kind: "ielts"; module: IeltsModule; level: Phase2Level; title: string; paragraphs: string[]; groups: IeltsGroup[] };

export type ExamReadingSet = Part5Set | Part6Set | PassageSet | MultiSet | IeltsSet;

/** Lesson-document formats of the exam-style reading sets (at most 24 characters, [a-z0-9-]). No content lives here, so the browser can import it. */
export const examReadingFormats = ["exam-part5", "exam-part6", "exam-part7", "exam-notice", "exam-tfng", "exam-part7-multi", "exam-ielts"] as const;
export function examReadingFormat(set: ExamReadingSet): string {
  if (set.kind === "part5") return "exam-part5";
  if (set.kind === "part6") return "exam-part6";
  if (set.kind === "multi") return "exam-part7-multi";
  if (set.kind === "ielts") return "exam-ielts";
  return set.variant === "part7" ? "exam-part7" : set.variant === "notice" ? "exam-notice" : "exam-tfng";
}
export const questionCount = (set: ExamReadingSet) => set.kind === "part5" ? set.items.length : set.kind === "part6" ? set.blanks.length
  : set.kind === "ielts" ? set.groups.reduce((sum, group) => sum + group.items.length, 0) : set.questions.length;

/**
 * Timed mode scales the official section time to the set: TOEIC Reading is 75 minutes for 100 questions, IELTS Reading
 * 60 minutes for 40 questions. The result is rounded up to whole minutes.
 */
export const officialPace = { toeic: 75 / 100, ielts: 60 / 40 } as const;
export const timedMinutes = (set: ExamReadingSet) => Math.max(1, Math.ceil(questionCount(set) * (set.kind === "ielts" ? officialPace.ielts : officialPace.toeic) - 1e-9));

export const paragraphLetter = (index: number) => String.fromCharCode(65 + index);
export const romanNumeral = (index: number) => ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"][index] ?? String(index + 1);
export const yesNoNotGiven = ["Yes", "No", "Not Given"] as const;
/** The answer options of a choice group, in the order the learner sees them. */
export function groupOptions(set: IeltsSet, group: Exclude<IeltsGroup, { type: "completion" }>): string[] {
  if (group.type === "tfng") return [...trueFalseNotGiven];
  if (group.type === "ynng") return [...yesNoNotGiven];
  if (group.type === "headings") return group.headings;
  if (group.type === "features") return group.features;
  return set.paragraphs.map((_, index) => paragraphLetter(index));
}
/** Gap tokens [1]…[n] inside a completion context. */
export const contextText = (context: CompletionContext) => context.kind === "table" ? [...context.headers, ...context.rows.flat()].join("\n") : context.kind === "flow" ? context.steps.join("\n") : context.text;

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
/** Evidence for Part 6 blank n: the sentence that contains it, or the inserted sentence alone for a `sentence` blank. */
export function blankEvidence(set: Part6Set, n: number): string | undefined {
  return set.blanks[n - 1]?.point === "sentence" ? `[${n}]` : blankSentence(set.paragraphs, n);
}
/** A sentence blank stands alone: at the start of a paragraph or after a full stop, and followed by a new sentence or the end. */
const standsAlone = (paragraphs: readonly string[], n: number) => paragraphs.some(paragraph => new RegExp(`(^|[.!?]\\s)\\[${n}\\](\\s[A-Z“"]|$)`).test(paragraph));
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
    if (![...starterLevels, ...phase2Levels].includes(set.level)) report(set.id, `unknown level ${set.level}`);
    if ((set.kind === "multi" || set.kind === "ielts") && !isPhase2(set)) report(set.id, "multi-passage and IELTS sets are B1–B2");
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
        if (blank.point === "sentence") {
          if (!standsAlone(set.paragraphs, index + 1)) report(id, "a sentence blank must stand alone between sentences");
          if (blank.options.some(option => !/^[A-Z“"].*[.!?”"]$/.test(option))) report(id, "sentence options must be full sentences");
        }
        if (!blank.clue.trim()) report(id, "clue missing");
      }
    } else if (set.kind === "multi") {
      if (set.passages.length < 2 || set.passages.length > 3) report(set.id, "needs two or three passages");
      for (const question of set.questions) {
        const id = `${set.id}/${question.id}`;
        if (!four(question.options)) report(id, "needs four different options");
        if (!(question.correctIndex >= 0 && question.correctIndex < 4)) report(id, "answer out of range");
        if (!question.evidence.length || question.evidence.length > 2) report(id, "needs one or two evidence quotes");
        for (const ref of question.evidence) if (!set.passages[ref.passage] || !passageText(set.passages[ref.passage]).includes(ref.text)) report(id, `evidence is not in text ${ref.passage + 1}`);
      }
      const used = new Set(set.questions.flatMap(question => question.evidence.map(ref => ref.passage)));
      if (set.passages.some((_, index) => !used.has(index))) report(set.id, "every text must support at least one answer");
      if (!set.questions.some(question => new Set(question.evidence.map(ref => ref.passage)).size === 2)) report(set.id, "needs a question that links two texts");
    } else if (set.kind === "ielts") {
      const ids = new Set<string>();
      for (const group of set.groups) for (const item of group.items) {
        const id = `${set.id}/${item.id}`;
        if (ids.has(item.id)) report(id, "duplicate item id"); ids.add(item.id);
        if (group.type === "completion") {
          const textItem = item as TextItem;
          if (!textItem.accepted.length) report(id, "accepted answers missing");
          for (const answer of textItem.accepted) if (!withinWordLimit(answer, group.limit)) report(id, `accepted answer “${answer}” breaks the word limit`);
          if (!set.paragraphs.some(paragraph => paragraph.includes(textItem.evidence))) report(id, "evidence is not in the passage");
          if (!textItem.accepted.some(answer => normalizeExamAnswer(textItem.evidence).includes(normalizeExamAnswer(answer)))) report(id, "the evidence does not contain an accepted answer");
          if (!group.context && !textItem.prompt?.trim()) report(id, "prompt missing");
          if ((group.form === "sentence" || group.form === "summary") && !group.context && (textItem.prompt?.match(/____/g) ?? []).length !== 1) report(id, "sentence needs exactly one blank (____)");
          continue;
        }
        const choice = item as ChoiceItem;
        const options = groupOptions(set, group);
        if (!(choice.answer >= 0 && choice.answer < options.length)) { report(id, "answer out of range"); continue; }
        const notGiven = (group.type === "tfng" || group.type === "ynng") && options[choice.answer] === "Not Given";
        if (notGiven) { if (choice.evidence !== null) report(id, "Not Given must not quote evidence"); continue; }
        // Matching answers must be proved by the paragraph they name; headings by the paragraph being headed.
        const scope = group.type === "information" ? [set.paragraphs[choice.answer]] : group.type === "headings" ? [set.paragraphs[(choice as ChoiceItem & { paragraph: number }).paragraph] ?? ""] : set.paragraphs;
        if (!choice.evidence || !scope.some(paragraph => paragraph.includes(choice.evidence!))) report(id, group.type === "information" || group.type === "headings" ? "evidence is not in the named paragraph" : "evidence is not in the passage");
      }
      for (const group of set.groups) {
        if (group.type === "tfng" || group.type === "ynng") for (const option of groupOptions(set, group)) if (!group.items.some(item => groupOptions(set, group)[item.answer] === option)) report(set.id, `no ${option} answer in a ${group.type} group`);
        if (group.type === "headings" && group.headings.length <= group.items.length) report(set.id, "a headings list needs more headings than paragraphs to match");
        if (group.type === "completion" && group.context) {
          const markers = [...contextText(group.context).matchAll(blankToken)].map(match => Number(match[1]));
          if (markers.join() !== group.items.map((_, index) => index + 1).join()) report(set.id, `gaps [1]…[n] in the ${group.form} must each appear once, in order`);
        }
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
