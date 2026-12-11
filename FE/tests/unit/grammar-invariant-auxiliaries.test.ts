import { describe, expect, it } from "vitest";
import { allGrammarPoints } from "@/features/grammar/points";

// Horizontal rollout (2026-12-11): learners read "She wishes she ___ (not / say) that" as needing was/wasn't for he/she.
// Every drill in the wish, conditional and past-perfect points whose answer is had/hadn't/were/weren't must say that
// this form is the same for every subject, in all three explanation languages.
const points = ["grammar.b1.past-perfect", "grammar.b1.second-third-conditionals", "grammar.b2.mixed-conditionals", "grammar.b2.wish-if-only"];
const expected = (body: { kind: string } & Record<string, unknown>) =>
  body.kind === "gap" ? (body.accepted as string[])[0] : body.kind === "choice" ? (body.options as string[])[body.answer as number] : "";
const instances = allGrammarPoints.filter(point => points.includes(point.id)).flatMap(point =>
  point.drills.filter(drill => /^(had|hadn't|were|weren't)\b/i.test(expected(drill.item.body as never))).map(drill => ({ point: point.id, drill })));

describe("had / were explanations say they do not change with the subject", () => {
  it("finds the drills", () => expect(instances.length).toBeGreaterThanOrEqual(21));
  it.each(instances.map(({ point, drill }) => [`${point} · ${expected(drill.item.body as never)}`, drill] as const))("%s", (_, drill) => {
    const { en, vi, es } = drill.item.explanation;
    expect(en).toMatch(/every subject/);
    expect(vi).toMatch(/mọi chủ ngữ/);
    expect(es).toMatch(/todos los sujetos/);
  });
  // The user (2026-12-11): explanations give the main idea only, because wrong answers vary; don't argue against one wrong form.
  it.each(instances.map(({ point, drill }) => [`${point} · ${expected(drill.item.body as never)}`, drill] as const))("%s names no particular wrong answer", (_, drill) => {
    const { en, vi, es } = drill.item.explanation;
    expect(en).not.toMatch(/\bnot (was|wasn't)\b|\bNot \*\*/);
    expect(vi).not.toMatch(/Không dùng|không dùng was/);
    expect(es).not.toMatch(/\bNo \*\*|no was\b/);
  });
});
