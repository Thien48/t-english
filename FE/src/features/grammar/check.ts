import type { Drill } from "./model";

/** What the learner entered: an option index (choice/error), typed text (gap) or tile indexes (order). */
export type DrillAnswer = { kind: "index"; value: number } | { kind: "text"; value: string } | { kind: "tiles"; value: number[] };
export type DrillResult = { status: "empty" } | { status: "correct" | "incorrect"; expected: string };

/** Case, spacing and typographic apostrophes are ignored; nothing else is forgiven. */
export const normalizeAnswer = (text: string) => text.normalize("NFKC").replace(/[‘’`]/g, "'").replace(/\s+/g, " ").trim().toLowerCase().replace(/[.!?]+$/, "");

// Short and full forms are the same answer ("aren't" = "are not", "'ve been" = "have been"); "'s" and "'d" stay as typed
// because each has two meanings, and a possessive ("mother's") must keep its apostrophe.
const contractions: [RegExp, string][] = [
  [/\bwon't\b/g, "will not"], [/\bcan't\b/g, "can not"], [/\bshan't\b/g, "shall not"], [/\bcannot\b/g, "can not"],
  [/n't\b/g, " not"], [/'m\b/g, " am"], [/'re\b/g, " are"], [/'ve\b/g, " have"], [/'ll\b/g, " will"],
];
export function canonicalAnswer(text: string): string {
  let value = normalizeAnswer(text);
  for (const [pattern, replacement] of contractions) value = value.replace(pattern, replacement);
  return value.replace(/\s+/g, " ").trim();
}
/** True when two typed answers differ only in case, spacing, final punctuation, apostrophe style or short/full forms. */
export const sameAnswer = (a: string, b: string) => canonicalAnswer(a) === canonicalAnswer(b);

/** The answer shown after checking. Error-correction drills show the corrected sentence. */
export function expectedAnswer(drill: Drill): string {
  const body = drill.item.body;
  if (drill.mode === "error" && body.kind === "choice") return body.prompt;
  switch (body.kind) {
    case "choice": return body.options[body.answer];
    case "gap": return body.accepted[0];
    case "order": return body.accepted[0].join(" ");
    default: return "";
  }
}

/** Checks one drill locally; nothing is sent to a server and nothing is stored (GRAMMAR-001-AC2). */
export function checkDrill(drill: Drill, answer: DrillAnswer | undefined): DrillResult {
  const body = drill.item.body;
  const expected = expectedAnswer(drill);
  if (!answer) return { status: "empty" };
  const verdict = (right: boolean): DrillResult => ({ status: right ? "correct" : "incorrect", expected });
  switch (body.kind) {
    case "choice":
      return answer.kind === "index" ? verdict(answer.value === body.answer) : { status: "empty" };
    case "gap": {
      if (answer.kind !== "text" || !answer.value.trim()) return { status: "empty" };
      return verdict(body.accepted.some(accepted => sameAnswer(accepted, answer.value)));
    }
    case "order": {
      if (answer.kind !== "tiles" || answer.value.length < body.tokens.length) return { status: "empty" };
      const built = answer.value.map(index => body.tokens[index]).join(" ");
      return verdict(body.accepted.some(sequence => sameAnswer(sequence.join(" "), built)));
    }
    default:
      return { status: "empty" };
  }
}
