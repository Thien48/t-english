// Contract, cases and automatic checks for the four-part writing coach (AI-015): level, mistakes, corrected text with numbered marks,
// and the same text one level higher. The checks cover what a program can decide. Whether an explanation is good, and whether the
// upgraded text really reads one level higher, needs a person. Levels in coach.jsonl are an estimate for that one text.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { parseJsonl } from "./dataset";

export const coachLevels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CoachLevel = (typeof coachLevels)[number];
export const maxCoachErrors = 8;

const text = z.string().trim().min(1);
const level = z.enum(coachLevels);

export const coachFeedbackSchema = z.strictObject({
  level,
  level_reason: text,
  errors: z.array(z.strictObject({ n: z.number().int().min(1), quote: text, corrected: text, explanation: text })).max(maxCoachErrors),
  corrected_text: text,
  upgrade: z.strictObject({ target_level: level, text, lessons: z.array(z.strictObject({ phrase: text, why: text })).min(2).max(3) }),
});
export type CoachFeedback = z.infer<typeof coachFeedbackSchema>;

export const coachCaseSchema = z.strictObject({
  id: z.string().regex(/^coach-\d{2}$/), level, locale: z.literal("vi"), text,
  errors: z.array(z.strictObject({ quote: text, corrected: text })).max(maxCoachErrors), levelNote: text,
}).superRefine((item, context) => {
  for (const error of item.errors) {
    if (item.text.split(error.quote).length !== 2) context.addIssue({ code: "custom", message: `${item.id}: a gold quote must appear exactly once` });
  }
});
export type CoachCase = z.infer<typeof coachCaseSchema>;

/** SHA-256 of coach.jsonl (line endings normalised). The owner approved its 12 levels on 2026-12-24, before any run; never edit it after one. */
export const coachSha256 = "4218ded075838208d3990734bcd1684f284dc4500d009a55c2c5ce0dd5b0504a";

export const loadCoachCases = (): CoachCase[] => {
  const source = readFileSync(path.join(process.cwd(), "src", "server", "ai", "evals", "coach.jsonl"), "utf8").replace(/\r\n/g, "\n");
  if (createHash("sha256").update(source, "utf8").digest("hex") !== coachSha256) throw new Error("coach.jsonl changed. It is frozen: its levels were approved before the run.");
  return parseJsonl(source, coachCaseSchema, "coach.jsonl");
};

export const nextLevel = (from: CoachLevel): CoachLevel => coachLevels[Math.min(coachLevels.indexOf(from) + 1, coachLevels.length - 1)] ?? "C2";

/** The learner's text with each correction applied in order and marked [n]...[/n]; null when a quote is missing or out of order. */
export const markCorrections = (source: string, errors: CoachFeedback["errors"]): string | null => {
  let marked = "";
  let position = 0;
  for (const error of errors) {
    const at = source.indexOf(error.quote, position);
    if (at === -1) return null;
    marked += `${source.slice(position, at)}[${error.n}]${error.corrected}[/${error.n}]`;
    position = at + error.quote.length;
  }
  return marked + source.slice(position);
};

export type CoachChecks = Readonly<{
  /** The errors are numbered 1, 2, 3 in order. */
  numbered: boolean;
  /** Part 3 is exactly the learner's text with the listed corrections marked, so nothing else was changed. */
  faithful: boolean;
  /** Part 4 aims exactly one level above the level given in part 1. */
  oneStepUp: boolean;
  /** Every phrase taught in part 4 is really in the upgraded text. */
  lessonsFound: boolean;
}>;

const squash = (value: string): string => value.replace(/\s+/g, " ").trim();

export const checkCoachFeedback = (feedback: CoachFeedback, source: string): CoachChecks => {
  const marked = markCorrections(source, feedback.errors);
  return {
    numbered: feedback.errors.every((error, index) => error.n === index + 1),
    faithful: marked !== null && squash(marked) === squash(feedback.corrected_text),
    oneStepUp: feedback.upgrade.target_level === nextLevel(feedback.level),
    lessonsFound: feedback.upgrade.lessons.every(lesson => feedback.upgrade.text.includes(lesson.phrase)),
  };
};

/** One model answer. `answer` is null when the call itself failed, which is not the prompt's fault and is counted apart. */
export type CoachRun = Readonly<{ id: string; version: number; run: number; answer: string | null; stop: string; outputTokens: number; costMicroUsd: number; ms: number }>;

/** Parses an answer. A Markdown fence around the JSON is tolerated but reported, because the contract asks for JSON only. */
export const parseCoachAnswer = (answer: string): Readonly<{ feedback: CoachFeedback | null; bare: boolean }> => {
  const fenced = /^\s*```(?:json)?\s*\n([\s\S]*?)\n```\s*$/.exec(answer);
  let value: unknown;
  try { value = JSON.parse(fenced?.[1] ?? answer); } catch { return { feedback: null, bare: false }; }
  const parsed = coachFeedbackSchema.safeParse(value);
  return { feedback: parsed.success ? parsed.data : null, bare: !fenced };
};

type Span = readonly [number, number];
const spans = (source: string, quotes: readonly string[]): Span[] => {
  let position = 0;
  return quotes.flatMap(quote => {
    const at = source.indexOf(quote, position);
    if (at === -1) return [];
    position = at + quote.length;
    return [[at, position] as const];
  });
};
const overlaps = (a: Span, b: Span): boolean => a[0] < b[1] && b[0] < a[1];

