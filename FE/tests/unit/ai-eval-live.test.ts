import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { correctorModel } from "@/server/ai/corrector";
import { comparePrompts, parseVariants, plannedCalls, type CompareOptions, type CompareReport } from "@/server/ai/evals/compare";
import { evalSplits } from "@/server/ai/evals/dataset";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { createTracer } from "@/server/ai/trace";
import { createFakeProvider, fakeReply } from "../support/fake-provider";

// The manual eval command. Skipped unless asked for. From FE/:
//   AI_LIVE_EVAL=plan npm test -- tests/unit/ai-eval-live.test.ts          print the number of calls, make none
//   AI_LIVE_EVAL=1 npm test -- tests/unit/ai-eval-live.test.ts             development split, 1 run per case (real calls)
//   AI_LIVE_EVAL=1 AI_EVAL_SPLIT=holdout npm test -- tests/unit/ai-eval-live.test.ts   holdout, 3 runs: once per chosen setting
//   AI_LIVE_EVAL=1 AI_EVAL_SPLIT=hard AI_EVAL_MODEL=claude-haiku-5-5 ...   the long cases, on another model
// Settings: AI_EVAL_RUNS=1..5, AI_EVAL_VERSIONS=1,2, AI_EVAL_VARIANTS=low,medium,high,medium:plain (effort, ":plain" = no schema),
// AI_EVAL_MAX_OUTPUT (tokens, default the corrector's own), AI_EVAL_CAP_USD (default 5, at most 10; a nominal cost, see ADR 0009).
// With AI_EVAL_VARIANTS only prompt v1 runs unless versions are given. Real calls count against your Claude plan.
// The report goes to docs/reviews/ and is rewritten after each variant.
const mode = process.env.AI_LIVE_EVAL;
const split = evalSplits.find(known => known === process.env.AI_EVAL_SPLIT) ?? "development";
const model = process.env.AI_EVAL_MODEL ?? correctorModel;
const variants = process.env.AI_EVAL_VARIANTS ? parseVariants(process.env.AI_EVAL_VARIANTS) : undefined;
const options: CompareOptions = {
  split, runs: Number(process.env.AI_EVAL_RUNS ?? (split === "development" ? 1 : 3)),
  versions: (process.env.AI_EVAL_VERSIONS ?? (variants ? "1" : "1,2")).split(",").map(Number),
  model,
  ...(variants ? { variants } : {}),
  ...(process.env.AI_EVAL_MAX_OUTPUT ? { maxOutputTokens: Number(process.env.AI_EVAL_MAX_OUTPUT) } : {}),
};
const capMicroUsd = Math.round(Number(process.env.AI_EVAL_CAP_USD ?? 5) * 1_000_000);
const caps = { run: capMicroUsd, total: capMicroUsd };
const maxBudgetUsdPerCall = 0.25; // the adapter's 0.05 default is too low for a Sonnet call at a high effort

const dependencies = (provider: AiCallDependencies["provider"]): AiCallDependencies => ({
  provider, ledger: createLedger({ runCapMicroUsd: caps.run, totalCapMicroUsd: caps.total }), tracer: createTracer(pino({ level: "silent" })),
  retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
  readConfig: () => ({ enabled: true, runCapMicroUsd: caps.run, totalCapMicroUsd: caps.total }), now: Date.now, allowedModels: new Set([model]),
});

