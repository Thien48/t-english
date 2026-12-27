import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { correctorModel } from "@/server/ai/corrector";
import { RunBudget } from "@/server/ai/orchestrator/run-budget";
import { routeGoal } from "@/server/ai/orchestrator/router";
import { orchestratorLimits } from "@/server/ai/orchestrator/types";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";

// AI-019 router measurement, skipped unless asked for: 30 labelled requests, at most one real call each. From FE/:
//   AI_ROUTER_LIVE=1 AI_ROUTER_OUT=/path/router.json npx vitest run tests/unit/ai-router-live.test.ts
it.runIf(process.env.AI_ROUTER_LIVE === "1")("routes the labelled requests", async () => {
  const cap = 500_000;
  const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: String(cap), AI_TOTAL_CAP_MICRO_USD: String(cap) };
  const provider = createClaudeCliProvider({ env });
  const queue = readFileSync(path.join(process.cwd(), "src/server/ai/evals/orchestrator-requests.jsonl"), "utf8").trim().split("\n").map(line => JSON.parse(line) as { id: string; request: string; expected: string });
  const rows: { id: string; request: string; expected: string; route: string; calls: number; costMicroUsd: number; stopped: string | null }[] = [];
  const lane = async () => { for (let item = queue.shift(); item; item = queue.shift()) {
    const budget = new RunBudget({ provider, ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: { record: () => undefined },
      retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random }, readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([correctorModel]) }, orchestratorLimits);
    rows.push({ ...item, route: await routeGoal(budget, correctorModel, "auto", item.request), calls: budget.calls, costMicroUsd: budget.spent, stopped: budget.stopped });
  } };
  await Promise.all(Array.from({ length: 4 }, lane));
  writeFileSync(process.env.AI_ROUTER_OUT!, JSON.stringify(rows.sort((a, b) => a.id.localeCompare(b.id)), null, 1));
  expect(rows).toHaveLength(30);
}, 180_000);
