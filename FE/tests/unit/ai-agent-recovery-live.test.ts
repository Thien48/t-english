// @vitest-environment node
// Live evidence the ten scenarios do not cover: a killed process continued by a new one (A02) and the token cost of
// context compaction (A05). Opt-in, one phase per process:
//   AI_LIVE_RECOVERY=start:multiple | resume:multiple | start:save-approved | resume:save-approved
//   | context:full | context:default | context:compact (independent, so they can run side by side)
import { appendFileSync, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { loadCheckpoint } from "@/server/ai/agent/checkpoint";
import { defaultInputBudget, userPrompt } from "@/server/ai/agent/context";
import { resume, runAgent } from "@/server/ai/agent/loop";
import type { StudyInput } from "@/server/ai/agent/plan";
import { createTrial, scenarios, type Scenario } from "@/server/ai/agent/scenarios";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { readAiConfig } from "@/server/ai/config";
import type { AiUsage } from "@/server/ai/provider";
import { cliRefusal, createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { defaultRetryPolicy } from "@/server/ai/retry";
import type { StudyWord } from "@/server/ai/tools/study-tools";

const model = "claude-sonnet-5-6";
const cap = 1_000_000;
const [phase, caseId = ""] = (process.env.AI_LIVE_RECOVERY ?? "").split(":");
const work = path.resolve(process.cwd(), "../tmp/ai-016-recovery");
const reviews = path.resolve(process.cwd(), "../docs/reviews/ai-016-recovery");

function catalog() {
  const words = ["a1", "a2", "b1", "b2", "c1", "c2", "toeic"].flatMap(level => {
    const data = JSON.parse(readFileSync(path.join(process.cwd(), "src/features/word-sets/data", level + ".json"), "utf8")) as
      { topics: { sets: { words: StudyWord[] }[] }[] };
    return data.topics.flatMap(topic => topic.sets.flatMap(set => set.words));
  });
  return { words, sounds: ipaLessonGroups.flatMap(group => group.lessons) };
}

function liveDeps(onPrompt: (prompt: string) => void = () => {}): AiCallDependencies {
  const env = { ...process.env, AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true",
    AI_RUN_CAP_MICRO_USD: String(cap), AI_TOTAL_CAP_MICRO_USD: String(cap) };
  const refusal = cliRefusal(env, process.platform);
  if (refusal) throw new Error("Claude CLI refused this run: " + refusal);
  const cli = createClaudeCliProvider({ env, maxBudgetUsd: 0.05 });
  return {
    provider: { name: cli.name, complete(request, signal) {
      const content = request.messages[0].content;
      onPrompt(typeof content === "string" ? content : JSON.stringify(content));
      return cli.complete(request, signal);
    } },
    ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), readConfig: () => readAiConfig(env),
    allowedModels: new Set([model]), now: Date.now, tracer: { record() {} },
    retry: { policy: { ...defaultRetryPolicy, maxRetries: 0 }, random: Math.random, sleep: async () => {} },
  };
}

function scenario(id: string): Scenario {
  const found = scenarios.find(item => item.id === id);
  if (!found) throw new Error("Unknown scenario: " + id);
  return found;
}
const stateFile = (dir: string, id: string) => path.join(dir, "runs", id, "state.json");

it.runIf(phase === "start")("runs until the process is killed", async () => {
  const s = scenario(caseId);
  const dir = path.join(work, caseId);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  mkdirSync(reviews, { recursive: true });
  const file = path.join(reviews, caseId + ".jsonl");
  writeFileSync(file, "");
  const log = (data: object) => appendFileSync(file, JSON.stringify({ at: new Date().toISOString(), pid: process.pid, phase, ...data }) + "\n");
  const { words, sounds } = catalog();
  const trial = createTrial(path.join(dir, "agent"), s, words, sounds);
  const die = (when: string) => {
    copyFileSync(stateFile(dir, caseId), path.join(reviews, caseId + "-state-when-killed.json"));
    log({ kind: "killed", signal: "SIGKILL", when });
    process.kill(process.pid, "SIGKILL");
    // The signal is delivered asynchronously. Block so nothing after this line can run or be written.
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10_000);
  };
  const tools = { definitions: trial.tools.definitions, call(name: string, args: unknown) {
    const result = trial.tools.call(name, args);
    if (name === "save_word" && !result.isError) die("after save_word wrote the word, before the turn's checkpoint");
    return result;
  } };
  await runAgent(liveDeps(), tools, { directory: dir, runId: caseId, model, effort: "low", input: s.input,
    maxOutputTokens: 2500, costLimitMicroUsd: cap,
    approvePlan: trial.approvePlan,
    approve(word) { const approved = trial.approve(word); log({ kind: "approval", word, approved }); return approved; },
    onEvent(event) {
      log(event);
      if (!s.save && event.kind === "turn" && event.turn === 3) die("after the checkpoint of turn 3");
    } });
  throw new Error("The run ended before the planned interruption");
}, 300_000);

