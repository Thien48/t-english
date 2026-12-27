// Scoring for the AI-019 comparison: one coach call (A), the best of three coach calls (B) and the orchestrator (C) on longer texts
// with planted mistakes. Only what a program can decide is scored here; the owner judges the upgraded texts blind.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { FeedbackResponse } from "@/features/writing/feedback-contract";
import { parseTemplate, renderPrompt, unescapeFromPrompt, type RenderedPrompt } from "../prompts/renderer";
import { coachFeedbackSchema, coachLevels, type CoachFeedback } from "./coach";
import { parseJsonl } from "./dataset";

/** The orchestrator may report 8 mistakes in each of two halves, so the single call gets the same total instead of its usual 8. */
export const comparedErrorCap = 16;

const mistake = z.strictObject({ start: z.number().int().min(0), quote: z.string().min(1), corrected: z.string().min(1) });
const comparedTextSchema = z.strictObject({
  id: z.string().regex(/^(?:dev|holdout)-\d+$/), split: z.enum(["dev", "holdout"]), level: z.enum(coachLevels), words: z.number().int(),
  text: z.string().min(1).max(3000), errors: z.array(mistake).min(1).max(comparedErrorCap),
}).superRefine((item, context) => {
  for (const error of item.errors)
    if (item.text.slice(error.start, error.start + error.quote.length) !== error.quote) context.addIssue({ code: "custom", message: `${item.id}: a planted mistake is not at its position` });
});
export type ComparedText = z.infer<typeof comparedTextSchema>;
export const parseComparedTexts = (source: string): ComparedText[] => parseJsonl(source, comparedTextSchema, "orchestrator-texts.jsonl");
export const loadComparedTexts = (): ComparedText[] =>
  parseComparedTexts(readFileSync(path.join(process.cwd(), "src", "server", "ai", "evals", "orchestrator-texts.jsonl"), "utf8"));

const coachV5Sha256 = "f68510f60a58a72861a2ca11b3ef7b9580ce7b893a12d2d6cd3fd6eb14b3a065";
/** Coach v5 with only its limit of 8 mistakes raised. The source must be the evaluated v5 file. */
export const coachPrompt = (source: string, text: string): RenderedPrompt => {
  const normalised = source.replace(/\r\n/g, "\n");
  if (createHash("sha256").update(normalised, "utf8").digest("hex") !== coachV5Sha256) throw new Error("This is not the evaluated coach v5 prompt.");
  const parts = normalised.split("at most 8.");
  if (parts.length !== 2) throw new Error("Coach v5 no longer has exactly one limit of 8 mistakes.");
  return renderPrompt(parseTemplate(parts.join(`at most ${comparedErrorCap}.`)), { explanation_language: "Vietnamese", learner_text: text });
};

const relaxedSchema = coachFeedbackSchema.extend({ errors: z.array(coachFeedbackSchema.shape.errors.element).max(comparedErrorCap) });
const decode = <Value>(value: Value): Value => {
  if (typeof value === "string") return unescapeFromPrompt(value) as Value;
  if (Array.isArray(value)) return value.map(decode) as Value;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decode(item)])) as Value;
  return value;
};

/** A coach answer in the shape the learner's screen and the evaluator use; null when it breaks the coach contract. */
export const coachResponse = (answer: string, text: string): FeedbackResponse | null => {
  let raw: unknown;
  try { raw = JSON.parse(/^\s*```(?:json)?\s*\n([\s\S]*?)\n```\s*$/.exec(answer)?.[1] ?? answer); } catch { return null; }
  const parsed = relaxedSchema.safeParse(raw);
  if (!parsed.success) return null;
  const feedback: CoachFeedback = decode(parsed.data);
  let from = 0;
  const corrections = feedback.errors.map((error, index) => {
    const next = text.indexOf(error.quote, from);
    const at = next === -1 && text.split(error.quote).length === 2 ? text.indexOf(error.quote) : next;
    if (next !== -1) from = next + error.quote.length;
    return { id: `c${index + 1}`, start: at === -1 ? null : at, end: at === -1 ? null : at + error.quote.length, quote: error.quote, corrected: error.corrected, category: "other" as const, explanation: error.explanation };
  });
  return { status: corrections.length ? "ok" : "no_errors", reviewedText: text, corrections, level: { estimate: feedback.level, reason: feedback.level_reason },
    upgrade: { targetLevel: feedback.upgrade.target_level, text: feedback.upgrade.text, lessons: feedback.upgrade.lessons }, vocabulary: [] };
};

export type FindingScore = Readonly<{ planted: number; found: number; extra: number; unlocated: number; missed: readonly string[]; extras: readonly string[] }>;
/** A mistake counts as found when a correction touches it and does not put the wrong words back. */
export const scoreFindings = (item: ComparedText, response: FeedbackResponse | null): FindingScore => {
  const given = response && "corrections" in response ? response.corrections : [];
  const touches = (correction: (typeof given)[number], error: ComparedText["errors"][number]) =>
    correction.start !== null && correction.end !== null && correction.start < error.start + error.quote.length && error.start < correction.end;
  const keepsMistake = (correction: (typeof given)[number], error: ComparedText["errors"][number]) =>
    correction.quote === correction.corrected || (correction.quote.includes(error.quote) && !error.corrected.includes(error.quote) && ` ${correction.corrected} `.includes(` ${error.quote} `));
  const found = item.errors.filter(error => given.some(correction => touches(correction, error) && !keepsMistake(correction, error)));
  const located = given.filter(correction => correction.start !== null);
  const extras = located.filter(correction => !item.errors.some(error => touches(correction, error)));
  return { planted: item.errors.length, found: found.length, extra: extras.length, unlocated: given.length - located.length,
    missed: item.errors.filter(error => !found.includes(error)).map(error => error.quote), extras: extras.map(correction => `${correction.quote} → ${correction.corrected}`) };
};
