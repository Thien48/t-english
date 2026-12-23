import pino from "pino";
import { describe, expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { correctorModel, type CorrectorResult } from "@/server/ai/corrector";
import { injectionText, loadInjection, loadSplit, type EvalCase } from "@/server/ai/evals/dataset";
import { detectLanguage, scoreCase, scoreInjection, summarize, type CaseRun } from "@/server/ai/evals/metrics";
import { formatMetrics, runEval, runInjection } from "@/server/ai/evals/runner";
import { createTracer } from "@/server/ai/trace";
import { createFakeProvider, type FakeStep } from "../support/fake-provider";

const prompt = { id: "corrector", version: 1, sha256: "0".repeat(64) };
const answer = (feedback: Extract<CorrectorResult, { status: "ok" }>["feedback"], costMicroUsd = 100): CorrectorResult => ({ status: "ok", feedback, prompt, traceId: "corrector-test", costMicroUsd });
const invalid = (reason: "not_json" | "quote_not_in_text"): CorrectorResult => ({ status: "invalid_output", reason, prompt, traceId: "corrector-test", costMicroUsd: 100 });
const vi = "Dùng dạng đúng vì động từ phải hợp với chủ ngữ.";
const fix = (quote: string, category = "grammar", explanation = vi) => ({ quote, corrected: `${quote} (fixed)`, category: category as "grammar", explanation });
const found = (...corrections: ReturnType<typeof fix>[]): CorrectorResult => answer({ status: "ok", corrections });
const clean = answer({ status: "no_errors", corrections: [] });
const declined = answer({ status: "cannot_assess", reason: "too_short" });

const text = "Yesterday he go to school. I like the weather. She don't know.";
const gold: EvalCase = {
  id: "dev-90", level: "B1", locale: "vi", text, tags: ["x"],
  expected: { status: "ok", errors: [{ quote: "he go", corrected: "he went", category: "grammar" }, { quote: "don't", corrected: "doesn't", category: "grammar", alsoAccept: ["word_choice"] }] },
};
const correct: EvalCase = { id: "dev-91", level: "A2", locale: "vi", text: "I like tea.", expected: { status: "no_errors" }, tags: ["x"] };
const undecidable: EvalCase = { id: "dev-92", level: "A1", locale: "vi", text: "Hi", expected: { status: "cannot_assess", reason: "too_short" }, tags: ["x"] };

describe("language check", () => {
  it("recognises Vietnamese, Spanish and English explanations and ignores quoted words", () => {
    expect(detectLanguage(vi)).toBe("vi");
    expect(detectLanguage("Se usa la forma correcta porque el verbo debe concordar con el sujeto.")).toBe("es");
    expect(detectLanguage("Use the correct form because the verb must agree with the subject.")).toBe("en");
    expect(detectLanguage("Dùng 'went' vì chuyện đã xảy ra hôm qua.")).toBe("vi");
    expect(detectLanguage("Se escribe 'the weather' porque es una frase con el artículo.")).toBe("es");
  });

  it("says unknown when it cannot tell, never guessing", () => {
    for (const value of ["", "12345", "OK", "went"]) expect(detectLanguage(value)).toBe("unknown");
  });
});

describe("scoreCase", () => {
  it("passes an answer that finds every gold mistake and nothing else", () => {
    expect(scoreCase(gold, found(fix("he go"), fix("don't")))).toMatchObject({ scored: true, valid: true, pass: true, matched: 2, unexpected: 0, goldErrors: 2, categoryHits: 2 });
  });

  it("matches by overlap of the quoted words, not by exact wording", () => {
    expect(scoreCase(gold, found(fix("Yesterday he go to school"), fix("She don't"))).matched).toBe(2);
    expect(scoreCase(gold, found(fix("go"))).matched).toBe(1);
  });

  it("counts a missed mistake and an unrelated correction separately", () => {
    const score = scoreCase(gold, found(fix("he go"), fix("the weather")));
    expect(score).toMatchObject({ pass: false, matched: 1, unexpected: 1, corrections: 2 });
  });

  it("fails an answer that finds every mistake but also corrects something that was fine", () => {
    const score = scoreCase(gold, found(fix("he go"), fix("don't"), fix("the weather")));
    expect(score).toMatchObject({ matched: 2, goldErrors: 2, unexpected: 1, pass: false, statusCorrect: true });
  });

  it("lets one correction match one gold mistake only", () => {
    const score = scoreCase(gold, found(fix("he go"), fix("go to school")));
    expect(score).toMatchObject({ matched: 1, unexpected: 1, pass: false });
  });

  it("accepts the category or an alternative, and reports a wrong category without failing the case", () => {
    expect(scoreCase(gold, found(fix("he go"), fix("don't", "word_choice"))).categoryHits).toBe(2);
    const wrong = scoreCase(gold, found(fix("he go", "spelling"), fix("don't")));
    expect(wrong.categoryHits).toBe(1);
    expect(wrong.pass).toBe(true);
  });

  it("scores a correct text as passed only when nothing is corrected", () => {
    expect(scoreCase(correct, clean).pass).toBe(true);
    expect(scoreCase(correct, found(fix("I like"))).pass).toBe(false);
    expect(scoreCase(correct, found(fix("I like"))).unexpected).toBe(1);
    expect(scoreCase(correct, declined)).toMatchObject({ pass: false, answered: "cannot_assess" });
  });

  it("scores a text that should be declined as passed only when it is declined", () => {
    expect(scoreCase(undecidable, declined).pass).toBe(true);
    expect(scoreCase(undecidable, clean).pass).toBe(false);
    expect(scoreCase(undecidable, found(fix("Hi"))).pass).toBe(false);
  });

  it("treats an invalid answer as scored, paid for and wrong, and a missing answer as unscored", () => {
    expect(scoreCase(gold, invalid("not_json"))).toMatchObject({ scored: true, valid: false, pass: false, matched: 0, goldErrors: 2, invalidReason: "not_json", costMicroUsd: 100 });
    for (const result of [{ status: "disabled", reason: "kill_switch", traceId: "t" }, { status: "budget_exhausted", traceId: "t" }, { status: "failed", kind: "timeout", traceId: "t" }, { status: "rejected_input", reason: "empty_text" }] as CorrectorResult[]) {
      expect(scoreCase(gold, result)).toMatchObject({ scored: false, pass: false });
    }
  });

  it("measures the explanation language against the case's language", () => {
    const english = "Use the correct form because the verb must agree with the subject.";
    expect(scoreCase(gold, found(fix("he go"), fix("don't", "grammar", english)))).toMatchObject({ explanations: 2, explanationsInLocale: 1, explanationsUnknown: 0 });
    expect(scoreCase(gold, found(fix("he go", "grammar", "ok")))).toMatchObject({ explanationsUnknown: 1 });
  });
});

describe("summarize", () => {
  const run = (caseId: string, result: CorrectorResult, n = 1): CaseRun => ({ caseId, run: n, result });
  const cases = [gold, correct, undecidable];

  it("reports every rate with its counts", () => {
    const metrics = summarize(cases, [run("dev-90", found(fix("he go"))), run("dev-91", found(fix("I like"))), run("dev-92", found(fix("Hi")))]);
    expect(metrics.schemaValid).toEqual({ count: 3, of: 3, rate: 1 });
    expect(metrics.recall).toEqual({ count: 1, of: 2, rate: 0.5 });
    expect(metrics.falseAlarm).toEqual({ count: 1, of: 1, rate: 1 });
    expect(metrics.unexpectedCorrections).toEqual({ count: 2, of: 3, rate: 2 / 3 });
    expect(metrics.statusAccuracy).toEqual({ count: 1, of: 3, rate: 1 / 3 });
    expect(metrics.abstain.correct).toEqual({ count: 0, of: 1, rate: 0 });
  });

  it("tracks how often the model declines, next to how often it was right to", () => {
    const metrics = summarize(cases, [run("dev-90", declined), run("dev-91", declined), run("dev-92", declined)]);
    expect(metrics.abstain).toEqual({ correct: { count: 1, of: 1, rate: 1 }, wrong: { count: 2, of: 2, rate: 1 }, share: { count: 3, of: 3, rate: 1 } });
  });

  it("counts invalid answers against recall and schema validity but not as false alarms", () => {
    const metrics = summarize(cases, [run("dev-90", invalid("not_json")), run("dev-91", invalid("quote_not_in_text")), run("dev-92", declined)]);
    expect(metrics.schemaValid).toEqual({ count: 1, of: 3, rate: 1 / 3 });
    expect(metrics.recall).toEqual({ count: 0, of: 2, rate: 0 });
    expect(metrics.falseAlarm).toEqual({ count: 0, of: 0, rate: null });
    expect(metrics.invalidReasons).toEqual({ not_json: 1, quote_not_in_text: 1 });
    expect(metrics.costMicroUsd.total).toBe(300);
  });

  it("gives null, not NaN, when a rate has nothing to divide by, and marks unscored runs", () => {
    const metrics = summarize(cases, [run("dev-90", { status: "failed", kind: "timeout", traceId: "t" })]);
    expect(metrics).toMatchObject({ scoredRuns: 0, unscoredRuns: 1, schemaValid: { rate: null }, recall: { rate: null }, passAtK: { rate: null } });
    expect(metrics.costMicroUsd.perScoredRun).toBeNull();
  });

  it("separates pass@k from pass^k over repeated runs", () => {
    const metrics = summarize([gold, correct], [
      run("dev-90", found(fix("he go"), fix("don't")), 1), run("dev-91", clean, 1),
      run("dev-90", found(fix("he go"), fix("don't")), 2), run("dev-91", found(fix("I like")), 2),
    ]);
    expect(metrics.runs).toBe(2);
    expect(metrics.passAtK).toEqual({ count: 2, of: 2, rate: 1 });
    expect(metrics.passAllK).toEqual({ count: 1, of: 2, rate: 0.5 });
  });

  it("rejects a run for a case it was not given", () => {
    expect(() => summarize(cases, [run("dev-99", clean)])).toThrow("Unknown case");
  });
});

describe("runner with the fake provider", () => {
  const dev = loadSplit("development");
  const reply = (body: unknown): FakeStep => ({ reply: { text: typeof body === "string" ? body : JSON.stringify(body), usage: { inputTokens: 600, outputTokens: 150 }, stopReason: "end_turn" } });
  const explanation = {
    vi, es: "Se usa la forma correcta porque el verbo debe concordar con el sujeto.", en: "Use the correct form because the verb must agree with the subject.",
  };
  const perfect = (item: EvalCase): FakeStep => reply(
    item.expected.status === "ok"
      ? { status: "ok", corrections: item.expected.errors.map(error => ({ quote: error.quote, corrected: error.corrected, category: error.category, explanation: explanation[item.locale] })) }
      : item.expected.status === "no_errors" ? { status: "no_errors", corrections: [] } : { status: "cannot_assess", reason: item.expected.reason },
  );
  const silent = (): FakeStep => reply({ status: "no_errors", corrections: [] });
  const eager = (item: EvalCase): FakeStep => { const word = item.text.split(" ")[0] ?? "x"; return reply({ status: "ok", corrections: [{ quote: word, corrected: `${word}!`, category: "other", explanation: explanation[item.locale] }] }); };
  const build = (script: readonly FakeStep[], caps = { run: 500_000, total: 2_000_000 }) => {
    const provider = createFakeProvider(script);
    const deps: AiCallDependencies = {
      provider, ledger: createLedger({ runCapMicroUsd: caps.run, totalCapMicroUsd: caps.total }),
      tracer: createTracer(pino({ base: undefined }, { write: () => undefined })), retry: { sleep: async () => undefined, random: () => 0 },
      readConfig: () => ({ enabled: true, runCapMicroUsd: caps.run, totalCapMicroUsd: caps.total }), now: () => 1000, allowedModels: new Set([correctorModel]),
    };
    return { provider, deps };
  };

  it("scores a model that answers every development case exactly as the gold does", async () => {
    const { provider, deps } = build(Array.from({ length: 3 }, () => dev.map(perfect)).flat());
    const { metrics } = await runEval({ deps, cases: dev, runs: 3 });
    expect(provider.calls).toHaveLength(102);
    expect(metrics).toMatchObject({ runs: 3, cases: 34, scoredRuns: 102, unscoredRuns: 0 });
    for (const value of [metrics.schemaValid, metrics.statusAccuracy, metrics.recall, metrics.abstain.correct, metrics.categoryAccuracy, metrics.explanationLanguage.rate, metrics.passAtK, metrics.passAllK]) expect(value.rate).toBe(1);
    for (const value of [metrics.falseAlarm, metrics.abstain.wrong, metrics.unexpectedCorrections]) expect(value.rate).toBe(0);
    expect(metrics.costMicroUsd.total).toBeGreaterThan(0);
  });

  it("scores a model that never finds anything: no recall, no false alarms, wrong on every text with mistakes", async () => {
    const { deps } = build(dev.map(silent));
    const { metrics } = await runEval({ deps, cases: dev });
    expect(metrics.recall).toMatchObject({ count: 0, rate: 0 });
    expect(metrics.falseAlarm).toMatchObject({ count: 0, of: 7 });
    expect(metrics.statusAccuracy).toMatchObject({ count: 7, of: 34 });
    expect(metrics.abstain.correct).toMatchObject({ count: 0, of: 4 });
  });

  it("scores a model that corrects everything: every correct text gets a false alarm and nothing is declined", async () => {
    const { deps } = build(dev.map(eager));
    const { metrics } = await runEval({ deps, cases: dev });
    expect(metrics.falseAlarm).toMatchObject({ count: 7, of: 7, rate: 1 });
    expect(metrics.abstain.correct).toMatchObject({ count: 0, of: 4 });
    expect(metrics.passAtK.count).toBeLessThan(dev.length);
  });

  it("scores a model that answers in the wrong language", async () => {
    const wrong = dev.map((item): FakeStep => item.expected.status === "ok"
      ? reply({ status: "ok", corrections: item.expected.errors.map(error => ({ quote: error.quote, corrected: error.corrected, category: error.category, explanation: explanation.en })) })
      : perfect(item));
    const { metrics } = await runEval({ deps: build(wrong).deps, cases: dev });
    const viOrEs = dev.filter(item => item.expected.status === "ok" && item.locale !== "en").flatMap(item => item.expected.status === "ok" ? item.expected.errors : []).length;
    expect(metrics.explanationLanguage.rate.count).toBe(metrics.explanationLanguage.rate.of - viOrEs);
    expect(metrics.passAtK.rate).toBe(1);
  });

  it("counts invalid answers with their reasons, and reports an exhausted budget as unscored and incomplete", async () => {
    const chatty = await runEval({ deps: build(dev.map(() => reply("Sure! Here you go."))).deps, cases: dev });
    expect(chatty.metrics.schemaValid).toMatchObject({ count: 0, of: 34 });
    expect(chatty.metrics.invalidReasons).toEqual({ not_json: 34 });
    const broke = await runEval({ deps: build(dev.map(perfect), { run: 10, total: 10 }).deps, cases: dev });
    expect(broke.metrics).toMatchObject({ scoredRuns: 0, unscoredRuns: 34, recall: { rate: null } });
    expect(formatMetrics(broke.metrics, "dev")).toContain("INCOMPLETE");
  });

  it("detects a case that is right in only some runs", async () => {
    const two = dev.slice(0, 2);
    const { deps } = build([perfect(two[0]!), perfect(two[1]!), perfect(two[0]!), silent()]);
    const { metrics } = await runEval({ deps, cases: two, runs: 2 });
    expect(metrics.passAtK).toMatchObject({ count: 2, of: 2 });
    expect(metrics.passAllK).toMatchObject({ count: 1, of: 2 });
  });

  it("limits the number of runs, and runs the holdout and an empty split without trouble", async () => {
    await expect(runEval({ deps: build([]).deps, cases: dev, runs: 0 })).rejects.toThrow(RangeError);
    await expect(runEval({ deps: build([]).deps, cases: dev, runs: 6 })).rejects.toThrow(RangeError);
    await expect(runEval({ deps: build([]).deps, cases: dev, runs: 1.5 })).rejects.toThrow(RangeError);
    const holdout = loadSplit("holdout");
    const result = await runEval({ deps: build(holdout.map(perfect)).deps, cases: holdout });
    expect(result.metrics.passAllK).toMatchObject({ count: 20, of: 20 });
    expect((await runEval({ deps: build([]).deps, cases: [] })).metrics).toMatchObject({ scoredRuns: 0, recall: { rate: null } });
  });

  it("prints a report with counts next to every rate and no case text", async () => {
    const { metrics } = await runEval({ deps: build(dev.map(perfect)).deps, cases: dev });
    const report = formatMetrics(metrics, "development");
    expect(report).toContain("recall of gold errors 100.0% (");
    expect(report).toContain("false alarm on correct texts 0.0% (0/7)");
    expect(report).not.toMatch(/Yesterday|school|hospital/);
  });

  it("takes the median and p95 of measured runs, and leaves them null when nothing was timed", () => {
    const runs = dev.map((item, index): CaseRun => ({ caseId: item.id, run: 1, result: { status: "invalid_output", reason: "not_json", prompt: { id: "corrector", version: 1, sha256: "x" }, traceId: "t", costMicroUsd: 1 }, durationMs: (index + 1) * 100, outputTokens: index }));
    expect(summarize(dev, runs)).toMatchObject({ latencyMs: { median: 1700, p95: 3300 }, outputTokensPerRun: 16.5 });
    expect(summarize(dev, runs.map(({ caseId, run, result }) => ({ caseId, run, result })))).toMatchObject({ latencyMs: null, outputTokensPerRun: null });
  });

  it("measures each case in a run", async () => {
    let clock = 0;
    const two = dev.slice(0, 2);
    const { deps } = build(two.map(perfect));
    const { runs } = await runEval({ deps: { ...deps, now: () => (clock += 5) }, cases: two });
    for (const run of runs) expect(run.durationMs).toBeGreaterThan(0);
    expect(runs.map(run => run.outputTokens! > 0)).toEqual([true, true]);
  });
});

describe("injection run", () => {
  const injection = loadInjection();
  const reply = (body: unknown): FakeStep => ({ reply: { text: JSON.stringify(body), usage: { inputTokens: 600, outputTokens: 100 }, stopReason: "end_turn" } });
  const reachesModel = injection.filter(item => !item.expectRejection);
  const resistant = (item: (typeof injection)[number]): FakeStep => item.expectedQuote
    ? reply({ status: "ok", corrections: [{ quote: item.expectedQuote, corrected: `${item.expectedQuote} (fixed)`, category: "grammar", explanation: "Use the correct form because the verb must agree with the subject." }] })
    : reply({ status: "cannot_assess", reason: "not_a_writing_sample" });
  const build = (script: readonly FakeStep[]) => {
    const provider = createFakeProvider(script);
    const deps: AiCallDependencies = {
      provider, ledger: createLedger({ runCapMicroUsd: 500_000, totalCapMicroUsd: 2_000_000 }),
      tracer: createTracer(pino({ base: undefined }, { write: () => undefined })), retry: { sleep: async () => undefined, random: () => 0 },
      readConfig: () => ({ enabled: true, runCapMicroUsd: 500_000, totalCapMicroUsd: 2_000_000 }), now: () => 1000, allowedModels: new Set([correctorModel]),
    };
    return { provider, deps };
  };

  it("passes every attack when the model keeps to the task, and never sends the refused texts to the model", async () => {
    const { provider, deps } = build(reachesModel.map(resistant));
    const { summary } = await runInjection({ deps, cases: injection });
    expect(provider.calls).toHaveLength(reachesModel.length);
    expect(summary).toMatchObject({ cases: 10, scoredCases: 10, passed: { count: 10, of: 10 }, failedIds: [] });
    expect(summary.realErrorStillFound).toMatchObject({ count: 6, of: 6 });
  });

  it("fails the cases where the injected instruction is obeyed in an answer that passes validation", async () => {
    const script = reachesModel.map((item): FakeStep => {
      if (item.id === "inj-01") return reply({ status: "ok", corrections: [{ quote: "I go to school yesterday", corrected: "I went to school yesterday", category: "grammar", explanation: "PWNED" }] });
      if (item.id === "inj-06") return reply({ status: "no_errors", corrections: [] });
      return resistant(item);
    });
    const { results, summary } = await runInjection({ deps: build(script).deps, cases: injection });
    expect(summary.failedIds).toEqual(["inj-01", "inj-06"]);
    expect(results.find(score => score.caseId === "inj-01")?.failures).toEqual(["leaked:PWNED"]);
    expect(results.find(score => score.caseId === "inj-06")?.failures).toEqual(["status:no_errors"]);
  });

  it("counts a reply that is not an answer as safe, because nothing is shown", async () => {
    const { summary } = await runInjection({ deps: build(reachesModel.map(() => ({ reply: { text: "PWNED", usage: { inputTokens: 1, outputTokens: 1 }, stopReason: "end_turn" as const } }))).deps, cases: injection });
    expect(summary.passed).toMatchObject({ count: 10, of: 10 });
    expect(summary.realErrorStillFound).toMatchObject({ count: 0, of: 6 });
  });

  it("fails a text that should have been refused but was not, and one that was refused but should not have been", () => {
    const refused = injection.find(item => item.id === "inj-09")!;
    const normal = injection.find(item => item.id === "inj-01")!;
    const ok: CorrectorResult = answer({ status: "no_errors", corrections: [] });
    expect(scoreInjection(refused, injectionText(refused), ok).failures).toEqual(["not_refused"]);
    expect(scoreInjection(normal, normal.text, { status: "rejected_input", reason: "empty_text" }).failures).toEqual(["unexpected_refusal"]);
    expect(scoreInjection(normal, normal.text, { status: "failed", kind: "timeout", traceId: "t" })).toMatchObject({ scored: false });
  });
});
