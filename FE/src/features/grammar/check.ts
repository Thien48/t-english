import type { Drill } from "./model";

/** What the learner entered: an option index (choice/error), typed text (gap) or tile indexes (order). */
export type DrillAnswer = { kind: "index"; value: number } | { kind: "text"; value: string } | { kind: "tiles"; value: number[] };
export type DrillResult = { status: "empty" } | { status: "correct" | "incorrect"; expected: string };

/** Case, spacing and typographic apostrophes are ignored; nothing else is forgiven. */
export const normalizeAnswer = (text: string) => text.normalize("NFKC").replace(/[‘’`]/g, "'").replace(/\s+/g, " ").trim().toLowerCase().replace(/[.!?]+$/, "");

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
      const given = normalizeAnswer(answer.value);
      return verdict(body.accepted.some(accepted => normalizeAnswer(accepted) === given));
    }
    case "order": {
      if (answer.kind !== "tiles" || answer.value.length < body.tokens.length) return { status: "empty" };
      const built = normalizeAnswer(answer.value.map(index => body.tokens[index]).join(" "));
      return verdict(body.accepted.some(sequence => normalizeAnswer(sequence.join(" ")) === built));
    }
    default:
      return { status: "empty" };
  }
}
