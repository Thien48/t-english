import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import type { FeedbackResponse } from "@/features/writing/feedback-contract";
import { createLedger } from "@/server/ai/budget";
import { correctorModel } from "@/server/ai/corrector";
import { improve } from "@/server/ai/orchestrator/optimize";
import { RunBudget } from "@/server/ai/orchestrator/run-budget";
import { orchestratorLimits } from "@/server/ai/orchestrator/types";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";

// AI-019 (O03) one real evaluate-revise loop on a weak calibration answer, skipped unless asked for; at most 5 calls each. From FE/:
//   AI_REVISION_LIVE=s08,s36 AI_REVISION_OUT=/path/out.json npx vitest run tests/unit/ai-revision-live.test.ts
const ids = process.env.AI_REVISION_LIVE?.split(",");
it.runIf(ids)("revises weak answers with the real model", async () => {
  const cap = 500_000;
  const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: String(cap), AI_TOTAL_CAP_MICRO_USD: String(cap) };
  const provider = createClaudeCliProvider({ env });
  const samples = readFileSync(path.join(process.cwd(), "src/server/ai/evals/evaluator-samples.jsonl"), "utf8").trim().split("\n")
    .map(line => JSON.parse(line) as { id: string; learnerText: string; answer: Extract<FeedbackResponse, { reviewedText: string }> }).filter(item => ids!.includes(item.id));
  const runs = await Promise.all(samples.map(async item => {
    const budget = new RunBudget({ provider, ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: { record: () => undefined },
      retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random }, readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([correctorModel]) }, orchestratorLimits);
    const started = Date.now();
    const steps: string[] = [];
    const result = await improve(budget, correctorModel, { learnerText: item.learnerText, level: item.answer.level!.estimate, locale: "vi" }, item.answer,
      (step, phase, version, status) => { if (phase === "end") steps.push(`${step} v${version}: ${status}`); });
    return { id: item.id, ms: Date.now() - started, calls: budget.calls, costMicroUsd: budget.spent, steps, history: result.history,
      learnerText: item.learnerText, before: item.answer.upgrade, after: "upgrade" in result.response ? result.response.upgrade : null };
  }));
  writeFileSync(process.env.AI_REVISION_OUT!, `${JSON.stringify(runs, null, 1)}\n`);
  expect(runs.every(run => run.calls <= 5)).toBe(true);
}, 150_000);
