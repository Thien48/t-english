import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { correctorModel } from "@/server/ai/corrector";
import { comparePrompts, plannedCalls, type CompareOptions } from "@/server/ai/evals/compare";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { createTracer } from "@/server/ai/trace";
import { createFakeProvider, fakeReply } from "../support/fake-provider";

// The manual eval command. Skipped unless asked for. From FE/:
//   AI_LIVE_EVAL=plan npm test -- tests/unit/ai-eval-live.test.ts          print the number of calls, make none
//   AI_LIVE_EVAL=1 npm test -- tests/unit/ai-eval-live.test.ts             development split, 1 run per case (real calls)
//   AI_LIVE_EVAL=1 AI_EVAL_SPLIT=holdout npm test -- tests/unit/ai-eval-live.test.ts   holdout, 3 runs: once per prompt version
// Also: AI_EVAL_RUNS=1..5 and AI_EVAL_VERSIONS=1,2. Real calls count against your Claude plan. The report goes to docs/reviews/.
const mode = process.env.AI_LIVE_EVAL;
const split = process.env.AI_EVAL_SPLIT === "holdout" ? "holdout" : "development";
const options: CompareOptions = {
  split, runs: Number(process.env.AI_EVAL_RUNS ?? (split === "holdout" ? 3 : 1)),
  versions: (process.env.AI_EVAL_VERSIONS ?? "1,2").split(",").map(Number),
};
const caps = { run: 500_000, total: 500_000 }; // 0.50 USD nominal for one command

const dependencies = (provider: AiCallDependencies["provider"]): AiCallDependencies => ({
  provider, ledger: createLedger({ runCapMicroUsd: caps.run, totalCapMicroUsd: caps.total }), tracer: createTracer(pino({ level: "silent" })),
  retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
  readConfig: () => ({ enabled: true, runCapMicroUsd: caps.run, totalCapMicroUsd: caps.total }), now: Date.now, allowedModels: new Set([correctorModel]),
});

describe("eval command", () => {
  it("counts its calls and runs every one of them through the given provider", async () => {
    const small: CompareOptions = { split: "development", runs: 1, versions: [1, 2] };
    const provider = createFakeProvider(Array.from({ length: plannedCalls(small) }, () => fakeReply('{"status":"no_errors","corrections":[]}')));
    const { report, complete } = await comparePrompts(dependencies(provider), small);
    expect(plannedCalls(small)).toBe(56);
    expect(provider.remaining()).toBe(0);
    expect(complete).toBe(true);
    expect(report).toContain("corrector v2 on development");
    expect(report).not.toMatch(/Yesterday|PWNED I/);
    expect(plannedCalls({ split: "holdout", runs: 3, versions: [1, 2] })).toBe(76);
  });

  it.runIf(mode === "plan")("prints the plan", () => {
    console.log(`${split}, versions ${options.versions.join(" and ")}, ${options.runs} run(s): up to ${plannedCalls(options)} model calls`);
  });

  it.runIf(mode === "1")("runs the live comparison and writes the report", async () => {
    console.log(`Making up to ${plannedCalls(options)} real calls`);
    const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: String(caps.run), AI_TOTAL_CAP_MICRO_USD: String(caps.total) };
    const { report, complete } = await comparePrompts(dependencies(createClaudeCliProvider({ env })), options);
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const file = path.join(process.cwd(), "..", "docs", "reviews", `ai-005-prompt-eval-${split}-${stamp}.md`);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, `# Corrector prompt comparison: ${split}\n\n${new Date().toISOString()}, ${correctorModel}, ${options.runs} run(s) per case.${complete ? "" : " **Incomplete: do not compare.**"}\n\n\`\`\`text\n${report}\n\`\`\`\n`);
    console.log(`${report}\n\nWritten to ${file}`);
    expect(complete, "some calls got no answer; see the report").toBe(true);
  }, 45 * 60_000);
});
