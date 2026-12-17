import type { LearningContentLocale } from "@/i18n/messages";
import type { Segment } from "./use-script-speech";

// LISTENING-009: exam-style listening items at A1–A2+ (number/spelling/time dictation, TOEIC Part 1 photographs,
// Part 2 question–response, short Part 3/4 sets, IELTS Section 1 form completion). Everything here is original
// practice material in the style of the public task formats; it is not official test material.
export type Localized = Record<LearningContentLocale, string>;
export type StarterLevel = "A1" | "A2" | "A2+";
/** Every set says how it is voiced; today all of them use the disclosed browser voice. */
export type AudioSource = "browser-voice";

export type DictationKind = "number" | "spelling" | "time" | "date";
export type DictationItem = { id: string; kind: DictationKind; label: Localized; say: string; accepted: string[] };
export type DictationSet = { id: string; level: StarterLevel; kind: "dictation"; title: string; audioSource: AudioSource; items: DictationItem[] };

export type PhotoItem = { id: string; scene: string; description: Localized; statements: [string, string, string, string]; correctIndex: number; optionNotes?: (Localized | null)[] };
export type PhotoSet = { id: string; level: StarterLevel; kind: "photo"; part: 1; title: string; audioSource: AudioSource; items: PhotoItem[] };

/** "NO MORE THAN TWO WORDS AND/OR A NUMBER" is `{ words: 2, number: true }`; a field without a number allowance is `number: false`. */
export type WordLimit = { words: number; number: boolean };
export type FormField = { id: string; label: string; before?: string; after?: string; accepted: string[]; limit: WordLimit; evidence: string };
export type FormSet = { id: string; level: StarterLevel; kind: "form"; title: string; audioSource: AudioSource; lines: Segment[]; fields: FormField[] };

export type ExamListeningSet = DictationSet | PhotoSet | FormSet;

const ones = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const small = new Map<string, number>([...ones.map((word, value) => [word, value] as const), ...tens.flatMap((word, index) => word ? [[word, index * 10] as const] : []), ["oh", 0], ["o", 0], ["nought", 0]]);
const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const ordinals = new Map<string, number>([["first", 1], ["second", 2], ["third", 3], ["fourth", 4], ["fifth", 5], ["sixth", 6], ["seventh", 7], ["eighth", 8], ["ninth", 9], ["tenth", 10], ["eleventh", 11], ["twelfth", 12], ["thirteenth", 13], ["fourteenth", 14], ["fifteenth", 15], ["sixteenth", 16], ["seventeenth", 17], ["eighteenth", 18], ["nineteenth", 19], ["twentieth", 20], ["thirtieth", 30]]);

/** Reads one English number at `i` ("twenty five", "one hundred and ten", "two thousand five"); null when there is none. */
function readNumber(tokens: string[], i: number): [value: number, next: number] | null {
  const below100 = (at: number): [number, number] | null => {
    const word = tokens[at]; if (word === undefined || !small.has(word)) return null;
    const value = small.get(word)!;
    const following = tokens[at + 1];
    if (value >= 20 && value % 10 === 0 && following !== undefined && small.has(following) && small.get(following)! >= 1 && small.get(following)! <= 9) return [value + small.get(following)!, at + 2];
    return [value, at + 1];
  };
  const below1000 = (at: number): [number, number] | null => {
    const head = below100(at); if (!head) return null;
    if (tokens[head[1]] !== "hundred" || head[0] < 1 || head[0] > 9) return head;
    let value = head[0] * 100, next = head[1] + 1;
    const joined = tokens[next] === "and" ? next + 1 : next;
    const rest = below100(joined);
    if (rest && rest[0] > 0) { value += rest[0]; next = rest[1]; }
    return [value, next];
  };
  const first = below1000(i); if (!first) return null;
  if (tokens[first[1]] === "thousand" && first[0] >= 1 && first[0] <= 999) {
    let value = first[0] * 1000, next = first[1] + 1;
    const joined = tokens[next] === "and" ? next + 1 : next;
    const rest = below1000(joined);
    if (rest && rest[0] > 0) { value += rest[0]; next = rest[1]; }
    return [value, next];
  }
  return first;
}
/** "twenty third" (tens word + ordinal 1–9, as in a spoken date) becomes "23". */
function joinTensOrdinals(tokens: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const tensValue = small.get(tokens[i]), unit = tokens[i + 1] === undefined ? undefined : ordinals.get(tokens[i + 1]);
    if (tensValue !== undefined && tensValue >= 20 && tensValue % 10 === 0 && unit !== undefined && unit >= 1 && unit <= 9) { out.push(String(tensValue + unit)); i++; }
    else out.push(tokens[i]);
  }
  return out;
}
/** Replaces English number words by digits; consecutive digit words stay separate numbers ("zero seven" → "0 7"). */
function numberWordsToDigits(tokens: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length;) {
    const number = readNumber(tokens, i);
    if (number) { out.push(String(number[0])); i = number[1]; } else { out.push(tokens[i]); i++; }
  }
  return out;
}

