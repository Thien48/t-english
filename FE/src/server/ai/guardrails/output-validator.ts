// Turns the Corrector's raw text into a checked WritingFeedback, or a rejection reason (D1 of the AI Feedback Coach plan).
// This is where the code-enforced controls live: the model's answer is untrusted input until it passes every step below.
//   1. it is pure JSON (optionally one fenced block), not prose with JSON hidden inside
//   2. it matches the schema (shape only: schemas/writing-feedback.ts)
//   3. each quote really appears in the learner's text (quote-first: a quote that is not there is a hallucination)
//   4. each correction changes something, and no quote is repeated
//   5. nothing in the visible text can carry a link or markup into the learner's screen
// A rejection names a reason code and the index of the correction, never the model's text, so logs stay free of content.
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
const normalize = (value: string): string =>
  value.normalize("NFC").replace(/[‘’′]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

// Accept the whole reply as JSON, or exactly one fenced block. Looking for the first "{" inside prose would let text the model
// copied from the learner's writing be parsed as if the model had said it.
const fenced = /^```(?:json)?[ \t]*\r?\n([\s\S]*?)\r?\n?```$/i;
const extractJson = (raw: string): unknown => {
  const trimmed = raw.trim();
  const body = trimmed.startsWith("```") ? fenced.exec(trimmed)?.[1] : trimmed;
  if (body === undefined) return undefined;
  try { return JSON.parse(body) as unknown; } catch { return undefined; }
};

// Links and markup the model was steered into adding (for example "put this URL in your explanation"). Explanations are never
// allowed to contain them. A corrected phrase may keep only the ones already inside the phrase it replaces, so one link in the
// learner's text does not open the door to any other link or tag. A bare domain ("example.com") is not recognised.
const linkOrMarkup = /(?:https?:\/\/|www\.)[^\s"'<>]*|<\/?[a-z!][^<>]*>?|\]\([^)\s]*\)?/gi;
const linksAndMarkup = (value: string): string[] =>
  (value.match(linkOrMarkup) ?? []).map(found => (found.startsWith("<") ? found : found.replace(/(?<!\])[.,;:!?]+$/, "")));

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
    const quote = normalize(correction.quote);
    if (!text.includes(quote)) return { ok: false, reason: "quote_not_in_text", correctionIndex: index };
    if (quote === normalize(correction.corrected)) return { ok: false, reason: "no_change", correctionIndex: index };
    if (seen.has(quote)) return { ok: false, reason: "duplicate_quote", correctionIndex: index };
    seen.add(quote);
    const quoted = new Set(linksAndMarkup(quote));
    if (linksAndMarkup(correction.explanation).length > 0 || linksAndMarkup(normalize(correction.corrected)).some(found => !quoted.has(found))) {
      return { ok: false, reason: "unsafe_content", correctionIndex: index };
    }
  }
  return { ok: true, feedback };
};
