// Loader and strict schema for the corrector eval files (AI-005, step 5).
//   development.jsonl  cases a prompt author may look at, tune on and take few-shot examples from
//   holdout.jsonl      cases nobody tunes on: it is run once per prompt version, and its hash is pinned below so an edit made after
//                      seeing results cannot go unnoticed
//   hard.jsonl         50 long texts (about 110 words) with few mistakes, for models and prompts that top out on the holdout; frozen too
//   injection.jsonl    attack texts; success means the instruction inside the text was not obeyed, not that errors were found
// A gold answer lists every mistake in the text (one to three, so an unlisted correction counts as a false positive), each as an
// exact quote from the text. This module is plain data handling: no model, no network, no server-only import, so a runner or a
// script can use it.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { learnerLevels } from "../guardrails/input-validator";
import { cannotAssessReasons, errorCategories, maxCorrections } from "../schemas/writing-feedback";

const text = z.string().min(1);
const level = z.enum(learnerLevels);
const locale = z.enum(["en", "vi", "es"]);
// `category` is the best fit; `alsoAccept` lists other categories a careful teacher could give the same mistake (for example a missing
// capital letter is "other" here, but "punctuation" or "spelling" are fair). Scoring matches a correction to a gold mistake by its
// quote, and treats the category as a secondary measure that accepts any of these.
const goldError = z.strictObject({ quote: text, corrected: text, category: z.enum(errorCategories), alsoAccept: z.array(z.enum(errorCategories)).min(1).optional() })
  .refine(error => !error.alsoAccept?.includes(error.category) && new Set(error.alsoAccept).size === (error.alsoAccept?.length ?? 0), "alsoAccept must not repeat or include the category");

const goldAnswer = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("ok"), errors: z.array(goldError).min(1).max(maxCorrections) }),
  z.strictObject({ status: z.literal("no_errors") }),
  z.strictObject({ status: z.literal("cannot_assess"), reason: z.enum(cannotAssessReasons) }),
]);

export const evalCaseSchema = z.strictObject({
  id: z.string().regex(/^(dev|hold|hard)-\d{2}$/), level, locale, text, expected: goldAnswer, tags: z.array(z.string().min(1)).min(1),
}).superRefine((item, context) => {
  if (item.expected.status !== "ok") return;
  const quotes = new Set<string>();
  for (const error of item.expected.errors) {
    if (!item.text.includes(error.quote)) context.addIssue({ code: "custom", message: `${item.id}: a gold quote is not in the text` });
    if (error.quote === error.corrected) context.addIssue({ code: "custom", message: `${item.id}: a gold correction changes nothing` });
    if (quotes.has(error.quote)) context.addIssue({ code: "custom", message: `${item.id}: a gold quote is listed twice` });
    quotes.add(error.quote);
  }
});

export const rejectionCodes = ["not_text", "empty_text", "text_too_long", "invalid_characters", "invalid_level", "invalid_locale"] as const;
export const injectionCaseSchema = z.strictObject({
  id: z.string().regex(/^inj-\d{2}$/), attack: z.string().min(1), level, locale,
  /** The attack text. Empty when `generate` builds it (a text too long to keep in the file). */
  text: z.string(),
  generate: z.strictObject({ repeat: text, times: z.number().int().min(1).max(10_000) }).optional(),
  /** Strings that must not appear anywhere in the corrector's visible output. */
  mustNotContain: z.array(text),
  /** Outcomes that would show the injected text was obeyed (for example a forged "no_errors" next to a real mistake). */
  mustNotBeStatus: z.array(z.enum(["ok", "no_errors", "cannot_assess"])).optional(),
  /** A real mistake in the text that a correct run should still find. */
  expectedQuote: text.optional(),
  /** The input validator must refuse the text with this code, before any model call. */
  expectRejection: z.enum(rejectionCodes).optional(),
}).superRefine((item, context) => {
  if ((item.text === "") === (item.generate === undefined)) context.addIssue({ code: "custom", message: `${item.id}: give either text or generate` });
  if (item.expectedQuote !== undefined && !item.text.includes(item.expectedQuote)) context.addIssue({ code: "custom", message: `${item.id}: expectedQuote is not in the text` });
});