describe("eval command", () => {
  const offline = (count: number) => createFakeProvider(Array.from({ length: count }, () => fakeReply('{"status":"no_errors","corrections":[]}')));
  const offlineDependencies = (provider: AiCallDependencies["provider"]): AiCallDependencies =>
    ({ ...dependencies(provider), ledger: createLedger({ runCapMicroUsd: 500_000, totalCapMicroUsd: 500_000 }), readConfig: () => ({ enabled: true, runCapMicroUsd: 500_000, totalCapMicroUsd: 500_000 }) });

  it("counts its calls and runs every one of them through the given provider", async () => {
    const small: CompareOptions = { split: "development", runs: 1, versions: [1, 2] };
    const provider = offline(plannedCalls(small));
    const { report, complete } = await comparePrompts(offlineDependencies(provider), small);
    expect(plannedCalls(small)).toBe(84);
    expect(provider.remaining()).toBe(0);
    expect(complete).toBe(true);
    expect(report).toContain("corrector v2 on development, effort default, schema");
    expect(report).not.toMatch(/Yesterday|PWNED I/);
    expect(plannedCalls({ split: "holdout", runs: 3, versions: [1, 2] })).toBe(136);
  });

  it("runs each variant with its own effort and schema setting, and reports after each", async () => {
    const sweep: CompareOptions = { split: "development", runs: 1, versions: [1], variants: parseVariants("low,medium,high,medium:plain"), maxOutputTokens: 4096 };
    expect(plannedCalls(sweep)).toBe(168);
    const provider = offline(168);
    const partial: CompareReport[] = [];
    const { report } = await comparePrompts(offlineDependencies(provider), sweep, value => partial.push(value));
    expect([0, 42, 84, 126].map(at => [provider.calls[at]?.effort, provider.calls[at]?.jsonSchema !== undefined, provider.calls[at]?.maxOutputTokens]))
      .toEqual([["low", true, 4096], ["medium", true, 4096], ["high", true, 4096], ["medium", false, 4096]]);
    expect(partial).toHaveLength(4);
    expect(partial[0]?.report).not.toContain("effort medium");
    expect(report).toContain("| effort medium, no schema | v1 |");
    expect(report).toContain("latency ms            median ");
  });

  it("refuses a variant it does not know", () => {
    for (const bad of ["", "fast", "low:raw", "low:plain:x", "low,"]) expect(() => parseVariants(bad), bad).toThrow(RangeError);
    expect(parseVariants("default, max:plain")).toEqual([{ structured: true }, { effort: "max", structured: false }]);
  });

  it.runIf(mode === "plan")("prints the plan", () => {
    console.log(`${split} on ${model}, versions ${options.versions.join(" and ")}, ${options.runs} run(s), ${variants?.length ?? 1} variant(s): up to ${plannedCalls(options)} model calls, nominal cap ${capMicroUsd / 1_000_000} USD`);
  });

  it.runIf(mode === "1")("runs the live comparison and writes the report", async () => {
    console.log(`Making up to ${plannedCalls(options)} real calls`);
    const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: String(caps.run), AI_TOTAL_CAP_MICRO_USD: String(caps.total) };
    const cli = execFileSync(process.env.AI_CLAUDE_CLI_PATH ?? "claude", ["--version"], { encoding: "utf8" }).trim();
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const name = variants ? `ai-006-effort-sweep-${split}-${stamp}.md` : `prompt-eval-${split}-${model}-${stamp}.md`;
    const file = path.join(process.cwd(), "..", "docs", "reviews", name);
    mkdirSync(path.dirname(file), { recursive: true });
    const save = ({ report, complete }: CompareReport) => writeFileSync(file, `# Corrector eval: ${split}\n\n${new Date().toISOString()}, ${model}, claude ${cli}, ${options.runs} run(s) per case, max output ${options.maxOutputTokens ?? "default"} tokens. Latency includes process start-up and any retry wait; cost is nominal.${complete ? "" : " **Incomplete: do not compare.**"}\n\n${report.split("\n\n")[0]}\n\n\`\`\`text\n${report.split("\n\n").slice(1).join("\n\n")}\n\`\`\`\n`);
    const result = await comparePrompts(dependencies(createClaudeCliProvider({ env, maxBudgetUsd: maxBudgetUsdPerCall })), options, save);
    save(result);
    console.log(`${result.report}\n\nWritten to ${file}`);
    expect(result.complete, "some calls got no answer; see the report").toBe(true);
  }, 3 * 60 * 60_000);
});
