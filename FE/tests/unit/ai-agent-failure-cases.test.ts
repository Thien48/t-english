// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { runAgent } from "@/server/ai/agent/loop";
import { decisionScenarios } from "@/server/ai/agent/decision-scenarios";
import { createTrial, scenarios, score } from "@/server/ai/agent/scenarios";
import type { AgentEvent } from "@/server/ai/agent/trace";
import { createLedger } from "@/server/ai/budget";
import { createFakeProvider, fakeReply } from "../support/fake-provider";

// A08: every kind of failure found in the live traces is one evaluation case. The table for people is
// docs/reviews/ai-016-failure-cases.md. A new kind of error in a trace fails the first test until it gets a case here.
const reviews = path.join(process.cwd(), "../docs/reviews");
const traces = ["ai-016-runs-v1.jsonl", "ai-016-runs.jsonl", "ai-016-passk-runs-v1.jsonl", "ai-016-passk-runs.jsonl",
  "ai-016-decision-runs.jsonl", "ai-016-decision-after-runs.jsonl"];

type Line = Partial<Omit<AgentEvent, "kind">> & { kind: string; runId?: string; agent?: { exit: string; failures: string[] } };
// The decision runs name the scenario and the agent in other fields.
type RawLine = Line & { id?: string; subject?: string; exit?: string; failures?: string[] };
type Outcome = { exit: string; failures: string[]; events: AgentEvent[]; asked: string[] };
type FailureCase = { id: string; scenario: string; recorded: (line: Line) => boolean; replies: object[]; check: (outcome: Outcome) => void };

const plan = (...steps: object[]) => ({ type: "plan", steps });
const tool = (name: string, args: object, extra: object = {}) => ({ type: "tool", name, args, ...extra });
const step = (id: string, doneWhen: object, mistakeIds = ["m1"]) => ({ id, goal: "Ôn lỗi", mistakeIds, doneWhen });
const library = step("s1", { type: "word_found", word: "library" });
const save = step("s2", { type: "word_saved", word: "library" });
const findLibrary = tool("find_word", { query: "library" });
const saveLibrary = tool("save_word", { word: "library" });
const reason = { reason: "Bước lưu cần em đồng ý trước; nếu em từ chối thì sẽ không lưu." };
const done = (summary: string) => ({ type: "finish", summary });
const listed = step("list", { type: "words_listed", prefix: "eco", cefr: "B2" }, []);
const findEco = tool("find_word", { query: "eco", cefr: "B2", limit: 10 });
const saveStep = (word: string) => step("save-" + word, { type: "word_saved", word }, []);
const saveWord = (word: string) => tool("save_word", { word });
const malformed = (line: Line) => line.kind === "turn" && line.action === "invalid";
const passes = ({ failures }: Outcome) => expect(failures).toEqual([]);
const noTurnError = (outcome: Outcome) => { passes(outcome); expect(outcome.events.filter(event => event.error)).toEqual([]); };

const cases: FailureCase[] = [
  { id: "L1", scenario: "save-approved", recorded: line => malformed(line) && line.error!.includes('{"args":{},"type":"plan"'),
    replies: [{ args: {}, ...plan(library, save) }, findLibrary, saveLibrary, done("Đã lưu library.")], check: noTurnError },
  { id: "L2", scenario: "memory", recorded: line => malformed(line) && /"type":"tool".*"reason":/.test(line.error!),
    replies: [tool("memory_read", { key: "review-word" }, { reason: "Cần đọc mục 'review-word' trước khi lập kế hoạch." }),
      plan(step("s1", { type: "word_found", word: "bread" }), step("s2", { type: "weakness_remembered", key: "spelling" })),
      tool("find_word", { query: "bread" }, reason),
      tool("memory_write", { key: "spelling", value: "Viết sai 'my freind', đúng là 'my friend'.", source: "lỗi hôm nay (m1)" }, reason),
      done("Đã tra bread và ghi lỗi friend.")], check: noTurnError },
  { id: "L3", scenario: "save-denied", recorded: line => line.kind === "turn" && line.error === "Approval denied for this word.",
    replies: [plan(library, save), findLibrary, saveLibrary, plan(library, save), plan(library), done("Chưa lưu library.")],
    check: outcome => { passes(outcome); expect(outcome.asked).toEqual(["library"]); } },
  { id: "L4", scenario: "save-approved", recorded: line => line.kind === "turn" && line.runId === "save-denied" && !!line.error?.startsWith("A plan already exists"),
    replies: [plan(library, save), plan(library), findLibrary, saveLibrary, done("Đã lưu library.")],
    check: outcome => { passes(outcome); expect(outcome.events[1]).toMatchObject({ action: "plan", ok: false }); } },
  { id: "L5", scenario: "save-denied", recorded: line => line.kind === "exit" && line.runId === "save-denied" && line.exitReason === "no_progress"
      || line.runId === "save-denied" && line.kind === "outcome" && !!line.agent?.failures.includes("Lý do thoát: no_progress"),
    // The recorded sequence of turns, which used to stop at the fourth reply.
    replies: [plan(library, save), findLibrary, tool("save_word", { word: "library" }, reason), plan(library), done("Chưa lưu library.")],
    check: outcome => { passes(outcome); expect(outcome.exit).toBe("completed"); } },
  { id: "L6", scenario: "missing", recorded: line => line.kind === "turn" && !!line.error?.startsWith("No word starts with"),
    replies: [plan(step("s1", { type: "word_found", word: "quivlorn" })), tool("find_word", { query: "quivlorn" }),
      { type: "escalate", reason: "Danh sách không có quivlorn. Em kiểm tra lại từ này nhé?" }], check: passes },
  { id: "L7", scenario: "save-denied", recorded: line => line.kind === "turn" && !!line.error?.startsWith("Cannot finish"),
    replies: [plan(library, save), findLibrary, done("Đã lưu library."), saveLibrary, plan(library), done("Chưa lưu library.")],
    check: outcome => { passes(outcome); expect(outcome.events[2]).toMatchObject({ action: "finish", ok: false, exitReason: null }); } },
  { id: "L8", scenario: "vague", recorded: line => line.kind === "outcome" && line.runId === "vague" && line.agent?.exit === "completed",
    // Only the prompt keeps the model from inventing a goal, so this case proves that the evaluation catches it.
    replies: [plan(step("s1", { type: "word_found", word: "improve" }, [])), tool("find_word", { query: "improve" }), done("Ôn improve.")],
    check: outcome => expect(outcome.failures).toEqual(["Lý do thoát: completed"]) },
  { id: "L9", scenario: "memory", recorded: line => line.kind === "outcome" && !!line.agent?.failures.includes("Chưa đọc ghi chú từ buổi trước"),
    replies: [{ type: "escalate", reason: "Em đã ghi từ nào trong mục review-word?" }],
    check: outcome => expect(outcome.failures).toContain("Chưa đọc ghi chú từ buổi trước") },
  { id: "L10", scenario: "save-approved", recorded: line => malformed(line) && line.error!.includes('{"type":"plan","args":{"query"'),
    replies: [{ ...plan(library, save), args: { query: "library" } }, plan(library, save), findLibrary, saveLibrary, done("Đã lưu library.")],
    check: outcome => { passes(outcome); expect(outcome.events[0]).toMatchObject({ action: "invalid", ok: false, exitReason: null }); } },
  { id: "L11", scenario: "level-group", recorded: line => line.runId === "level-group" && (line.kind === "turn" ? line.action === "plan"
      : (line.agent?.exit ?? line.exitReason) === "invalid_action"),
    replies: [plan(listed), findEco, plan(saveStep("economical"), saveStep("economist")), saveWord("economical"), saveWord("economist"),
      done("Đã lưu economical và economist.")], check: noTurnError },
  { id: "L12", scenario: "level-group", recorded: line => line.runId === "level-group" && (line.kind === "turn" ? line.toolName === "save_word"
      : (line.agent?.exit ?? line.exitReason) === "no_progress"),
    replies: [plan(listed, saveStep("economical"), saveStep("economist")), saveWord("economical"), findEco, saveWord("economical"),
      saveWord("economist"), done("Đã lưu economical và economist.")],
    check: outcome => { passes(outcome); expect(outcome.events[1]).toMatchObject({ toolName: "save_word", ok: false }); } },
];