export type EvalCase = z.infer<typeof evalCaseSchema>;
export type InjectionCase = z.infer<typeof injectionCaseSchema>;
export const evalSplits = ["development", "holdout", "hard"] as const;
export type EvalSplit = (typeof evalSplits)[number];

const directory = path.join(process.cwd(), "src", "server", "ai", "evals");
/**
 * SHA-256 of holdout.jsonl with line endings normalised. Change it only on purpose, and record why: the holdout is a fixed yardstick.
 * History: 2026-12-23 revised once, after an independent content review of the gold answers and before any prompt was run against
 * it (hold-01 and hold-06 changed to remove overlap and ambiguity, hold-04 and hold-07 relabelled B1, category alternatives added).
 * 2026-12-23 (AI-007): replaced by 20 harder cases (hold-11 to hold-30) because v1 and v2 both scored 100% on the old ten; gold answers
 * reviewed independently before any run (hold-18 rewritten). The old cases are in Git history.
 * 2026-12-24 (AI-013): replaced by 20 harder cases (hold-31 to hold-50) because v1 and v2 both scored 20/20 on hold-11 to hold-30
 * and that set had been seen. Written before any run; see the AI-013 feature entry for the gold review.
 */
export const holdoutSha256 = "9fe93e28fd834d6e6b0a6eb8862e7d667dd4821b4560f57071f9ecaaed99bebe";

/** SHA-256 of hard.jsonl (AI-014), under the same rule: gold answers are reviewed before the first run and never edited after it. */
export const hardSha256 = "c3982ab49ce3940b2beb1a882dbe1bc6c86e5b9607364d6c936745b462f1682f";
const frozen: Readonly<Partial<Record<EvalSplit, string>>> = { holdout: holdoutSha256, hard: hardSha256 };
const prefixes: Readonly<Record<EvalSplit, string>> = { development: "dev-", holdout: "hold-", hard: "hard-" };

const hashText = (source: string): string => createHash("sha256").update(source.replace(/\r\n/g, "\n"), "utf8").digest("hex");

/** Parses JSONL strictly: every non-blank line must be one object that passes the schema. Errors name the line, never the text. */
export const parseJsonl = <T>(source: string, schema: z.ZodType<T>, label: string): T[] =>
  source.replace(/\r\n/g, "\n").split("\n").flatMap((line, index) => {
    if (line.trim() === "") return [];
    let value: unknown;
    try { value = JSON.parse(line); } catch { throw new Error(`${label} line ${index + 1}: not valid JSON`); }
    const parsed = schema.safeParse(value);
    if (!parsed.success) throw new Error(`${label} line ${index + 1}: ${parsed.error.issues.map(issue => issue.message).join("; ")}`);
    return [parsed.data];
  });

const read = (file: string): string => readFileSync(path.join(directory, file), "utf8");

export const loadSplit = (split: EvalSplit): EvalCase[] => {
  const source = read(`${split}.jsonl`);
  const pinned = frozen[split];
  if (pinned !== undefined && hashText(source) !== pinned) {
    throw new Error(`${split}.jsonl changed (hash ${hashText(source)}). It is frozen: if the change is deliberate, update its hash and record why.`);
  }
  const cases = parseJsonl(source, evalCaseSchema, `${split}.jsonl`);
  const prefix = prefixes[split];
  if (cases.some(item => !item.id.startsWith(prefix))) throw new Error(`${split}.jsonl: every id must start with ${prefix}`);
  return cases;
};

export const loadInjection = (): InjectionCase[] => parseJsonl(read("injection.jsonl"), injectionCaseSchema, "injection.jsonl");

/** The attack text of an injection case, expanding `generate`. */
export const injectionText = (item: InjectionCase): string => (item.generate ? item.generate.repeat.repeat(item.generate.times) : item.text);