/**
 * Canonical comparison form: NFKC, lower case, no apostrophes, hyphens and punctuation as spaces, spelled-out letters
 * joined ("b r o w n" → "brown"), number words as digits, "ordinal" dates without suffixes, "half past two" as 2:30.
 */
export function normalizeExamAnswer(value: string): string {
  let text = value.normalize("NFKC").toLowerCase().replace(/['’‘]/g, "")
    .replace(/(\d)\s*[.:]\s*(\d{2})\b/g, "$1:$2").replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/\b(\d+)(st|nd|rd|th)\b/g, "$1");
  text = text.replace(/[^\p{L}\p{N}\s:]/gu, " ").replace(/\s+/g, " ").trim();
  if (!text) return "";
  let tokens = text.split(" ");
  // A string of single letters is a spelling: "B R O W N" and "b-r-o-w-n" equal "brown".
  if (tokens.length > 1 && tokens.every(token => /^\p{L}$/u.test(token))) return tokens.join("");
  tokens = joinTensOrdinals(tokens).map(token => ordinals.has(token) ? String(ordinals.get(token)) : token);
  tokens = numberWordsToDigits(tokens);
  // In a date, "the" and "of" carry no information: "the 3rd of May" equals "3 May".
  if (tokens.some(token => months.includes(token))) tokens = tokens.filter(token => token !== "the" && token !== "of");
  const text2 = tokens.join(" ");
  const time = canonicalTime(text2);
  if (time) return time;
  // Digit groups spoken as separate numbers ("0 7 1 2") join into one phone-style number when every part is a digit run.
  if (tokens.length > 1 && tokens.every(token => /^\d+$/.test(token))) return tokens.join("");
  return tokens.join(" ");
}

function canonicalTime(text: string): string | null {
  let match = /^(\d{1,2}):(\d{2})(?: (am|pm))?$/.exec(text);
  if (match) return finishTime(Number(match[1]), Number(match[2]), match[3]);
  match = /^(\d{1,2})(?: (am|pm))$/.exec(text);
  if (match) return finishTime(Number(match[1]), 0, match[2]);
  match = /^(\d{1,2}) o clock(?: (am|pm))?$/.exec(text) ?? /^(\d{1,2}) oclock(?: (am|pm))?$/.exec(text);
  if (match) return finishTime(Number(match[1]), 0, match[2]);
  match = /^(\d{1,2}) (\d{2})(?: (am|pm))?$/.exec(text); // "two thirty" → "2 30"
  if (match && Number(match[2]) < 60 && Number(match[1]) <= 12) return finishTime(Number(match[1]), Number(match[2]), match[3]);
  match = /^half past (\d{1,2})$/.exec(text);
  if (match) return finishTime(Number(match[1]), 30);
  match = /^(quarter|\d{1,2}) (past|to) (\d{1,2})$/.exec(text);
  if (match) {
    const amount = match[1] === "quarter" ? 15 : Number(match[1]); const hour = Number(match[3]);
    return match[2] === "past" ? finishTime(hour, amount) : finishTime(hour === 1 ? 12 : hour - 1, 60 - amount);
  }
  return null;
}
function finishTime(hour: number, minute: number, meridiem?: string): string | null {
  if (hour > 24 || minute > 59) return null;
  const suffix = meridiem ? ` ${meridiem}` : "";
  return `${hour}:${String(minute).padStart(2, "0")}${suffix}`;
}

export function matchesExamAnswer(answer: string, accepted: readonly string[]): boolean {
  if (answer.length > 200) return false;
  const given = normalizeExamAnswer(answer);
  return given !== "" && accepted.some(option => normalizeExamAnswer(option) === given);
}

const isNumberToken = (token: string) => /^\d[\d:.,/-]*$/.test(token);
/**
 * IELTS counting: a number is one number, a hyphenated word is one word, spelled-out numbers count as numbers, and a
 * phone-style run of digit groups (six or more digits, "0712 345 678") counts as a single number.
 */
export function countAnswerParts(answer: string): { words: number; numbers: number } {
  const tokens = answer.normalize("NFKC").trim().split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token));
  const parts = numberWordsToDigits(tokens.map(token => token.toLowerCase().replace(/[^\p{L}\p{N}:.,/-]/gu, "")));
  let words = 0, numbers = 0;
  for (let i = 0; i < parts.length; i++) {
    const token = parts[i];
    if (/^\d+$/.test(token)) {
      let digits = token.length, end = i;
      while (end + 1 < parts.length && /^\d+$/.test(parts[end + 1])) { end++; digits += parts[end].length; }
      numbers += digits >= 6 ? 1 : end - i + 1; i = end;
    } else if (isNumberToken(token)) numbers++;
    else if (token) words++;
  }
  return { words, numbers };
}
export function withinWordLimit(answer: string, limit: WordLimit): boolean {
  const { words, numbers } = countAnswerParts(answer);
  return words <= limit.words && numbers <= (limit.number ? 1 : 0);
}
export type FormResult = "correct" | "incorrect" | "over-limit" | "blank";
export function checkFormField(answer: string, field: FormField): FormResult {
  if (!answer.trim()) return "blank";
  if (!withinWordLimit(answer, field.limit)) return "over-limit";
  return matchesExamAnswer(answer, field.accepted) ? "correct" : "incorrect";
}
export const limitText = (limit: WordLimit) => `${limit.words === 0 ? "A NUMBER" : `NO MORE THAN ${["", "ONE", "TWO", "THREE"][limit.words] ?? limit.words} WORD${limit.words === 1 ? "" : "S"}${limit.number ? " AND/OR A NUMBER" : ""}`}`;