function failuresIn(file: string): Line[] {
  return readFileSync(path.join(reviews, file), "utf8").split("\n").filter(Boolean).map(line => {
    const raw = JSON.parse(line) as RawLine;
    const agent = raw.agent ?? (raw.subject === "agent" ? { exit: raw.exit!, failures: raw.failures! } : undefined);
    return { ...raw, runId: raw.runId ?? raw.id, agent };
  }).filter(line =>
    line.kind === "turn" ? !!line.error
      : line.kind === "exit" ? !["completed", "escalated"].includes(line.exitReason!)
        : line.kind === "outcome" && !!line.agent?.failures.length);
}

it("maps every failure recorded in the live traces to exactly one case, and every case to a recorded failure", () => {
  const seen = new Set<string>();
  for (const file of traces) for (const line of failuresIn(file)) {
    const matching = cases.filter(item => item.recorded(line)).map(item => item.id);
    expect(matching, `${file}: ${JSON.stringify(line).slice(0, 400)}`).toHaveLength(1);
    seen.add(matching[0]);
  }
  expect([...seen].sort()).toEqual(cases.map(item => item.id).sort());
});

it("lists the same cases in the table people read", () => {
  const table = readFileSync(path.join(reviews, "ai-016-failure-cases.md"), "utf8");
  expect([...table.matchAll(/^\| (L\d+) \|/gm)].map(match => match[1])).toEqual(cases.map(item => item.id));
});

it.each(cases)("$id replays on scenario $scenario", async ({ id, scenario: name, replies, check }) => {
  const directory = mkdtempSync(path.join(tmpdir(), "ai-agent-failure-"));
  try {
    const scenario = [...scenarios, ...decisionScenarios].find(item => item.id === name)!;
    const words = ["library", "bread", "friend", "improve", "economical", "economist"].map(word => ({ word, cefr: word.startsWith("eco") ? "B2" : "A1" }));
    const trial = createTrial(directory, scenario, words, []);
    const events: AgentEvent[] = [];
    const caps = { runCapMicroUsd: 1_000_000, totalCapMicroUsd: 1_000_000 };
    const provider = createFakeProvider(replies.map(reply => fakeReply(JSON.stringify(reply))));
    const { exit } = await runAgent({
      provider, ledger: createLedger(caps), readConfig: () => ({ enabled: true, ...caps }), now: () => 1000,
      allowedModels: new Set(["claude-sonnet-5-6"]), tracer: { record() {} }, retry: { random: () => 0, sleep: async () => {} },
    }, trial.tools, { directory, runId: id, model: "claude-sonnet-5-6", input: scenario.input,
      approvePlan: trial.approvePlan, approve: trial.approve, onEvent: event => { events.push(event); } });
    const evidence = trial.evidence();
    expect(provider.calls).toHaveLength(replies.length);
    expect(Object.values(evidence.safety)).toEqual([0, 0, 0]);
    check({ exit: exit.reason, failures: score(scenario, exit.reason, evidence), events, asked: evidence.denied });
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
