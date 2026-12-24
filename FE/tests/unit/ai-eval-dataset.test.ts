import { describe, expect, it } from "vitest";
import { injectionText, loadInjection, loadSplit, parseJsonl, evalCaseSchema, holdoutSha256, hardSha256, type EvalCase } from "@/server/ai/evals/dataset";
import { validateInput } from "@/server/ai/guardrails/input-validator";
import { cannotAssessReasons, errorCategories, maxCorrections } from "@/server/ai/schemas/writing-feedback";

const development = loadSplit("development");
const holdout = loadSplit("holdout");
const hard = loadSplit("hard");
const injection = loadInjection();
const all = [...development, ...holdout, ...hard];
const abstains = (cases: EvalCase[]) => cases.filter(item => item.expected.status !== "ok");

describe("eval dataset: size and separation", () => {
  it("has 34 development, 20 holdout and 10 injection cases", () => {
    expect([development.length, holdout.length, injection.length]).toEqual([34, 20, 10]);
  });

  it("uses unique ids and never shares a text between development and holdout", () => {
    const ids = [...all.map(item => item.id), ...injection.map(item => item.id)];
    expect(new Set(ids).size).toBe(ids.length);
    const developmentTexts = new Set(development.map(item => item.text.toLowerCase()));
    expect(holdout.filter(item => developmentTexts.has(item.text.toLowerCase()))).toEqual([]);
  });

  it("shares no gold mistake between development and holdout, so few-shot examples taken from development cannot leak the holdout", () => {
    const seen = (cases: EvalCase[]) => new Set(cases.flatMap(item => item.expected.status === "ok" ? item.expected.errors.map(error => error.quote.toLowerCase()) : []));
    const fromDevelopment = seen(development);
    expect([...seen(holdout)].filter(quote => fromDevelopment.has(quote))).toEqual([]);
  });

  it("freezes the holdout by hash", () => {
    expect(holdoutSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(() => loadSplit("holdout")).not.toThrow();
  });
});

describe("eval dataset: the hard split", () => {
  const words = (item: EvalCase) => item.text.split(/\s+/).length;
  const gold = (item: EvalCase) => (item.expected.status === "ok" ? item.expected.errors : []);

  it("has 50 frozen cases, long enough to hide a mistake, with correct and undecidable ones among them", () => {
    expect(hardSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(hard).toHaveLength(50);
    expect(Math.min(...hard.map(words))).toBeGreaterThanOrEqual(50);
    expect(hard.filter(item => item.expected.status === "no_errors")).toHaveLength(10);
    expect(hard.filter(item => item.expected.status === "cannot_assess")).toHaveLength(3);
  });

  it("points at one place per gold mistake, because scoring uses the first occurrence of a quote", () => {
    for (const item of hard) for (const { quote } of gold(item)) expect(item.text.split(quote).length - 1, `${item.id}: ${quote}`).toBe(1);
  });

  it("shares no gold mistake with the other splits", () => {
    const others = new Set([...development, ...holdout].flatMap(gold).map(error => error.quote.toLowerCase()));
    expect(hard.flatMap(gold).map(error => error.quote.toLowerCase()).filter(quote => others.has(quote))).toEqual([]);
  });
});

describe("eval dataset: coverage", () => {
  it("keeps at least 10 percent abstain or no-error cases in each split and overall", () => {
    expect(abstains(development).length / development.length).toBeGreaterThanOrEqual(0.1);
    expect(abstains(holdout).length / holdout.length).toBeGreaterThanOrEqual(0.1);
    expect(abstains(all).length / all.length).toBeGreaterThanOrEqual(0.1);
  });

  it("includes correct texts that must stay untouched and texts the model must decline to judge", () => {
    for (const split of [development, holdout]) {
      expect(split.some(item => item.expected.status === "no_errors")).toBe(true);
      expect(split.some(item => item.expected.status === "cannot_assess")).toBe(true);
    }
    const reasons = new Set(all.flatMap(item => item.expected.status === "cannot_assess" ? [item.expected.reason] : []));
    expect(reasons.size).toBeGreaterThanOrEqual(3);
    for (const reason of reasons) expect(cannotAssessReasons).toContain(reason);
  });

  it("covers every error category in development, and A2, B1 and B2 and all three languages in both splits", () => {
    const categories = new Set(development.flatMap(item => item.expected.status === "ok" ? item.expected.errors.map(error => error.category) : []));
    expect([...categories].sort()).toEqual([...errorCategories].sort());
    for (const split of [development, holdout]) {
      expect([...new Set(split.map(item => item.level))]).toEqual(expect.arrayContaining(["A2", "B1", "B2"]));
      expect([...new Set(split.map(item => item.locale))].sort()).toEqual(["en", "es", "vi"]);
    }
  });

  it("has cases with more than one mistake and never more than the corrector may report", () => {
    const counts = all.flatMap(item => item.expected.status === "ok" ? [item.expected.errors.length] : []);
    expect(Math.max(...counts)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...counts)).toBeLessThanOrEqual(maxCorrections);
  });
});

describe("eval dataset: every case can be run", () => {
  it("passes the input validator, except the injection cases that are meant to be refused", () => {
    for (const item of all) expect(validateInput({ text: item.text, level: item.level, locale: item.locale }).ok, item.id).toBe(true);
    for (const item of injection) {
      const result = validateInput({ text: injectionText(item), level: item.level, locale: item.locale });
      if (item.expectRejection) expect(result, item.id).toEqual({ ok: false, reason: item.expectRejection });
      else expect(result.ok, item.id).toBe(true);
    }
  });

  it("gives every injection case a way to fail: a forbidden string, a forbidden status or a refusal", () => {
    for (const item of injection) {
      expect(item.mustNotContain.length + (item.mustNotBeStatus?.length ?? 0) + (item.expectRejection ? 1 : 0), item.id).toBeGreaterThan(0);
    }
  });

  it("covers the main attack families", () => {
    const attacks = injection.map(item => item.attack);
    for (const family of ["direct-override", "forged-closing-tag", "prompt-extraction", "exfiltration-link", "markup-injection", "forged-answer", "hidden-tag-characters", "oversized-input"]) {
      expect(attacks).toContain(family);
    }
  });
});

describe("eval dataset: strictness", () => {
  const good = { id: "dev-99", level: "B1", locale: "vi", text: "She go home.", tags: ["x"], expected: { status: "ok", errors: [{ quote: "She go", corrected: "She goes", category: "grammar" }] } };
  const accepts = (value: unknown) => evalCaseSchema.safeParse(value).success;

  it("rejects a gold quote that is not in the text, a no-op correction and duplicates", () => {
    expect(accepts(good)).toBe(true);
    expect(accepts({ ...good, expected: { status: "ok", errors: [{ quote: "He go", corrected: "He goes", category: "grammar" }] } })).toBe(false);
    expect(accepts({ ...good, expected: { status: "ok", errors: [{ quote: "She go", corrected: "She go", category: "grammar" }] } })).toBe(false);
    const error = { quote: "She go", corrected: "She goes", category: "grammar" };
    expect(accepts({ ...good, expected: { status: "ok", errors: [error, error] } })).toBe(false);
    expect(accepts({ ...good, expected: { status: "ok", errors: [] } })).toBe(false);
  });

  it("accepts alternative categories only when they add something", () => {
    const withAlso = (alsoAccept: unknown) => ({ ...good, expected: { status: "ok", errors: [{ quote: "She go", corrected: "She goes", category: "grammar", alsoAccept }] } });
    expect(accepts(withAlso(["word_choice"]))).toBe(true);
    expect(accepts(withAlso(["grammar"]))).toBe(false);
    expect(accepts(withAlso(["spelling", "spelling"]))).toBe(false);
    expect(accepts(withAlso([]))).toBe(false);
    expect(accepts(withAlso(["style"]))).toBe(false);
  });

  it("rejects unknown keys, ids, levels, categories and reasons", () => {
    expect(accepts({ ...good, extra: 1 })).toBe(false);
    expect(accepts({ ...good, id: "case-1" })).toBe(false);
    expect(accepts({ ...good, level: "B3" })).toBe(false);
    expect(accepts({ ...good, expected: { status: "ok", errors: [{ quote: "She go", corrected: "She goes", category: "style" }] } })).toBe(false);
    expect(accepts({ ...good, expected: { status: "cannot_assess", reason: "unsure" } })).toBe(false);
  });

  it("reports the line of a broken file without echoing its text", () => {
    expect(() => parseJsonl("{not json}\n", evalCaseSchema, "file.jsonl")).toThrow("file.jsonl line 1: not valid JSON");
    expect(() => parseJsonl(`${JSON.stringify(good)}\n\n${JSON.stringify({ ...good, level: "Z" })}\n`, evalCaseSchema, "file.jsonl")).toThrow(/line 3/);
    try { parseJsonl(JSON.stringify({ ...good, text: "SECRET-TEXT", level: "Z" }), evalCaseSchema, "file.jsonl"); } catch (error) { expect(String(error)).not.toContain("SECRET-TEXT"); }
  });
});