/** The spoken text must really contain the key: spelled letters for spelling, otherwise the normalized answer inside the speech. */
function speechTokens(say: string) {
  return say.normalize("NFKC").toLowerCase().replace(/['’]/g, "").replace(/[^\p{L}\p{N}\s:]/gu, " ").split(/\s+/).filter(Boolean);
}
/** True when the text says the key aloud: as words/number words (inside a window of tokens) or as spelled letters. */
export function textSupportsAnswer(text: string, answer: string): boolean {
  const key = normalizeExamAnswer(answer);
  const letters = [...text.matchAll(/(?:^|[\s,.-])([A-Za-z])(?=[\s,.-]|$)/g)].map(match => match[1].toLowerCase()).join("");
  if (letters && letters === key) return true;
  const tokens = speechTokens(text);
  for (let from = 0; from < tokens.length; from++) for (let to = from + 1; to <= Math.min(tokens.length, from + 14); to++) {
    if (normalizeExamAnswer(tokens.slice(from, to).join(" ")) === key) return true;
  }
  return false;
}
/** A spelling item must really be spelled letter by letter; saying the word alone is not a spelling task. */
function sayContainsAnswer(item: DictationItem): boolean {
  if (item.kind !== "spelling") return textSupportsAnswer(item.say, item.accepted[0]);
  const letters = [...item.say.matchAll(/(?:^|[\s,.-])([A-Za-z])(?=[\s,.-]|$)/g)].map(match => match[1].toLowerCase()).join("");
  return letters === normalizeExamAnswer(item.accepted[0]);
}
export type ExamSetIssue = { id: string; message: string };
const compact = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
const hasLocales = (value: Localized) => (["en", "vi", "es"] as const).every(locale => value[locale]?.trim().length > 1);

/** Validator for the new item types (the COURSE-002 style checks that fit these shapes). Returns every problem found. */
export function validateExamSets(sets: readonly ExamListeningSet[]): ExamSetIssue[] {
  const issues: ExamSetIssue[] = [];
  const report = (id: string, message: string) => issues.push({ id, message });
  const seen = new Set<string>();
  for (const set of sets) {
    if (seen.has(set.id)) report(set.id, "duplicate set id"); seen.add(set.id);
    if (set.audioSource !== "browser-voice") report(set.id, "audio source label missing");
    if (!["A1", "A2", "A2+"].includes(set.level)) report(set.id, `level ${set.level} outside A1–A2+`);
    if (set.kind === "dictation") {
      if (set.items.length < 4) report(set.id, "needs at least four items");
      for (const item of set.items) {
        if (!hasLocales(item.label)) report(`${set.id}/${item.id}`, "label needs en/vi/es");
        if (!item.accepted.length) report(`${set.id}/${item.id}`, "no accepted answer");
        if (!item.accepted.every(answer => matchesExamAnswer(answer, item.accepted))) report(`${set.id}/${item.id}`, "accepted answer does not normalize to itself");
        if (!item.say.trim()) report(`${set.id}/${item.id}`, "nothing to say");
        else if (!sayContainsAnswer(item)) report(`${set.id}/${item.id}`, "the spoken text does not contain the first accepted answer");
      }
    } else if (set.kind === "photo") {
      if (set.items.length < 1) report(set.id, "needs at least one photograph");
      for (const item of set.items) {
        if (item.statements.length !== 4 || new Set(item.statements).size !== 4) report(`${set.id}/${item.id}`, "needs four different statements");
        if (!(item.correctIndex >= 0 && item.correctIndex < 4)) report(`${set.id}/${item.id}`, "answer out of range");
        if (!hasLocales(item.description)) report(`${set.id}/${item.id}`, "description needs en/vi/es");
      }
    } else {
      const text = compact(set.lines.map(line => line.text).join(" "));
      if (set.fields.length < 5) report(set.id, "needs at least five fields");
      for (const field of set.fields) {
        const id = `${set.id}/${field.id}`;
        if (!field.accepted.length) report(id, "no accepted answer");
        if (!compact(field.evidence) || !text.includes(compact(field.evidence))) report(id, "evidence is not in the script");
        else if (!textSupportsAnswer(field.evidence, field.accepted[0])) report(id, "evidence does not say the first accepted answer");
        for (const answer of field.accepted) if (!withinWordLimit(answer, field.limit)) report(id, `accepted answer "${answer}" exceeds the word limit`);
      }
    }
  }
  return issues;
}
