/**
 * WRITING-003: exam-format writing tasks (TOEIC Writing questions 1–8, IELTS Writing Task 1 and Task 2, short messages).
 * Everything here runs in the browser and sends nothing: word counts, the picture-sentence check, rule-based draft checks
 * and the content validator. There is no score: a long answer gets a checklist, never a band (WRITING-002 stays blocked).
 */
import { ieltsWritingMinWords, toeicWritingQuestions } from "@/features/course/exam-formats";
import { countWords } from "@/features/course/validate";
import { isPluralPair, isVerbPair, tokens, type Issue } from "./check";

export { countWords };

export type ExamWritingKind = "message" | "picture" | "email" | "letter" | "chart" | "essay";
export type ExamWritingLevel = "A2" | "B1" | "B2";
export type Criterion = "task" | "coherence" | "lexical" | "grammar";
export const criteria: readonly Criterion[] = ["task", "coherence", "lexical", "grammar"];
type Localized = { en: string; vi: string; es: string };

/** Which public format the task follows. "general" is course practice with no exam counterpart. */
export type WritingExam =
  | { exam: "general" }
  | { exam: "toeic"; questions: [number, number] }
  | { exam: "ielts"; task: 1 | 2; variant: "academic" | "general_training" };

export type PictureItem = { id: string; scene: string; alt: string; words: [string, string]; models: string[] };
export type Chart =
  | { kind: "bar"; caption: string; unit: string; categories: string[]; series: { name: string; values: number[] }[] }
  | { kind: "table"; caption: string; headers: string[]; rows: string[][] }
  | { kind: "process"; caption: string; steps: string[] };
export type IncomingEmail = { from: string; to: string; subject: string; body: string[] };

type Base = { id: string; level: ExamWritingLevel; phase: 1 | 2; title: string; brief: Localized; format: WritingExam; minutes: number };
export type PictureTask = Base & { kind: "picture"; items: PictureItem[] };
export type LongTask = Base & {
  kind: Exclude<ExamWritingKind, "picture">;
  prompt: string[];
  /** Points the answer must cover; each becomes a task-response line in the checklist. */
  points: string[];
  email?: IncomingEmail;
  chart?: Chart;
  minWords: number;
  maxWords?: number;
  /** Formal register: contractions are flagged. */
  formal: boolean;
  /** Paragraphs a complete answer usually has (the draft check warns below this). */
  paragraphs: number;
  model: string[];
};
export type ExamWritingTask = PictureTask | LongTask;

export const isLongTask = (task: ExamWritingTask): task is LongTask => task.kind !== "picture";

// ---------------------------------------------------------------- picture sentences (TOEIC questions 1–5)

/** True when `found` is the word itself or an inflected form of it (plural, verb form). Comparison is on normalized tokens. */
export function sameWord(given: string, found: string) {
  if (given === found) return true;
  return isPluralPair(given, found) || isVerbPair(given, found);
}

/** Position of a given word or phrase in the answer's tokens, or -1. A phrase must appear in order; its last word may inflect. */
export function findWord(answer: string[], given: string) {
  const parts = tokens(given);
  if (!parts.length) return -1;
  for (let start = 0; start + parts.length <= answer.length; start++) {
    if (parts.every((part, offset) => offset === parts.length - 1 ? sameWord(part, answer[start + offset]) : part === answer[start + offset])) return start;
  }
  return -1;
}

/** Drops the full stop of common abbreviations (Mr., a.m., e.g.) so it does not end a sentence. */
const withoutAbbreviations = (text: string) => text.replace(/\b(Mr|Mrs|Ms|Dr|St|No|e\.g|i\.e|etc|a\.m|p\.m)\./g, "$1");

