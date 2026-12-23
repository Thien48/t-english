// Contract for the Corrector's answer (D1 of docs/AI-Feedback-Coach-15-Day-Plan.md). The model must return JSON of exactly this
// shape. The schema proves the SHAPE only; rules that need the learner's text (the quote really appears in it, the correction
// differs from the quote, the explanation is in the UI language) live in the output validator, so nothing is checked twice.
import { z } from "zod";

// Shared with the prompt and the validators so the limits cannot drift apart.
// At most three corrections per answer: more overloads a learner, so the model must pick the most important errors.
export const maxCorrections = 3;
export const maxQuoteChars = 200;
export const maxCorrectedChars = 400;
export const maxExplanationChars = 300;

export const errorCategories = ["grammar", "word_choice", "spelling", "punctuation", "word_order", "other"] as const;
// Why the model declined to judge. This is the escape hatch: without it a model asked to find errors will invent some.
export const cannotAssessReasons = ["too_short", "not_english", "not_a_writing_sample", "unreadable"] as const;

const text = (max: number) => z.string().trim().min(1).max(max);

export const correctionSchema = z.strictObject({
  /** Exact words from the learner's text that contain the error (quote-first: a quote that is not in the text is rejected later). */
  quote: text(maxQuoteChars),
  corrected: text(maxCorrectedChars),
  category: z.enum(errorCategories),
  /** Short reason in the learner's interface language: why the quote is wrong, then why the correction is right. */
  explanation: text(maxExplanationChars),
});

// Every variant has a `status` so a consumer can switch on it. Unknown keys are rejected: a model that was steered into adding
// fields (for example by text inside the learner's writing) fails validation instead of passing them downstream.
export const writingFeedbackSchema = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("ok"), corrections: z.array(correctionSchema).min(1).max(maxCorrections) }),
  z.strictObject({ status: z.literal("no_errors"), corrections: z.array(correctionSchema).length(0) }),
  z.strictObject({ status: z.literal("cannot_assess"), reason: z.enum(cannotAssessReasons) }),
]);

// The schema sent to the model at call time (PE12). The API refuses a `oneOf` at the top, so this is one flat object built from the
// same parts; which fields go with which status, and every business rule, is still checked by writingFeedbackSchema and the
// output validator. Keys that do not fit the status are therefore possible here and rejected there.
const flatFeedbackSchema = z.strictObject({
  status: z.enum(writingFeedbackSchema.options.map(option => option.shape.status.value)),
  corrections: z.array(correctionSchema).max(maxCorrections).optional(),
  reason: z.enum(cannotAssessReasons).optional(),
});
export const writingFeedbackJsonSchema: Readonly<Record<string, unknown>> = (() => {
  const schema: Record<string, unknown> = { ...z.toJSONSchema(flatFeedbackSchema) };
  delete schema.$schema;
  return schema;
})();

export type Correction = z.infer<typeof correctionSchema>;
export type WritingFeedback = z.infer<typeof writingFeedbackSchema>;
