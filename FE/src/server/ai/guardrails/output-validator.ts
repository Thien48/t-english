// Turns the Corrector's raw text into a checked WritingFeedback, or a rejection reason (D1 of the AI Feedback Coach plan).
// This is where the code-enforced controls live: the model's answer is untrusted input until it passes every step below.
//   1. it is pure JSON (optionally one fenced block), not prose with JSON hidden inside
//   2. it matches the schema (shape only: schemas/writing-feedback.ts)
//   3. each quote really appears in the learner's text (quote-first: a quote that is not there is a hallucination)
//   4. each correction changes something, and no quote is repeated
//   5. the visible text has no hidden characters, and no known form of link or markup the quoted phrase did not have
// A rejection names a reason code and the index of the correction, never the model's text, so logs stay free of content.
import { hasHiddenCharacters, removeInvisibleCharacters } from "./characters";
import { addsLinkOrMarkup, hasLinkOrMarkup } from "./links";
import { writingFeedbackSchema, type WritingFeedback } from "../schemas/writing-feedback";

export const rejectionReasons = ["too_long", "not_json", "schema_invalid", "quote_not_in_text", "no_change", "duplicate_quote", "unsafe_content"] as const;
export type OutputRejection = (typeof rejectionReasons)[number];
export type OutputValidation =
  | Readonly<{ ok: true; feedback: WritingFeedback }>
  | Readonly<{ ok: false; reason: OutputRejection; correctionIndex?: number }>;

// A valid answer is at most three short corrections; anything far larger is not one.
export const maxRawOutputChars = 20_000;

// Compare text the way a learner sees it: Unicode composition, straight quotes, collapsed whitespace. Case stays significant,
// because "i" to "I" is a real correction.
const straighten = (value: string): string => value.normalize("NFC").replace(/[‘’′]/g, "'").replace(/[“”]/g, '"');
const normalize = (value: string): string => straighten(value).replace(/\s+/g, " ").trim();

// Accept the whole reply as JSON, or exactly one fenced block. Looking for the first "{" inside prose would let text the model
// copied from the learner's writing be parsed as if the model had said it.
const fenced = /^```(?:json)?[ \t]*\r?\n([\s\S]*?)\r?\n?```$/i;
const extractJson = (raw: string): unknown => {
  const trimmed = raw.trim();
  const body = trimmed.startsWith("```") ? fenced.exec(trimmed)?.[1] : trimmed;
  if (body === undefined) return undefined;
  try { return JSON.parse(body) as unknown; } catch { return undefined; }
};

export const validateWritingFeedback = (raw: string, learnerText: string): OutputValidation => {
  if (raw.length > maxRawOutputChars) return { ok: false, reason: "too_long" };
  const json = extractJson(raw);
  if (json === undefined) return { ok: false, reason: "not_json" };
  const parsed = writingFeedbackSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "schema_invalid" };
  const feedback = parsed.data;
  if (feedback.status !== "ok") return { ok: true, feedback };

  const text = normalize(learnerText);
  const seen = new Set<string>();
  for (const [index, correction] of feedback.corrections.entries()) {
    const unsafe = { ok: false, reason: "unsafe_content", correctionIndex: index } as const;
    if ([correction.quote, correction.corrected, correction.explanation].some(hasHiddenCharacters)) return unsafe;
    const quote = normalize(correction.quote);
    if (!text.includes(quote)) return { ok: false, reason: "quote_not_in_text", correctionIndex: index };
    if (removeInvisibleCharacters(quote) === removeInvisibleCharacters(normalize(correction.corrected))) return { ok: false, reason: "no_change", correctionIndex: index };
    if (seen.has(quote)) return { ok: false, reason: "duplicate_quote", correctionIndex: index };
    seen.add(quote);
    // Links and markup the model was steered into adding: none in an explanation, and a correction may only keep the quoted ones.
    if (hasLinkOrMarkup(correction.explanation) || addsLinkOrMarkup(straighten(correction.quote), straighten(correction.corrected))) return unsafe;
  }
  return { ok: true, feedback };
};