/** Sentences are split at . ! ? followed by a space and a capital letter or digit, so "Mr. Lee" or "3.5" stays one sentence. */
export function sentenceCount(text: string) {
  const trimmed = withoutAbbreviations(text.trim());
  if (!trimmed) return 0;
  return trimmed.split(/(?<=[.!?])\s+(?=["“(]?[A-Z0-9])/).filter(part => /[\p{L}\p{N}]/u.test(part)).length;
}

export type MechanicsIssue = { kind: "capital" } | { kind: "end-mark" } | { kind: "lowercase-i" };
export type SentenceIssue = Issue | MechanicsIssue;
export type PictureResult =
  | { status: "empty" }
  | { status: "checked"; found: [boolean, boolean]; oneSentence: boolean; issues: SentenceIssue[]; pass: boolean };

const anExceptions = /^(one|once|uni|use|usu|euro|ewe|u[bcfklrst][aeiou])/;
const aExceptions = /^(hour|honest|honou?r|heir)/;
const subjectsThirdPerson = new Set(["he", "she", "it"]);
const subjectsOther = new Set(["i", "you", "we", "they"]);
const beForms = new Set(["am", "is", "are", "was", "were"]);

/**
 * Common learner errors that need no answer key: a/an before the next sound (spelling-based, with the usual exceptions),
 * simple subject–verb agreement after a pronoun, "a/an" before a plural of a given word, a base verb after "be",
 * plus capital letter, final punctuation and a lower-case "i". Kept small on purpose: every flag must be reliable.
 */
export function commonIssues(text: string, givenWords: readonly string[] = []): SentenceIssue[] {
  const issues: SentenceIssue[] = [];
  const trimmed = text.trim();
  if (!trimmed) return issues;
  if (/^[a-z]/.test(trimmed)) issues.push({ kind: "capital" });
  if (!/[.!?]["”)]?$/.test(trimmed)) issues.push({ kind: "end-mark" });
  if (/(^|[\s(“"])i(?=[\s,!?'’]|\.(?!e\.)|$)/.test(trimmed)) issues.push({ kind: "lowercase-i" });
  const words = tokens(trimmed);
  const givenSingles = givenWords.flatMap(word => { const parts = tokens(word); return parts.length === 1 ? parts : []; });
  for (let index = 0; index < words.length - 1; index++) {
    const word = words[index], next = words[index + 1];
    if (word === "a" && /^[aeiou]/.test(next) && !anExceptions.test(next)) issues.push({ kind: "article", expected: "an", found: "a" });
    if (word === "an" && /^[^aeiou\d]/.test(next) && !aExceptions.test(next)) issues.push({ kind: "article", expected: "a", found: "an" });
    if ((word === "a" || word === "an") && givenSingles.some(given => given !== next && isPluralPair(given, next) && next.length > given.length)) {
      issues.push({ kind: "plural", expected: givenSingles.find(given => isPluralPair(given, next))!, found: next });
    }
    if (subjectsThirdPerson.has(word)) {
      const fix = ({ are: "is", have: "has", do: "does", were: "was" } as Record<string, string>)[next];
      if (fix) issues.push({ kind: "verb-form", expected: fix, found: next });
    }
    if (subjectsOther.has(word)) {
      const fix = word === "i" ? ({ is: "am", are: "am", has: "have", does: "do" } as Record<string, string>)[next] : ({ is: "are", has: "have", does: "do", was: "were" } as Record<string, string>)[next];
      if (fix) issues.push({ kind: "verb-form", expected: fix, found: next });
    }
    if (beForms.has(word)) {
      const base = givenSingles.find(given => given === next && /[^s]$/.test(given) && ingForm(given) !== given);
      if (base && givenVerbs.has(base)) issues.push({ kind: "verb-form", expected: ingForm(base), found: next });
    }
  }
  return issues;
}
/**
 * Given words that are only verbs, so "is wait" can safely be read as a missing -ing. Any other word after be may be an
 * adjective, adverb, preposition or noun ("is beside", "are healthy", "are present"), so no hint is guessed for it.
 */
const givenVerbs = new Set(["wait", "carry", "stand", "push", "ride", "reach", "arrive", "cook", "read", "hold", "walk"]);
export function ingForm(base: string) {
  if (/ie$/.test(base)) return `${base.slice(0, -2)}ying`;
  if (/[^aeiou]e$/.test(base) && base !== "be") return `${base.slice(0, -1)}ing`;
  if (/^[^aeiou]*[aeiou][bdgmnpt]$/.test(base)) return `${base}${base.at(-1)}ing`;
  return `${base}ing`;
}

export function checkPictureSentence(text: string, words: readonly [string, string]): PictureResult {
  const answer = tokens(text);
  if (!answer.length) return { status: "empty" };
  const found: [boolean, boolean] = [findWord(answer, words[0]) >= 0, findWord(answer, words[1]) >= 0];
  const oneSentence = sentenceCount(text) === 1;
  const issues = commonIssues(text, words);
  return { status: "checked", found, oneSentence, issues, pass: found[0] && found[1] && oneSentence };
}

// ---------------------------------------------------------------- long answers

export type DraftCheck =
  | { kind: "under-minimum"; words: number; minimum: number }
  | { kind: "over-maximum"; words: number; maximum: number }
  | { kind: "paragraphs"; found: number; expected: number }
  | { kind: "linking"; found: number }
  | { kind: "contractions"; examples: string[] }
  | { kind: "repetition"; word: string; times: number }
  | { kind: "lowercase-i" }
  | { kind: "capital"; count: number };

const linkers = ["however", "therefore", "although", "because", "for example", "for instance", "in addition", "moreover", "firstly", "secondly", "finally", "in conclusion", "on the other hand", "as a result", "while", "whereas", "overall", "also", "so", "but", "then", "after that", "first", "second", "in my opinion", "i believe", "to sum up", "despite", "such as", "this means"];
const stopWords = new Set("the a an and or but to of in on at for with is are was were be been it this that i you he she we they my your our their his her its as by from have has had will would can could should not do does did so if than then there here what which who when where how all also very more most some any about into up out just".split(" "));

export const paragraphCount = (text: string) => text.split(/\n\s*\n/).filter(part => /[\p{L}\p{N}]/u.test(part)).length;

/** Words of the task itself (prompt, chart, email); repeating a topic word is expected, so the repetition check skips them. */
export function topicWords(task: Partial<Pick<LongTask, "prompt" | "chart" | "email">>) {
  const chart = task.chart ? JSON.stringify(task.chart) : "";
  const email = task.email ? [task.email.subject, ...task.email.body].join(" ") : "";
  const words = tokens([...(task.prompt ?? []), chart.replace(/[{}[\]":,]/g, " "), email].join(" "));
  return new Set(words.flatMap(word => [word, word.replace(/(es|s)$/, "")]));
}

/** Rule-based checks for an email, letter, chart report or essay. They are reminders, not marks. */
export function checkDraft(text: string, task: Pick<LongTask, "minWords" | "maxWords" | "formal" | "paragraphs"> & Partial<Pick<LongTask, "prompt" | "chart" | "email">>): DraftCheck[] {
  const checks: DraftCheck[] = [];
  const words = countWords(text);
  if (!words) return checks;
  if (words < task.minWords) checks.push({ kind: "under-minimum", words, minimum: task.minWords });
  if (task.maxWords && words > task.maxWords) checks.push({ kind: "over-maximum", words, maximum: task.maxWords });
  const paragraphs = paragraphCount(text);
  if (paragraphs < task.paragraphs) checks.push({ kind: "paragraphs", found: paragraphs, expected: task.paragraphs });
  const lower = ` ${text.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z'\s]/g, " ").replace(/\s+/g, " ")} `;
  const linked = linkers.filter(linker => lower.includes(` ${linker} `));
  if (words >= 60 && linked.length < 3) checks.push({ kind: "linking", found: linked.length });
  if (task.formal) {
    const examples = [...new Set(text.match(/\b[A-Za-z]+(?:n't|'m|'re|'ve|'ll|'d)\b|\b(?:it|that|there|what|he|she)'s\b/gi) ?? [])].slice(0, 3);
    if (examples.length) checks.push({ kind: "contractions", examples });
  }
  const counts = new Map<string, number>();
  const topic = topicWords(task);
  for (const word of tokens(text)) if (word.length > 3 && !stopWords.has(word) && !topic.has(word) && !topic.has(word.replace(/(es|s)$/, ""))) counts.set(word, (counts.get(word) ?? 0) + 1);
  const limit = Math.max(4, Math.ceil(words / 40));
  const [top] = [...counts].toSorted((a, b) => b[1] - a[1]);
  if (top && top[1] > limit) checks.push({ kind: "repetition", word: top[0], times: top[1] });
  if (/(^|[\s(“"])i(?=[\s,!?'’]|\.(?!e\.)|$)/.test(text)) checks.push({ kind: "lowercase-i" });
  const lowerStarts = withoutAbbreviations(text.trim()).split(/(?<=[.!?])\s+/).filter(sentence => /^[a-z]/.test(sentence)).length;
  if (lowerStarts) checks.push({ kind: "capital", count: lowerStarts });
  return checks;
}

// ---------------------------------------------------------------- validator

export type WritingIssue = { id: string; message: string };

/** The length a task must ask for, from the public formats: IELTS 150/250, TOEIC question 8 about 300. */
export function officialMinimum(format: WritingExam): number | null {
  if (format.exam === "ielts") return ieltsWritingMinWords[format.task];
  if (format.exam === "toeic") return toeicWritingQuestions[format.questions[1]]?.minWords ?? null;
  return null;
}

const kindFits = (task: ExamWritingTask) => {
  const f = task.format;
  switch (task.kind) {
    case "picture": return f.exam === "toeic" && f.questions[0] >= 1 && f.questions[1] <= 5;
    case "email": return f.exam === "general" || (f.exam === "toeic" && f.questions[0] >= 6 && f.questions[1] <= 7);
    case "letter": return f.exam === "ielts" && f.task === 1 && f.variant === "general_training";
    case "chart": return f.exam === "ielts" && f.task === 1 && f.variant === "academic";
    case "essay": return f.exam === "general" || (f.exam === "toeic" && f.questions[0] === 8) || (f.exam === "ielts" && f.task === 2);
    case "message": return f.exam === "general";
  }
};

export function validateWritingTasks(tasks: readonly ExamWritingTask[]): WritingIssue[] {
  const issues: WritingIssue[] = [];
  const report = (id: string, message: string) => issues.push({ id, message });
  const seen = new Set<string>();
  for (const task of tasks) {
    if (seen.has(task.id)) report(task.id, "duplicate id");
    seen.add(task.id);
    if (!/^[a-z0-9-]{1,80}$/.test(task.id)) report(task.id, "id must be [a-z0-9-]");
    if (task.phase === 1 ? task.level !== "A2" : task.level === "A2") report(task.id, "phase 1 is A2 and phase 2 is B1–B2");
    if (!kindFits(task)) report(task.id, `a ${task.kind} task does not fit its exam format`);
    for (const locale of ["en", "vi", "es"] as const) if (!task.brief[locale]?.trim()) report(task.id, `brief has no ${locale} text`);
    if (task.minutes <= 0) report(task.id, "needs a suggested time");
    if (task.kind === "picture") {
      if (task.items.length !== 5) report(task.id, "a picture set has five pictures, like TOEIC questions 1–5");
      const itemIds = new Set<string>();
      for (const item of task.items) {
        if (itemIds.has(item.id)) report(`${task.id}/${item.id}`, "duplicate picture id");
        itemIds.add(item.id);
        if (item.alt.trim().length < 15) report(`${task.id}/${item.id}`, "needs a text description of the picture");
        if (!item.models.length) report(`${task.id}/${item.id}`, "needs a model sentence");
        for (const model of item.models) {
          const result = checkPictureSentence(model, item.words);
          if (result.status !== "checked" || !result.pass) report(`${task.id}/${item.id}`, `model "${model}" must be one sentence with both words`);
          else if (result.issues.length) report(`${task.id}/${item.id}`, `model "${model}" trips the error check (${result.issues.map(issue => issue.kind).join(", ")})`);
        }
      }
      continue;
    }
    const official = officialMinimum(task.format);
    if (official !== null && task.minWords !== official) report(task.id, `minimum must be ${official} words for this format`);
    if (task.kind === "message" && (task.minWords !== 40 || task.maxWords !== 80)) report(task.id, "a short message is 40–80 words");
    if (!task.prompt.length || !task.points.length) report(task.id, "needs a prompt and the points to cover");
    if (task.kind === "email" && !task.email) report(task.id, "an email response needs the incoming email");
    if (task.kind === "chart" && !task.chart) report(task.id, "a chart task needs its chart");
    const chart = task.chart;
    if (chart?.kind === "bar" && chart.series.some(series => series.values.length !== chart.categories.length)) report(task.id, "every bar series needs one value per category");
    if (chart?.kind === "table" && chart.rows.some(row => row.length !== chart.headers.length)) report(task.id, "every table row needs one cell per header");
    const model = task.model.join("\n\n");
    const words = countWords(model);
    if (words < task.minWords) report(task.id, `model answer has ${words} words; the minimum is ${task.minWords}`);
    if (task.maxWords && words > task.maxWords) report(task.id, `model answer has ${words} words; the maximum is ${task.maxWords}`);
    const own = checkDraft(model, task).filter(check => check.kind !== "under-minimum" && check.kind !== "over-maximum");
    if (own.length) report(task.id, `model answer fails its own checks: ${own.map(check => check.kind).join(", ")}`);
  }
  return issues;
}
