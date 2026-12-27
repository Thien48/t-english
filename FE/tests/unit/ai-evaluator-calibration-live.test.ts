import { appendFileSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import type { FeedbackResponse } from "@/features/writing/feedback-contract";
import { createLedger } from "@/server/ai/budget";
import { correctorModel } from "@/server/ai/corrector";
import { evaluate } from "@/server/ai/orchestrator/evaluator";
import { RunBudget } from "@/server/ai/orchestrator/run-budget";
import { orchestratorLimits } from "@/server/ai/orchestrator/types";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";

// AI-019 (AG12) evaluator scores for the calibration samples, skipped unless asked for: one real call per sample. From FE/:
//   AI_CALIBRATION_SPLIT=tune (16 samples, may be repeated after a prompt change) or holdout (24 samples, once)
//   AI_CALIBRATION_OUT=/path/scores.jsonl npx vitest run tests/unit/ai-evaluator-calibration-live.test.ts
const split = process.env.AI_CALIBRATION_SPLIT;
const lines = (file: string) => readFileSync(file, "utf8").split("\n").filter(Boolean);

it.runIf(split === "tune" || split === "holdout")("scores the calibration samples", async () => {
  const cap = 500_000;
  const out = process.env.AI_CALIBRATION_OUT!;
  const evals = path.join(process.cwd(), "src/server/ai/evals");
  const wanted = new Set(lines(path.join(evals, "evaluator-samples-key.jsonl")).map(line => JSON.parse(line) as { id: string; split: string }).filter(item => item.split === split).map(item => item.id));
  const done = new Set(existsSync(out) ? lines(out).map(line => (JSON.parse(line) as { id: string }).id) : []);
  const queue = lines(path.join(evals, "evaluator-samples.jsonl")).map(line => JSON.parse(line) as { id: string; learnerText: string; answer: Extract<FeedbackResponse, { reviewedText: string }> })
    .filter(item => wanted.has(item.id) && !done.has(item.id));
  const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: String(cap), AI_TOTAL_CAP_MICRO_USD: String(cap) };
  const provider = createClaudeCliProvider({ env });
  const failed: string[] = [];
  const lane = async () => { for (let item = queue.shift(); item; item = queue.shift()) {
    const budget = new RunBudget({ provider, ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: { record: () => undefined },
      retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random }, readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([correctorModel]) }, orchestratorLimits);
    const result = await evaluate(budget, correctorModel, { learnerText: item.learnerText, level: item.answer.level!.estimate, locale: "vi" }, item.answer);
    if (result.status === "failed") { failed.push(item.id); continue; }
    appendFileSync(out, `${JSON.stringify({ id: item.id, ...result, calls: budget.calls, costMicroUsd: budget.spent })}\n`);
  } };
  await Promise.all(Array.from({ length: 4 }, lane));
  expect(failed, "samples without scores; start again to repeat only those").toEqual([]);
}, 300_000);
