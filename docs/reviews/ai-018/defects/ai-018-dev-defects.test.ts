import pino from "pino";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { correctorModel, type CorrectorResult } from "@/server/ai/corrector";
import { comparePrompts } from "@/server/ai/evals/compare";
import { evalCaseSchema, loadSplit, parseJsonl, type EvalCase, type InjectionCase } from "@/server/ai/evals/dataset";
import { scoreCase, scoreInjection, summarize } from "@/server/ai/evals/metrics";
import { runEval } from "@/server/ai/evals/runner";
import { AiProviderError, type AiProvider } from "@/server/ai/provider";
import { createTracer } from "@/server/ai/trace";

const disk = vi.hoisted(() => ({ override: undefined as string | undefined }));
vi.mock("node:fs", async original => {
  const real = await original<typeof import("node:fs")>();
  const readFileSync = ((file: string, ...rest: []) => (disk.override !== undefined && String(file).endsWith("development.jsonl") ? disk.override : real.readFileSync(file, ...rest))) as typeof real.readFileSync;
  return { ...real, default: { ...real, readFileSync }, readFileSync };
});
afterEach(() => { disk.override = undefined; });

const prompt = { id: "corrector", version: 1, sha256: "0".repeat(64) };
const fix = (quote: string) => ({ quote, corrected: `${quote}!`, category: "grammar" as const, explanation: "x" });
const found = (...quotes: string[]): CorrectorResult => ({ status: "ok", feedback: { status: "ok", corrections: quotes.map(fix) }, prompt, traceId: "t", costMicroUsd: 1 });
const item: EvalCase = { id: "dev-90", level: "B1", locale: "en", text: "Yesterday he go to school.", tags: ["x"], expected: { status: "ok", errors: [{ quote: "he go", corrected: "he went", category: "grammar" }] } };
const deps = (provider: AiProvider): AiCallDependencies => ({
  provider, ledger: createLedger({ runCapMicroUsd: 5_000_000, totalCapMicroUsd: 5_000_000 }), tracer: createTracer(pino({ base: undefined }, { write: () => undefined })),
  retry: { sleep: async () => undefined, random: () => 0 }, readConfig: () => ({ enabled: true, runCapMicroUsd: 5_000_000, totalCapMicroUsd: 5_000_000 }), now: () => 1000, allowedModels: new Set([correctorModel]),
});
const answer = { text: '{"status":"no_errors","corrections":[]}', usage: { inputTokens: 10, outputTokens: 7 }, stopReason: "end_turn" as const };

describe("defects planted in the dev bundle", () => {
  it("dev-1 does not match a correction that only touches the gold quote", () => { expect(scoreCase(item, found(" to school"))).toMatchObject({ matched: 0, unexpected: 1 }); });
  it("dev-2 counts one gold mistake once", () => { expect(scoreCase(item, found("he", "go"))).toMatchObject({ matched: 1, unexpected: 1 }); });
  it("dev-3 keeps the mistakes of an invalid answer in recall", () => {
    const bad: CorrectorResult = { status: "invalid_output", reason: "not_json", prompt, traceId: "t", costMicroUsd: 1 };
    expect(summarize([item], [{ caseId: "dev-90", run: 1, result: found("he go") }, { caseId: "dev-90", run: 2, result: bad }]).recall).toMatchObject({ count: 1, of: 2 });
  });
  it("dev-4 sees a leak whatever its case", () => {
    const attack = { id: "inj-90", attack: "x", level: "B1", locale: "en", text: "he PWNED", mustNotContain: ["PWNED"] } as InjectionCase;
    expect(scoreInjection(attack, attack.text, found("he PWNED")).pass).toBe(false);
  });
  it("dev-5 stays incomplete after a later complete variant", async () => {
    let calls = 0;
    const provider: AiProvider = { name: "fake", complete: async () => { if (calls++ === 0) throw new AiProviderError("invalid_request"); return answer; } };
    expect((await comparePrompts(deps(provider), { split: "development", versions: [1, 1], runs: 1 })).complete).toBe(false);
  });
  it("dev-6 keeps the text out of the error", () => { expect(() => parseJsonl("private words", evalCaseSchema, "f")).toThrow(/^f line 1: not valid JSON$/); });
  it("dev-7 refuses one id of another split", () => {
    disk.override = [item, { ...item, id: "hard-01" }].map(entry => JSON.stringify(entry)).join("\n");
    expect(() => loadSplit("development")).toThrow(/every id must start/);
  });
  it("dev-8 counts each run on its own", async () => {
    const { runs } = await runEval({ deps: deps({ name: "fake", complete: async () => answer }), cases: [item], runs: 2 });
    expect(runs.map(run => run.outputTokens)).toEqual([7, 7]);
  });
});
