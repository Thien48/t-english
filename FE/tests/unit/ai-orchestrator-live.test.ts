import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { correctorModel } from "@/server/ai/corrector";
import { runWritingFeedback } from "@/server/ai/orchestrator/run";
import type { OrchestratorEvent } from "@/server/ai/orchestrator/types";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { AiProviderError, type AiErrorKind, type AiProvider } from "@/server/ai/provider";

// AI-019 live smoke, skipped unless asked for: one real run on a made-up text, at most 20 calls and 0.50 USD. From FE/:
//   AI_ORCHESTRATOR_LIVE=1 AI_ORCHESTRATOR_OUT=/path/out.json npx vitest run tests/unit/ai-orchestrator-live.test.ts
//   AI_ORCHESTRATOR_FAIL=level (or errors, upgrade, vocabulary) makes every call of that worker fail, to record how the run degrades.
//   AI_ORCHESTRATOR_FAULT=refusal (default) breaks that worker only; overloaded (529) also opens the circuit breaker, which stops waiting work.
// The provider has the same settings as src/server/writing/context.ts.
const cap = 500_000;
const text = "Last weekend I go to the beach with my family. The weather was very good and we was happy. My brother swimmed in the sea and I eated a big ice cream. After that, we taked many photos. I want to come back there next summer because it is a place very beautiful.";

it.runIf(process.env.AI_ORCHESTRATOR_LIVE === "1")("gives a located answer for one real text", async () => {
  const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: String(cap), AI_TOTAL_CAP_MICRO_USD: String(cap) };
  const real = createClaudeCliProvider({ env });
  const marks: Record<string, string> = { errors: "real mistakes only", level: "Judge the CEFR level of this text by", upgrade: "write an English upgrade", vocabulary: "plain or repeated" };
  const failing = process.env.AI_ORCHESTRATOR_FAIL;
  const fault: AiErrorKind = process.env.AI_ORCHESTRATOR_FAULT === "overloaded" ? "overloaded" : "refusal";
  const broken = failing ? marks[failing] : undefined;
  if (failing && !broken) throw new Error("Unknown worker");
  const calls: { ms: number; maxOutputTokens: number; outputTokens?: number; stop?: string; costMicroUsd?: number; error?: AiErrorKind | "unknown" }[] = [];
  const provider: AiProvider = { name: real.name, complete: async (request, signal) => {
    const started = Date.now();
    try {
      if (broken && request.system?.includes("writing feedback worker") && request.system.includes(broken)) throw new AiProviderError(fault);
      const answer = await real.complete(request, signal);
      calls.push({ ms: Date.now() - started, maxOutputTokens: request.maxOutputTokens, outputTokens: answer.usage.outputTokens, stop: answer.stopReason, costMicroUsd: answer.reportedCostMicroUsd });
      return answer;
    } catch (error) {
      calls.push({ ms: Date.now() - started, maxOutputTokens: request.maxOutputTokens, error: (error as { kind?: AiErrorKind }).kind ?? "unknown" });
      throw error;
    }
  } };
  const events: OrchestratorEvent[] = [];
  const started = Date.now();
  const result = await runWritingFeedback({
    model: correctorModel, sink: event => events.push(event),
    ai: {
      provider, ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: { record: () => undefined },
      retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
      readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([correctorModel]),
    },
  }, { text, level: "A2", locale: "vi", goal: "coach" });
  const report = { ms: Date.now() - started, result, calls, events: events.map(event => ({ ...event, at: event.at - started, runId: undefined })) };
  if (process.env.AI_ORCHESTRATOR_OUT) writeFileSync(process.env.AI_ORCHESTRATOR_OUT, JSON.stringify(report, null, 1));
  expect(result.ok).toBe(true);
  if (failing) expect(result.ok && result.response).toMatchObject({ status: "partial", missing: expect.arrayContaining([{ part: failing }]) });
  if (result.ok && "corrections" in result.response) for (const item of result.response.corrections)
    if (item.start !== null) expect(text.slice(item.start, item.end!)).toBe(item.quote);
}, 150_000);
