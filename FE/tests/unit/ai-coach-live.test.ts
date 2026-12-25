import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { callModel, type AiCallDependencies } from "@/server/ai/call";
import { coachReport, loadCoachCases, parseCoachAnswer, type CoachRun } from "@/server/ai/evals/coach";
import { getTemplate, promptRef } from "@/server/ai/prompts/registry";
import { renderPrompt } from "@/server/ai/prompts/renderer";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { createTracer } from "@/server/ai/trace";

// AI-015 live comparison, skipped unless asked for. From FE/ (macOS: put `caffeinate -i` in front so the Mac stays awake):
//   AI_COACH_EVAL=smoke npm test -- tests/unit/ai-coach-live.test.ts   3 real calls on a text that is not a case
//   AI_COACH_EVAL=1 npm test -- tests/unit/ai-coach-live.test.ts       12 cases x 3 prompts x 3 runs = 108 real calls
// Answers are appended as they arrive; a second start repeats only calls that got no answer, never one that was answered.
// No call-time schema is sent, so keeping the four-part shape is part of what the prompts are compared on.
const mode = process.env.AI_COACH_EVAL;
const model = "claude-sonnet-5-6";
const effort = "low";
const cap = 10_000_000;
const parallel = 4;
const reviews = path.join(process.cwd(), "..", "docs", "reviews");
// AI_COACH_VERSIONS=4 adds a later prompt: its answers and report go to their own files, with C copied in for comparison.
const versions = (process.env.AI_COACH_VERSIONS ?? "1,2,3").split(",").map(Number);
const suffix = versions.join(",") === "1,2,3" ? "" : `-v${versions.join("-v")}`;
const answersFile = path.join(reviews, `ai-015-coach${suffix}-answers.jsonl`);
const read = (file: string): CoachRun[] => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map(line => JSON.parse(line) as CoachRun) : []);

const rule = `Fixed before the run: one prompt is called clearly better at finding the level only if it is exact in at least 5 more of its 36 answers, spread over at least 2 cases. Smaller gaps are reported as no clear difference.`;
const limits = `Limits: 12 texts written by an AI, with levels proposed by an AI and approved by the owner, not marked by examiners. Higher-level texts are also longer. Whether explanations are good and whether part 4 really reads one level higher is not measured here.`;

describe("coach live comparison", () => {
  it.runIf(mode === "smoke" || mode === "1")("runs", async () => {
    const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: String(cap), AI_TOTAL_CAP_MICRO_USD: String(cap) };
    const deps: AiCallDependencies = {
      provider: createClaudeCliProvider({ env, maxBudgetUsd: 0.25, timeoutMs: 120_000 }), ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: createTracer(pino({ level: "silent" })),
      retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
      readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([model]), attemptTimeoutMs: 130_000, deadlineMs: 300_000,
    };
    const ask = async (id: string, text: string, version: number, run: number): Promise<CoachRun & { failure?: string }> => {
      const template = getTemplate("coach", version);
      const prompt = renderPrompt(template, { explanation_language: "Vietnamese", learner_text: text });
      const started = Date.now();
      const result = await callModel(deps, { model, system: prompt.system, messages: [{ role: "user", content: prompt.user }], maxOutputTokens: 6000, effort }, { traceId: `coach-${id}-${version}-${run}`, feature: "writing-coach-eval", prompt: promptRef(template) });
      const ms = Date.now() - started;
      if (result.status !== "ok") return { id, version, run, answer: null, stop: "none", outputTokens: 0, costMicroUsd: 0, ms, failure: result.status === "failed" ? result.kind : result.status };
      return { id, version, run, answer: result.response.text, stop: result.response.stopReason, outputTokens: result.response.usage.outputTokens, costMicroUsd: result.costMicroUsd, ms };
    };

    if (mode === "smoke") {
      const text = "Yesterday I buy a new phone. It is blue and I like it.";
      const results = await Promise.all([1, 2, 3].map(version => ask("smoke", text, version, 1)));
      writeFileSync(path.join(process.env.AI_COACH_SMOKE_DIR ?? reviews, "coach-smoke.json"), JSON.stringify(results, null, 2));
      expect(results.map(item => item.failure ?? (parseCoachAnswer(item.answer ?? "").feedback ? "ok" : "invalid"))).toEqual(["ok", "ok", "ok"]);
      return;
    }

    const cases = loadCoachCases();
    const done = read(answersFile);
    const failures: CoachRun[] = [];
    const isDone = (id: string, version: number, run: number) => done.some(item => item.id === id && item.version === version && item.run === run);
    // Run by run, case by case, prompts side by side, so a slow spell hits all three prompts alike.
    const queue = [1, 2, 3].flatMap(run => cases.flatMap(item => versions.map(version => ({ item, version, run })))).filter(({ item, version, run }) => !isDone(item.id, version, run));
    const worker = async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const result = await ask(next.item.id, next.item.text, next.version, next.run);
        if (result.answer === null) { failures.push(result); continue; }
        done.push(result);
        appendFileSync(answersFile, `${JSON.stringify(result)}\n`);
      }
    };
    await Promise.all(Array.from({ length: parallel }, worker));
    const complete = failures.length === 0;
    const earlier = suffix ? read(path.join(reviews, "ai-015-coach-answers.jsonl")).filter(item => item.version === 3) : [];
    writeFileSync(path.join(reviews, `ai-015-coach${suffix}-eval.md`), `# AI-015: writing coach, prompts ${versions.join(", ")}\n\n${new Date().toISOString()}, ${model}, effort ${effort}, claude CLI, 3 runs per case, ${parallel} calls at a time.${complete ? "" : " **Incomplete: do not compare.**"}\n\n${suffix ? "Follow-up written after the first results were seen: the same cases, so this is tuning and not an independent test. C is copied from the first run." : rule}\n\n${coachReport(cases, [...earlier, ...done, ...failures])}\n\n${limits}\n`);
    expect(failures.map(item => (item as { failure?: string }).failure), "calls without an answer; start again to repeat only those").toEqual([]);
  }, 60 * 60_000);
});
