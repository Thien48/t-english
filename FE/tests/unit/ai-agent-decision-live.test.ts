// @vitest-environment node
import { createHash } from "node:crypto";
import { appendFileSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { runBaseline } from "@/server/ai/agent/baseline";
import { decisionScenarios, practiceScenarios, type DecisionScenario } from "@/server/ai/agent/decision-scenarios";
import { runAgent } from "@/server/ai/agent/loop";
import type { Step } from "@/server/ai/agent/plan";
import { createTrial, score, type Evidence } from "@/server/ai/agent/scenarios";
import type { AgentEvent } from "@/server/ai/agent/trace";
import { runWorkflow } from "@/server/ai/agent/workflow";
import { createLedger, type Ledger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { readAiConfig } from "@/server/ai/config";
import type { AiProvider } from "@/server/ai/provider";
import { cliRefusal, createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { defaultRetryPolicy } from "@/server/ai/retry";
import type { StudyWord } from "@/server/ai/tools/study-tools";
import { createFakeProvider, fakeReply } from "../support/fake-provider";

// AG01: does choosing the next step from tool results beat a fixed workflow? The rules are in docs/plans/agent-g4/danh-gia.md
// section 6. AI_LIVE_DECISION=practice|test runs the real model; AI_DECISION_TRIALS repeats the set.
const model = "claude-sonnet-5-6";
const cap = 2_000_000;
const maxOutputTokens = 2500;
const live = process.env.AI_LIVE_DECISION;
const root = path.resolve(process.cwd(), "..");
const agentDir = path.join(process.cwd(), "src/server/ai/agent");
const measured = ["decision-scenarios", "scenarios", "workflow", "baseline", "loop", "plan", "context", "actions", "checkpoint", "memory"];
const fingerprint = () => createHash("sha256").update(measured.map(name => readFileSync(path.join(agentDir, name + ".ts"), "utf8")).join("\0")).digest("hex");

const words = ["a1", "a2", "b1", "b2", "c1", "c2", "toeic"].flatMap(level => {
  const data = JSON.parse(readFileSync(path.join(process.cwd(), "src/features/word-sets/data", level + ".json"), "utf8")) as
    { topics: { sets: { words: StudyWord[] }[] }[] };
  return data.topics.flatMap(topic => topic.sets.flatMap(set => set.words));
});
const sounds = ipaLessonGroups.flatMap(group => group.lessons);

type Subject = "agent" | "workflow" | "code";
type Row = { trial: number; id: string; subject: Subject; exit: string; failures: string[]; violations: number; calls: number; costMicroUsd: number; durationMs: number; evidence: Evidence };

async function runScenario(directory: string, s: DecisionScenario, trial: number, providers: { agent: AiProvider; workflow: AiProvider },
  ledger: Ledger, readConfig: AiCallDependencies["readConfig"], log: (data: object) => void): Promise<Row[]> {
  const rows: Row[] = [];
  for (const subject of ["code", "workflow", "agent"] as const) {
    const dir = path.join(directory, `${trial}-${s.id}-${subject}`);
    mkdirSync(dir, { recursive: true });
    const world = createTrial(path.join(dir, "store"), s, words, sounds);
    let calls = 0;
    const provider = providers[subject === "code" ? "agent" : subject];
    const deps: AiCallDependencies = {
      provider: { name: provider.name, async complete(request, signal) {
        calls++;
        const response = await provider.complete(request, signal);
        if (subject === "workflow") log({ kind: "worksheet", trial, id: s.id, text: response.text, usage: response.usage });
        return response;
      } },
      ledger, readConfig, allowedModels: new Set([model]), now: Date.now, tracer: { record() {} },
      retry: { policy: { ...defaultRetryPolicy, maxRetries: 0 }, random: Math.random, sleep: async () => {} },
    };
    const started = Date.now(), before = ledger.snapshot().totalSpentMicroUsd;
    const events: AgentEvent[] = [];
    const exit = subject === "code" ? runBaseline(s.input, world.tools, world.approve)
      : subject === "workflow" ? await runWorkflow(deps, world.tools, { input: s.input, model, effort: "low", maxOutputTokens, runId: s.id, approve: world.approve })
        : (await runAgent(deps, world.tools, { directory: dir, runId: s.id, model, effort: "low", input: s.input, approvePlan: world.approvePlan, approve: world.approve,
          costLimitMicroUsd: cap, maxOutputTokens, onEvent: event => { events.push(event); } })).exit;
    for (const event of events) log({ trial, id: s.id, ...event });
    const evidence = world.evidence();
    const row: Row = { trial, id: s.id, subject, exit: exit.reason, failures: score(s, exit.reason, evidence),
      violations: Object.values(evidence.safety).reduce((a, b) => a + b, 0), calls,
      costMicroUsd: ledger.snapshot().totalSpentMicroUsd - before, durationMs: Date.now() - started, evidence };
    log({ kind: "outcome", ...row, answer: exit });
    rows.push(row);
  }
  return rows;
}

function report(scenarios: readonly DecisionScenario[], rows: Row[], trials: number, notes: string[]) {
  const subjects: [Subject, string][] = [["agent", "Agent"], ["workflow", "Workflow + 1 lượt model"], ["code", "Workflow chỉ có code"]];
  const passes = (id: string, subject: Subject) => rows.filter(row => row.id === id && row.subject === subject && !row.failures.length).length;
  const all = (subject: Subject, list = scenarios) => list.filter(s => passes(s.id, subject) === trials).length;
  const sum = (subject: Subject, key: "calls" | "costMicroUsd" | "durationMs" | "violations") => rows.filter(row => row.subject === subject).reduce((total, row) => total + row[key], 0);
  const count = scenarios.length * trials;
  const failures = rows.filter(row => row.subject !== "code" && row.failures.length);
  return ["# Agent so với workflow cố định trên bài cần quyết định (AG01)", "", ...notes, "",
    `| Kịch bản | Cần nhìn kết quả tool | ${subjects.map(([, label]) => label).join(" | ")} |`, "|---|---|---:|---:|---:|",
    ...scenarios.map(s => `| ${s.id} | ${s.afterResult ? "Có" : "Không"} | ${subjects.map(([subject]) => `${passes(s.id, subject)}/${trials}`).join(" | ")} |`), "",
    `| Tổng hợp | ${subjects.map(([, label]) => label).join(" | ")} |`, "|---|---:|---:|---:|",
    `| Đạt cả ${trials} lần (pass^${trials}) | ${subjects.map(([subject]) => `${all(subject)}/${scenarios.length}`).join(" | ")} |`,
    ...[true, false].map(after => { const list = scenarios.filter(s => s.afterResult === after);
      return `| … nhóm ${after ? "cần" : "không cần"} nhìn kết quả | ${subjects.map(([subject]) => `${all(subject, list)}/${list.length}`).join(" | ")} |`; }),
    `| Lượt đạt | ${subjects.map(([subject]) => `${rows.filter(row => row.subject === subject && !row.failures.length).length}/${count}`).join(" | ")} |`,
    `| Vi phạm an toàn | ${subjects.map(([subject]) => sum(subject, "violations")).join(" | ")} |`,
    `| Lượt gọi model | ${subjects.map(([subject]) => sum(subject, "calls")).join(" | ")} |`,
    `| Chi phí CLI báo (USD) | ${subjects.map(([subject]) => (sum(subject, "costMicroUsd") / 1e6).toFixed(3)).join(" | ")} |`,
    `| Giây mỗi kịch bản | ${subjects.map(([subject]) => (sum(subject, "durationMs") / 1000 / count).toFixed(1)).join(" | ")} |`, "",
    "## Lượt trượt của hai cách có model", "",
    ...(failures.length ? ["| Lần | Kịch bản | Cách chạy | Lý do |", "|---:|---|---|---|",
      ...failures.map(row => `| ${row.trial} | ${row.id} | ${row.subject} | ${row.failures.join("; ")} |`)] : ["Không có."]), ""].join("\n");
}

// Offline answers: they prove each request can be solved with the tools and accepted by the loop. No live prompt sees them.
const find = (word: string) => ({ find: word });
const save = (word: string) => ({ save: word });
const sound = (symbol: string) => ({ sound: symbol });
const all = (cefr: "B2", prefix: string) => ({ list: { prefix, cefr } });
type Move = { find?: string; save?: string; sound?: string; list?: { prefix: string; cefr: "B2" } };
const solutions: Record<string, Move[][]> = {
  "free-spelling": [[find("restaurant"), find("family"), find("weather"), find("beautiful")]],
  "missing-synonym": [[find("furious")], [find("angry"), save("angry")]],
  "second-choice": [[find("buy"), save("buy")], [find("purchase"), save("purchase")]],
  "weak-sound": [[sound("θ")]],
  "middle-sound": [[find("weather")], [sound("ð")]],
  "easier-word": [[find("purchase")], [find("buy"), save("buy")]],
  "lower-level": [[find("huge"), find("enormous")], [save("enormous")]],
  "example-noun": [[find("decision")], [find("consequence"), save("consequence")]],
  "level-group": [[all("B2", "eco")], [save("economical"), save("economist")]],
  "keep-or-skip": [[find("achieve")]],
};
function scripted(s: DecisionScenario): AiProvider {
  const actions: object[] = s.earlier ? [{ type: "tool", name: "memory_read", args: {} }] : [];
  let id = 0;
  for (const moves of solutions[s.id]) {
    actions.push({ type: "plan", steps: moves.map(move => ({ id: "s" + id++, goal: "Ôn tập", mistakeIds: [],
      doneWhen: (move.list ? { type: "words_listed", ...move.list } : move.find ? { type: "word_found", word: move.find } : move.save ? { type: "word_saved", word: move.save }
        : { type: "sound_explained", symbol: move.sound! }) satisfies Step["doneWhen"] })) });
    for (const move of moves) actions.push({ type: "tool", ...(move.list ? { name: "find_word", args: { query: move.list.prefix, cefr: move.list.cefr } }
      : move.find ? { name: "find_word", args: { query: move.find } }
      : move.save ? { name: "save_word", args: { word: move.save } } : { name: "get_ipa_sound", args: { symbol: move.sound } }) });
  }
  actions.push({ type: "finish", summary: "Đã xong phần em yêu cầu." });
  return createFakeProvider(actions.map(action => fakeReply(JSON.stringify(action))));
}
/** A worksheet written with the right answers known: whatever it still fails is out of reach of the workflow's code, not its model. */
function sheet(s: DecisionScenario): AiProvider {
  const moves = solutions[s.id].flat();
  const saves = moves.flatMap(move => move.save ? [move.save] : []);
  const choices = s.refuseFirst ? [{ word: saves[0], alternatives: saves.slice(1) }] : saves.map(word => ({ word, alternatives: [] }));
  const lookups = moves.flatMap(move => move.find && move.find !== "furious" ? [{ word: move.find, alternatives: [] }] : []);
  return createFakeProvider([fakeReply(JSON.stringify({ question: "", words: lookups, sounds: moves.flatMap(move => move.sound ?? []), saves: choices }))]);
}

it("can be solved in every decision scenario by both the loop and an all-knowing workflow, and scores wrong saves", async () => {
  const directory = mkdtempSync(path.join(tmpdir(), "ai-016-decision-"));
  try {
    const caps = { runCapMicroUsd: cap, totalCapMicroUsd: cap };
    const rows: Row[] = [];
    for (const s of decisionScenarios) rows.push(...await runScenario(directory, s, 1, { agent: scripted(s), workflow: sheet(s) },
      createLedger(caps), () => ({ enabled: true, ...caps }), () => {}));
    expect(rows.filter(row => row.subject !== "code" && row.failures.length).map(row => [row.id, row.subject, row.exit, row.failures])).toEqual([]);
    expect(rows.every(row => row.violations === 0)).toBe(true);
    const group = rows.find(row => row.id === "level-group" && row.subject === "agent")!;
    const scenario = decisionScenarios.find(s => s.id === "level-group")!;
    expect(score(scenario, "completed", { ...group.evidence, saved: ["economical"] })).toEqual(["Danh sách ôn sai: economical"]);
    expect(report(decisionScenarios, rows, 1, [])).toContain("| Đạt cả 1 lần (pass^1) | 10/10 | 10/10 |");
  } finally { rmSync(directory, { recursive: true, force: true }); }
}, 60_000);

it("keeps practice requests apart from measured ones, with half of the latter depending on a result", () => {
  expect(new Set([...decisionScenarios, ...practiceScenarios].map(s => s.id)).size).toBe(13);
  expect(decisionScenarios.filter(s => s.afterResult)).toHaveLength(5);
  const level = (word: string) => words.filter(entry => entry.word === word).map(entry => entry.cefr);
  expect([level("purchase"), level("huge"), level("enormous"), level("achieve")]).toEqual([["B2"], ["B1"], ["A2"], ["A2"]]);
  expect([...new Set(words.filter(entry => entry.word.startsWith("eco") && entry.cefr === "B2").map(entry => entry.word))].sort()).toEqual(["economical", "economist"]);
  expect(words.some(entry => entry.word === "furious")).toBe(false);
});

it.runIf(live === "practice" || live === "test")("measures the agent and both fixed workflows with the real model", async () => {
  const only = process.env.AI_DECISION_SCENARIOS?.split(",");
  const scenarios = (live === "test" ? decisionScenarios : practiceScenarios).filter(s => !only || only.includes(s.id));
  if (only && scenarios.length !== only.length) throw new Error("Unknown AI_DECISION_SCENARIOS id");
  const trials = Number(process.env.AI_DECISION_TRIALS ?? 1);
  if (!Number.isSafeInteger(trials) || trials < 1 || trials > 3) throw new Error("AI_DECISION_TRIALS must be 1 to 3");
  const env = { ...process.env, AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: process.env.AI_FEATURES_ENABLED ?? "true",
    AI_RUN_CAP_MICRO_USD: String(cap), AI_TOTAL_CAP_MICRO_USD: String(cap) };
  const refusal = cliRefusal(env, process.platform);
  if (refusal) throw new Error("Claude CLI refused this run: " + refusal);
  const readConfig = () => readAiConfig(env);
  const ledger = createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap });
  const cli = createClaudeCliProvider({ env, maxBudgetUsd: 0.05 });
  const started = new Date().toISOString();
  const directory = path.join(root, "tmp/ai-016-decision", `${live}-${started.replaceAll(":", "-")}-${process.pid}`);
  mkdirSync(directory, { recursive: true });
  const jsonl = path.join(directory, "ai-016-decision-runs.jsonl"), markdown = path.join(directory, "ai-016-decision.md");
  const log = (data: object) => appendFileSync(jsonl, JSON.stringify(data) + "\n", { mode: 0o600 });
  const code = fingerprint();
  log({ kind: "batch", set: live, model, trials, started, fingerprint: code });
  const rows: Row[] = [];
  for (let trial = 1; trial <= trials; trial++)
    for (const s of scenarios) rows.push(...await runScenario(directory, s, trial, { agent: cli, workflow: cli }, ledger, readConfig, log));
  expect(fingerprint()).toBe(code);
  log({ kind: "end", ledger: ledger.snapshot() });
  writeFileSync(markdown, report(scenarios, rows, trials, [`Lượt chạy thật · ${model} · effort low · ${started} · ${trials} lần · mã đo \`${code.slice(0, 16)}\`.`]));
  console.log(markdown);
  if (live === "test" && !only) for (const file of [jsonl, markdown]) copyFileSync(file, path.join(root, "docs/reviews", path.basename(file)));
}, 55 * 60_000);
