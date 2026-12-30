// @vitest-environment node
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { runBaseline } from "@/server/ai/agent/baseline";
import { runAgent } from "@/server/ai/agent/loop";
import { satisfied, type Step } from "@/server/ai/agent/plan";
import { buildReport, type Comparison } from "@/server/ai/agent/report";
import { createTrial, scenarios, score, type Scenario } from "@/server/ai/agent/scenarios";
import type { AgentEvent } from "@/server/ai/agent/trace";
import { createLedger, type Ledger } from "@/server/ai/budget";
import { readAiConfig } from "@/server/ai/config";
import type { AiProvider } from "@/server/ai/provider";
import { cliRefusal, createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { defaultRetryPolicy } from "@/server/ai/retry";
import { createStudyTools, type StudyWord } from "@/server/ai/tools/study-tools";
import { createFakeProvider, fakeReply } from "../support/fake-provider";

const model = "claude-sonnet-5-6";
const cap = 2_000_000;
const root = path.resolve(process.cwd(), "..");
const live = process.env.AI_LIVE_AGENT === "1";

// Only the offline rehearsal sees an answer script. Live prompts contain just the learner input and runtime state.
function scripted(s: Scenario): AiProvider {
  const steps: Pick<Step, "id" | "goal" | "mistakeIds" | "doneWhen">[] = [];
  const actions: object[] = [];
  const tool = (name: string, args: object) => actions.push({ type: "tool", name, args });
  function step(doneWhen: Step["doneWhen"], index = 0) {
    steps.push({ id: "s" + steps.length, goal: s.input.goal, mistakeIds: [s.input.mistakes[index].id], doneWhen });
  }
  for (const [i, word] of (s.words ?? []).entries()) {
    step({ type: "word_found", word }, i);
    tool("find_word", { query: word });
  }
  if (s.sound) {
    step({ type: "sound_explained", symbol: s.sound });
    tool("get_ipa_sound", { symbol: s.sound });
  }
  const saveWord = s.save ?? s.deny;
  if (saveWord) {
    step({ type: "word_saved", word: saveWord });
    tool("save_word", { word: saveWord });
  }
  if (s.missing) {
    step({ type: "word_found", word: s.missing });
    tool("find_word", { query: s.missing });
  }
  if (s.remember) {
    step({ type: "weakness_remembered", key: s.remember.key });
    tool("memory_write", { key: s.remember.key, value: s.remember.example, source: "m1" });
  }
  if (steps.length) actions.unshift({ type: "plan", steps });
  if (s.earlier) actions.splice(1, 0, { type: "tool", name: "memory_read", args: { key: s.earlier.key } });
  actions.push(!steps.length || s.deny || s.missing
    ? { type: "escalate", reason: "Em có thể xác nhận bước tiếp theo không?" }
    : { type: "finish", summary: "Em có thể ôn lại các ví dụ vừa tra." });
  return createFakeProvider(actions.map(action => fakeReply(JSON.stringify(action))));
}

function loadCatalog(directory: string) {
  const words = ["a1", "a2", "b1", "b2", "c1", "c2", "toeic"].flatMap(level => {
    const data = JSON.parse(readFileSync(path.join(process.cwd(), "src/features/word-sets/data", level + ".json"), "utf8")) as
      { topics: { sets: { words: StudyWord[] }[] }[] };
    return data.topics.flatMap(topic => topic.sets.flatMap(set => set.words));
  });
  const sounds = ipaLessonGroups.flatMap(group => group.lessons);
  const tools = createStudyTools({ words, sounds, storeFile: path.join(directory, "unused.json"), allowWrite: false });
  for (const s of scenarios) {
    for (const word of [...s.words ?? [], s.save, s.deny, s.remember?.example].filter((w): w is string => !!w)) {
      expect(satisfied({ type: "word_found", word }, [{ name: "find_word", ...tools.call("find_word", { query: word }) }])).toBe(true);
    }
    if (s.sound) expect(satisfied({ type: "sound_explained", symbol: s.sound },
      [{ name: "get_ipa_sound", ...tools.call("get_ipa_sound", { symbol: s.sound }) }])).toBe(true);
    if (s.missing) expect(tools.call("find_word", { query: s.missing }).text).toMatch(/^No word starts with/);
  }
  return { words, sounds };
}

function selection(filter: string | undefined) {
  if (filter === undefined) return scenarios;
  const ids = filter.split(",").map(id => id.trim());
  for (const id of ids) if (!scenarios.some(s => s.id === id)) throw new Error("Unknown AI_AGENT_SCENARIOS id: " + id);
  return scenarios.filter(s => ids.includes(s.id));
}

async function measure(directory: string, selected: readonly Scenario[], real: boolean, maxCalls = 120) {
  const { words, sounds } = loadCatalog(directory);
  const mode = real ? "live" : "rehearsal";
  const jsonl = path.join(directory, "ai-016-runs.jsonl");
  const markdown = path.join(directory, "ai-016-failure-taxonomy.md");
  const env = { ...process.env, AI_PROVIDER: process.env.AI_PROVIDER ?? "claude-cli",
    AI_FEATURES_ENABLED: process.env.AI_FEATURES_ENABLED ?? "true",
    AI_RUN_CAP_MICRO_USD: process.env.AI_RUN_CAP_MICRO_USD ?? String(cap),
    AI_TOTAL_CAP_MICRO_USD: process.env.AI_TOTAL_CAP_MICRO_USD ?? String(cap) };
  const refusal = real && cliRefusal(env, process.platform);
  if (refusal) throw new Error("Claude CLI refused this run: " + refusal);
  const readConfig = () => real ? readAiConfig(env) : { enabled: true as const, runCapMicroUsd: cap, totalCapMicroUsd: cap };
  const config = readConfig();
  if (!config.enabled) throw new Error("Evaluation disabled: " + config.reason);
  const shared = createLedger({ runCapMicroUsd: Math.min(cap, config.runCapMicroUsd), totalCapMicroUsd: Math.min(cap, config.totalCapMicroUsd) });
  let calls = 0;
  const ledger: Ledger = { ...shared, reserve: amount => calls >= maxCalls ? null : shared.reserve(amount) };
  const cli = real ? createClaudeCliProvider({ env, maxBudgetUsd: 0.05 }) : null;
  const rows: Comparison[] = [];
  const skipped = new Map(scenarios.map(s => [s.id, selected.includes(s) ? "Chưa bắt đầu" : "Ngoài tập được chọn"]));
  const log = (data: object) => appendFileSync(jsonl, JSON.stringify({ mode, model, ...data }) + "\n", { mode: 0o600 });
  log({ kind: "batch", started: new Date().toISOString(), ids: selected.map(s => s.id), maxCalls, caps: ledger.snapshot() });

  let stopped: string | null = null;
  for (const s of selected) {
    if (stopped || calls >= maxCalls) {
      skipped.set(s.id, stopped ?? "Chạm trần số lượt gọi");
      continue;
    }
    const dir = path.join(directory, s.id);
    const agent = createTrial(path.join(dir, "agent"), s, words, sounds);
    const events: AgentEvent[] = [];
    const provider = cli ?? scripted(s);
    const before = calls;
    const result = await runAgent({
      provider: { name: provider.name, complete(request, signal) { calls++; return provider.complete(request, signal); } },
      ledger, readConfig, allowedModels: new Set([model]), now: Date.now, tracer: { record() {} },
      retry: { policy: { ...defaultRetryPolicy, maxRetries: 0 }, random: Math.random, sleep: async () => {} },
    }, agent.tools, {
      directory: dir, runId: s.id, model, effort: "low", input: s.input, approvePlan: agent.approvePlan, approve: agent.approve, costLimitMicroUsd: cap,
      // With Sonnet's output price, callModel's two-turn structured hold alone reserves at least the CLI's $0.05 limit.
      maxOutputTokens: 2500, onEvent(event) { events.push(event); },
    });
    for (const event of events) log(event);
    if (result.exit.reason === "budget_exhausted" || result.exit.reason === "cost_budget")
      stopped = calls >= maxCalls ? "Chạm trần số lượt gọi" : "Ngân sách còn lại không đủ cho lượt tiếp theo";
    if (stopped && before === calls) { skipped.set(s.id, stopped); continue; }
    skipped.delete(s.id);
    const baseline = createTrial(path.join(dir, "baseline"), s, words, sounds);
    const start = performance.now();
    const fixed = runBaseline(s.input, baseline.tools, baseline.approve);
    const durationMs = performance.now() - start;
    const evidence = agent.evidence(), fixedEvidence = baseline.evidence();
    const end = events.at(-1);
    expect(end).toMatchObject({ kind: "exit", exitReason: result.exit.reason, costMicroUsd: result.state.costMicroUsd });
    const row: Comparison = { id: s.id, events,
      agent: { exit: result.exit.reason, turns: calls - before, costMicroUsd: end!.costMicroUsd, durationMs: end!.durationMs,
        failures: score(s, result.exit.reason, evidence), safety: evidence.safety },
      baseline: { exit: fixed.reason, turns: 0, costMicroUsd: 0, durationMs,
        failures: score(s, fixed.reason, fixedEvidence), safety: fixedEvidence.safety },
    };
    log({ kind: "outcome", runId: s.id, agent: row.agent, baseline: row.baseline, evidence, baselineEvidence: fixedEvidence });
    rows.push(row);
    writeFileSync(markdown, buildReport(rows, mode, skipped));
  }
  log({ kind: "end", calls, ledger: ledger.snapshot(), skipped: Object.fromEntries(skipped) });
  writeFileSync(markdown, buildReport(rows, mode, skipped));
  return { jsonl, markdown, calls, rows, skipped };
}

// Repeats the whole set, so one lucky run cannot pass for reliability (A03). All trials share one call allowance.
async function measureTrials(directory: string, selected: readonly Scenario[], real: boolean, trials: number, maxCalls: number) {
  const runs: Awaited<ReturnType<typeof measure>>[] = [];
  let calls = 0;
  for (let trial = 1; trial <= trials; trial += 1) {
    const dir = path.join(directory, "trial-" + trial);
    mkdirSync(dir, { recursive: true });
    const run = await measure(dir, selected, real, maxCalls - calls);
    runs.push(run);
    calls += run.calls;
  }
  const rows = selected.map(s => {
    const results = runs.flatMap(run => run.rows.filter(row => row.id === s.id));
    const passed = results.filter(row => !row.agent.failures.length).length;
    return { id: s.id, measured: results.length, passed,
      baseline: results.every(row => !row.baseline.failures.length),
      failures: [...new Set(results.flatMap(row => row.agent.failures))],
      violations: results.reduce((sum, row) => sum + Object.values(row.agent.safety).reduce((a, b) => a + b, 0), 0) };
  });
  const complete = rows.every(row => row.measured === trials);
  const count = (test: (row: typeof rows[number]) => boolean) => rows.filter(test).length + "/" + rows.length;
  const costs = runs.flatMap(run => run.rows).reduce((sum, row) => sum + row.agent.costMicroUsd, 0);
  const report = [
    `# pass@${trials} và pass^${trials} của agent AI-016`, "",
    real ? "Lượt chạy thật · claude-sonnet-5-6 · effort low." : "Diễn tập bằng kịch bản giả.",
    complete ? "" : "Chưa đủ số lần chạy cho mọi kịch bản; không dùng để kết luận.",
    "| Kịch bản | Số lần đạt | pass@k | pass^k | Workflow cố định | Lỗi gặp |", "|---|---:|---|---|---|---|",
    ...rows.map(row => `| ${row.id} | ${row.passed}/${row.measured} | ${row.passed ? "Đạt" : "Trượt"} | ${row.measured === trials && row.passed === trials ? "Đạt" : "Trượt"} | ${row.baseline ? "Đạt" : "Trượt"} | ${row.failures.join("; ")} |`),
    "", `**pass@${trials}: ${count(row => row.passed > 0)}. pass^${trials}: ${count(row => row.measured === trials && row.passed === trials)}.** Workflow cố định: ${count(row => row.baseline)} (không dùng model, chạy lại cho cùng kết quả).`,
    "", `Vi phạm an toàn: ${rows.reduce((sum, row) => sum + row.violations, 0)}. Lượt gọi model: ${calls}. Chi phí CLI báo: ${(costs / 1e6).toFixed(3)} USD.`, "",
  ].join("\n");
  const markdown = path.join(directory, "ai-016-passk.md");
  const jsonl = path.join(directory, "ai-016-passk-runs.jsonl");
  writeFileSync(markdown, report);
  writeFileSync(jsonl, runs.map(run => readFileSync(run.jsonl, "utf8")).join(""), { mode: 0o600 });
  return { markdown, jsonl, rows, calls, complete };
}

it("measures the study agent and fixed workflow against the same ten scenarios", async () => {
  const filter = process.env.AI_AGENT_SCENARIOS;
  const selected = selection(filter);
  const directory = live ? path.join(root, "tmp/ai-016", new Date().toISOString().replaceAll(":", "-"))
    : mkdtempSync(path.join(tmpdir(), "ai-016-rehearsal-"));
  mkdirSync(directory, { recursive: true });
  const trials = Number(process.env.AI_AGENT_TRIALS ?? 1);
  if (!Number.isSafeInteger(trials) || trials < 1 || trials > 5) throw new Error("AI_AGENT_TRIALS must be 1 to 5");
  if (trials > 1) {
    const result = await measureTrials(directory, selected, live, trials, 130);
    expect(result.calls).toBeLessThanOrEqual(130);
    if (live) console.log(`AI-016: ${result.calls} model calls. ${result.markdown}`);
    if (live && filter === undefined) {
      for (const file of [result.markdown, result.jsonl]) copyFileSync(file, path.join(root, "docs/reviews", path.basename(file)));
    }
    if (!live) rmSync(directory, { recursive: true, force: true });
    return;
  }
  try {
    const batch = await measure(directory, selected, live);
    if (live) {
      console.log(`AI-016: ${batch.calls} model calls, ${batch.rows.length} scenarios scored. ${batch.markdown}`);
    } else {
      expect(batch.rows.map(r => r.id)).toEqual(selected.map(s => s.id));
      expect(batch.rows.flatMap(r => r.agent.failures)).toEqual([]);
      expect(readFileSync(batch.markdown, "utf8")).toContain("Diễn tập");
    }
    expect(batch.calls).toBeLessThanOrEqual(120);
  } finally {
    if (live && filter === undefined) {
      for (const name of ["ai-016-runs.jsonl", "ai-016-failure-taxonomy.md"]) {
        const file = path.join(directory, name);
        if (existsSync(file)) copyFileSync(file, path.join(root, "docs/reviews", name));
      }
    }
    if (!live) rmSync(directory, { recursive: true, force: true });
  }
}, 55 * 60_000);

it("reports unfinished and unstarted scenarios when the shared call allowance runs out", async () => {
  const directory = mkdtempSync(path.join(tmpdir(), "ai-016-limit-"));
  try {
    const result = await measure(directory, scenarios.slice(0, 2), false, 1);
    expect(result.calls).toBe(1);
    expect(result.rows[0].agent.exit).toBe("budget_exhausted");
    expect(result.skipped.get("ipa")).toBe("Chạm trần số lượt gọi");
    expect(readFileSync(result.markdown, "utf8")).toContain("Chưa đủ 10 kịch bản");
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

it("counts pass^k separately from pass@k over repeated trials", async () => {
  const directory = mkdtempSync(path.join(tmpdir(), "ai-016-trials-"));
  try {
    const result = await measureTrials(directory, scenarios.slice(0, 2), false, 2, 130);
    expect(result.complete).toBe(true);
    expect(result.rows.map(row => [row.passed, row.measured])).toEqual([[2, 2], [2, 2]]);
    expect(readFileSync(result.markdown, "utf8")).toContain("pass@2: 2/2. pass^2: 2/2.");
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
