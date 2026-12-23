// Checks what a caller hands to the corrector before anything is rendered or sent (AI-005, step 4). It is the first of the
// code-enforced controls: it bounds the cost of a call, keeps hidden characters out of the prompt, and turns the interface
// language and level into values the template can rely on. A rejection names a reason and never echoes the input.

import { hasRefusedCharacters, removeStrayCharacters } from "./characters";

export const maxLearnerTextChars = 3000;
export const learnerLevels = ["A1", "A2", "B1", "B2", "C1", "C2", "unknown"] as const;
export const explanationLanguages = { en: "English", vi: "Vietnamese", es: "Spanish" } as const;

export type LearnerLevel = (typeof learnerLevels)[number];
export type Locale = keyof typeof explanationLanguages;
export type InputRejection = "not_text" | "empty_text" | "text_too_long" | "invalid_characters" | "invalid_level" | "invalid_locale";
export type CorrectorInput = Readonly<{ text: string; level: LearnerLevel; locale: Locale }>;
export type InputValidation = Readonly<{ ok: true; value: CorrectorInput }> | Readonly<{ ok: false; reason: InputRejection }>;

export const validateInput = (input: Readonly<{ text: unknown; level: unknown; locale: unknown }>): InputValidation => {
  if (typeof input.text !== "string") return { ok: false, reason: "not_text" };
  const text = removeStrayCharacters(input.text).replace(/\u0085/g, "\n").trim(); // NEL is a line break in some pasted text
  if (text.length === 0) return { ok: false, reason: "empty_text" };
  if (text.length > maxLearnerTextChars) return { ok: false, reason: "text_too_long" };
  if (hasRefusedCharacters(text)) return { ok: false, reason: "invalid_characters" };
  const level = learnerLevels.find(candidate => candidate === input.level);
  if (level === undefined) return { ok: false, reason: "invalid_level" };
  const locale = (Object.keys(explanationLanguages) as Locale[]).find(candidate => candidate === input.locale);
  if (locale === undefined) return { ok: false, reason: "invalid_locale" };
  return { ok: true, value: { text, level, locale } };
};