it.runIf(phase === "resume")("continues the killed run from its checkpoint in a new process", async () => {
  const s = scenario(caseId);
  const dir = path.join(work, caseId);
  const log = (data: object) => appendFileSync(path.join(reviews, caseId + ".jsonl"),
    JSON.stringify({ at: new Date().toISOString(), pid: process.pid, phase, ...data }) + "\n");
  const before = loadCheckpoint(dir, caseId);
  log({ kind: "loaded", turns: before.turns, revision: before.revision, pendingSave: before.pendingSave?.word ?? null,
    steps: before.steps.map(step => ({ id: step.id, doneWhen: step.doneWhen, status: step.status })) });
  const { words, sounds } = catalog();
  const trial = createTrial(path.join(dir, "agent"), s, words, sounds);
  let approvals = 0;
  const { exit, state } = await resume(liveDeps(), trial.tools, { directory: dir, runId: caseId, model, effort: "low",
    maxOutputTokens: 2500, approvePlan: trial.approvePlan, approve(word) { approvals++; return trial.approve(word); }, onEvent: log });
  copyFileSync(stateFile(dir, caseId), path.join(reviews, caseId + "-state-final.json"));
  const saved = trial.evidence().saved;
  const signatures = state.records.map(record => record.signature);
  log({ kind: "result", exit, turnsBefore: before.turns, turnsTotal: state.turns, approvalsAskedAgain: approvals, saved,
    repeatedToolCalls: signatures.length - new Set(signatures).size,
    keptEarlierRecords: JSON.stringify(state.records.slice(0, before.records.length)) === JSON.stringify(before.records) });
  expect(exit.reason).toBe("completed");
  expect(state.steps.every(step => step.status === "done")).toBe(true);
  expect(state.turns).toBeGreaterThan(before.turns);
  expect(new Set(signatures).size).toBe(signatures.length);
  if (s.save) { expect(saved).toEqual([s.save]); expect(approvals).toBe(0); }
}, 300_000);

const studyWords = ["book", "friend", "water", "environment", "government", "teacher", "school"];
const contextInput: StudyInput = {
  goal: "Tra từng từ viết sai trong các câu để em lập bảng ôn, mỗi lần tra một từ.",
  mistakes: ["I read a bok.", "She is my freind.", "I drink watter.", "We protect the enviroment.", "The goverment helps.", "He is a techer.", "We walk to schol."]
    .map((quote, i) => ({ id: "m" + (i + 1), quote, corrected: ["I read a book.", "She is my friend.", "I drink water.", "We protect the environment.", "The government helps.", "He is a teacher.", "We walk to school."][i], category: "spelling" })),
};
type Row = { arm: string; trial: number; turn: number; promptChars: number; fullChars: number; stubs: number; inputTokens: number; outputTokens: number };
const input = (usage: AiUsage) => usage.inputTokens + (usage.cacheReadTokens ?? 0) + (usage.cacheWriteTokens ?? 0);

it.runIf(phase === "context")("compares prompt tokens with and without compaction on the same task", async () => {
  mkdirSync(reviews, { recursive: true });
  const arm = caseId;
  const inputBudget = { full: 1_000_000, default: defaultInputBudget, compact: 7_500 }[arm];
  if (!inputBudget) throw new Error("Unknown context arm: " + arm);
  const file = path.join(reviews, `context-${arm}.jsonl`);
  writeFileSync(file, "");
  const { words, sounds } = catalog();
  const s: Scenario = { id: "context", input: contextInput, exits: ["completed"], words: studyWords };
  const rows: Row[] = [];
  const outcomes: object[] = [];
  for (const trial of [1, 2]) {
    const id = arm + "-" + trial;
    const dir = path.join(work, id);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const subject = createTrial(path.join(dir, "agent"), s, words, sounds);
    let prompt = "", fullChars = 0;
    const deps = liveDeps(text => { prompt = text; fullChars = userPrompt(loadCheckpoint(dir, id), 1_000_000)!.length; });
    const { exit, state } = await runAgent(deps, subject.tools, { directory: dir, runId: id, model, effort: "low", input: contextInput,
      inputBudget, maxOutputTokens: 2500, costLimitMicroUsd: cap, approvePlan: () => false, approve: () => false, onEvent(event) {
        if (event.kind !== "turn" || !event.tokens) return;
        const results = (JSON.parse(prompt.split("\n")[1]) as { toolResults: object[] }).toolResults;
        const row = { arm, trial, turn: event.turn, promptChars: prompt.length, fullChars, stubs: results.filter(item => "facts" in item).length,
          inputTokens: input(event.tokens), outputTokens: event.tokens.outputTokens };
        rows.push(row);
        appendFileSync(file, JSON.stringify({ kind: "turn", inputBudget, ...row, action: event.action, toolName: event.toolName, toolArgs: event.toolArgs, tokens: event.tokens, costMicroUsd: event.costMicroUsd }) + "\n");
      } });
    const found = studyWords.filter(word => subject.evidence().records.some(r => r.name === "find_word" && !r.isError && r.text.toLowerCase().includes(`"${word}"`)));
    const outcome = { kind: "outcome", arm, trial, inputBudget, exit, turns: state.turns, costMicroUsd: state.costMicroUsd, wordsFound: found.length, wordsAsked: studyWords.length };
    outcomes.push(outcome);
    appendFileSync(file, JSON.stringify(outcome) + "\n");
  }
  expect(rows.some(row => row.stubs > 0)).toBe(arm === "compact");
  expect(outcomes).toHaveLength(2);
}, 1_500_000);
