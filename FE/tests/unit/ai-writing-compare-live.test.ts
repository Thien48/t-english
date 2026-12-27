import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { callModel, type AiCallDependencies } from "@/server/ai/call";
import { correctorEffort, correctorModel } from "@/server/ai/corrector";
import { coachPrompt, coachResponse, loadComparedTexts, scoreFindings } from "@/server/ai/evals/writing-compare";
import { runWritingFeedback } from "@/server/ai/orchestrator/run";
import type { AiProvider } from "@/server/ai/provider";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";

// AI-019 comparison, skipped unless asked for. From FE/ (put `caffeinate -i` in front on macOS):
//   AI_COMPARE=A or C, AI_COMPARE_SPLIT=dev or holdout, AI_COMPARE_RUNS=3, AI_COMPARE_OUT=/path/runs.jsonl,
//   AI_COMPARE_MAX_CALLS=<calls this start may make>, and for A AI_COMPARE_COACH=/path/coach.v5.xml.
// Every answer is appended as it arrives; a second start repeats only runs that are not in the file. B is built from three A runs.
const side = process.env.AI_COMPARE;
const cap = 4_000_000;
type Row = { side: string; id: string; run: number };

it.runIf(side === "A" || side === "C")("runs the comparison", async () => {
  const out = process.env.AI_COMPARE_OUT!;
  const split = process.env.AI_COMPARE_SPLIT ?? "dev";
  const maxCalls = Number(process.env.AI_COMPARE_MAX_CALLS);
  if (!out || !Number.isInteger(maxCalls) || maxCalls < 1) throw new Error("Set AI_COMPARE_OUT and AI_COMPARE_MAX_CALLS.");
  const done = existsSync(out) ? readFileSync(out, "utf8").split("\n").filter(Boolean).map(line => JSON.parse(line) as Row) : [];
  const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: String(cap), AI_TOTAL_CAP_MICRO_USD: String(cap) };
  const real = createClaudeCliProvider({ env, maxBudgetUsd: 0.25, timeoutMs: 120_000 });
  let total = 0;
  const queue = Array.from({ length: Number(process.env.AI_COMPARE_RUNS ?? 1) }, (_, index) => index + 1)
    .flatMap(run => loadComparedTexts().filter(item => item.split === split).map(item => ({ item, run })))
    .filter(({ item, run }) => !done.some(row => row.side === side && row.id === item.id && row.run === run));
  const failures: string[] = [];
  const one = async ({ item, run }: (typeof queue)[number]) => {
    let calls = 0, tokens = 0, outputTokens = 0;
    const provider: AiProvider = { name: real.name, complete: async (request, signal) => {
      if (total >= maxCalls) throw new Error("The call limit of this start is reached.");
      total += 1; calls += 1;
      const answer = await real.complete(request, signal);
      const { inputTokens, outputTokens: written, cacheReadTokens, cacheWriteTokens } = answer.usage;
      tokens += inputTokens + written + (cacheReadTokens ?? 0) + (cacheWriteTokens ?? 0); outputTokens += written;
      return answer;
    } };
    const ai: AiCallDependencies = {
      provider, ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: { record: () => undefined },
      retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
      readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([correctorModel]), attemptTimeoutMs: 130_000, deadlineMs: 300_000,
    };
    const started = Date.now();
    let response: ReturnType<typeof coachResponse> = null, costMicroUsd = 0, failure: string | undefined;
    if (side === "A") {
      const prompt = coachPrompt(readFileSync(process.env.AI_COMPARE_COACH!, "utf8"), item.text);
      // One repeat after a badly shaped answer, like the reminder an orchestrator worker gets. Its cost and time count.
      for (let attempt = 1; attempt <= 2 && !response; attempt += 1) {
        const result = await callModel(ai, { model: correctorModel, system: prompt.system, messages: [{ role: "user", content: prompt.user }], maxOutputTokens: 8000, effort: correctorEffort }, { traceId: `compare-${item.id}-${run}`, feature: "ai-019-compare" });
        if (result.status !== "ok") { failures.push(`${item.id}/${run}: ${result.status}`); return; }
        costMicroUsd += result.costMicroUsd;
        response = coachResponse(result.response.text, item.text);
        if (!response) failure = attempt === 1 ? "invalid_once" : "invalid_output";
      }
    } else {
      const result = await runWritingFeedback({ ai, model: correctorModel }, { text: item.text, level: item.level, locale: "vi", goal: "coach" });
      costMicroUsd = result.costMicroUsd;
      if (result.ok) response = result.response; else { failures.push(`${item.id}/${run}: ${result.reason}`); return; }
    }
    appendFileSync(out, `${JSON.stringify({ side, id: item.id, run, ms: Date.now() - started, calls, tokens, outputTokens, costMicroUsd, ...(failure ? { failure } : {}), score: scoreFindings(item, response), response })}\n`);
  };
  const lane = async () => { for (let next = queue.shift(); next; next = queue.shift()) await one(next); };
  await Promise.all(Array.from({ length: side === "A" ? 5 : 2 }, lane));
  console.log(`calls made: ${total}`);
  expect(failures, "runs without an answer; start again to repeat only those").toEqual([]);
}, 60 * 60_000);