export type CoachScore = Readonly<{ exact: boolean; distance: number; found: number; extra: number; checks: CoachChecks }>;
/** `distance` is negative when the model placed the text below the approved level. `extra` counts corrections that touch no planted mistake. */
export const scoreCoach = (item: CoachCase, feedback: CoachFeedback): CoachScore => {
  const gold = item.errors.flatMap(error => spans(item.text, [error.quote]));
  const given = spans(item.text, feedback.errors.map(error => error.quote));
  const distance = coachLevels.indexOf(feedback.level) - coachLevels.indexOf(item.level);
  return {
    exact: distance === 0, distance, checks: checkCoachFeedback(feedback, item.text),
    found: gold.filter(span => given.some(other => overlaps(span, other))).length,
    extra: feedback.errors.length - given.filter(span => gold.some(other => overlaps(span, other))).length,
  };
};

/** Every explanation the learner reads, for measuring style. */
export const coachNotes = (feedback: CoachFeedback): string[] =>
  [feedback.level_reason, ...feedback.errors.map(error => error.explanation), ...feedback.upgrade.lessons.map(lesson => lesson.why)];

const names: Readonly<Record<number, string>> = { 1: "A (short)", 2: "B (guidance)", 3: "C (examples)", 4: "D (5 examples)" };

/** Markdown tables only: totals per prompt, then the levels given to each case. */
export const coachReport = (cases: readonly CoachCase[], runs: readonly CoachRun[]): string => {
  const versions = [...new Set(runs.map(item => item.version))].sort();
  const byId = new Map(cases.map(item => [item.id, item]));
  const columns = versions.map(version => {
    const answered = runs.filter(item => item.version === version && item.answer !== null);
    const parsed = answered.map(item => ({ item, gold: byId.get(item.id)!, ...parseCoachAnswer(item.answer ?? "") }));
    const valid = parsed.flatMap(entry => (entry.feedback ? [{ ...entry, feedback: entry.feedback, score: scoreCoach(entry.gold, entry.feedback) }] : []));
    const of = (count: number, total: number) => `${count}/${total}`;
    const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
    const tally = (test: (entry: (typeof valid)[number]) => boolean) => of(valid.filter(test).length, answered.length);
    const clean = valid.filter(entry => entry.gold.errors.length === 0);
    const times = answered.map(item => item.ms).sort((a, b) => a - b);
    return {
      "no answer (call failed)": String(runs.filter(item => item.version === version && item.answer === null).length),
      "valid four-part answer": of(valid.length, answered.length),
      "JSON only, no fence": tally(entry => entry.bare),
      "level exact": tally(entry => entry.score.exact),
      "level exact or one off": tally(entry => Math.abs(entry.score.distance) <= 1),
      "too low / too high": `${valid.filter(entry => entry.score.distance < 0).length} / ${valid.filter(entry => entry.score.distance > 0).length}`,
      "planted mistakes found": of(sum(valid.map(entry => entry.score.found)), sum(answered.map(item => byId.get(item.id)!.errors.length))),
      "extra corrections, texts with mistakes": String(sum(valid.filter(entry => entry.gold.errors.length > 0).map(entry => entry.score.extra))),
      "correct texts left alone": of(clean.filter(entry => entry.feedback.errors.length === 0).length, answered.filter(item => byId.get(item.id)!.errors.length === 0).length),
      "part 3 changes only the listed mistakes": tally(entry => entry.score.checks.faithful && entry.score.checks.numbered),
      "part 4 aims one level up": tally(entry => entry.score.checks.oneStepUp),
      "part 4 lessons are in its text": tally(entry => entry.score.checks.lessonsFound),
      "notes with quotation marks": of(sum(valid.map(entry => coachNotes(entry.feedback).filter(note => /["“”]/.test(note)).length)), sum(valid.map(entry => coachNotes(entry.feedback).length))),
      "answers with any such note": tally(entry => coachNotes(entry.feedback).some(note => /["“”]/.test(note))),
      "output tokens, mean": String(Math.round(sum(answered.map(item => item.outputTokens)) / Math.max(1, answered.length))),
      "seconds, median": ((times[Math.floor(times.length / 2)] ?? 0) / 1000).toFixed(1),
      "nominal cost, USD": (sum(answered.map(item => item.costMicroUsd)) / 1_000_000).toFixed(2),
    };
  });
  const header = `| | ${versions.map(version => names[version] ?? version).join(" | ")} |\n|---|${versions.map(() => "---|").join("")}`;
  const totals = Object.keys(columns[0] ?? {}).map(key => `| ${key} | ${columns.map(column => (column as Record<string, string>)[key]).join(" | ")} |`);
  const levels = cases.map(item => `| ${item.id}: ${item.level} | ${versions.map(version => runs.filter(entry => entry.id === item.id && entry.version === version).sort((a, b) => a.run - b.run)
    .map(entry => (entry.answer === null ? "failed" : parseCoachAnswer(entry.answer).feedback?.level ?? "invalid")).join(", ")).join(" | ")} |`);
  return [`${header}\n${totals.join("\n")}`, `Levels given, by run\n\n${header}\n${levels.join("\n")}`].join("\n\n");
};
