// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
import { runAgent } from "@/server/ai/agent/loop";
import type { AgentEvent } from "@/server/ai/agent/trace";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { createStudyTools } from "@/server/ai/tools/study-tools";
import { createFakeProvider, fakeReply } from "../support/fake-provider";

const model = "claude-sonnet-5-6";
const action = (value: object) => fakeReply(JSON.stringify(value));
const input = { goal: "Tra từ đúng", mistakes: [{ id: "m1", quote: "I have a catt.", corrected: "I have a cat.", category: "spelling" }] };

async function trial(onEvent: (event: AgentEvent) => void | Promise<void>, cap = 1_000_000) {
  const directory = mkdtempSync(path.join(tmpdir(), "ai-agent-trace-"));
  try {
    const provider = createFakeProvider([
      action({ type: "plan", steps: [{ id: "lookup", goal: "Tra cat", mistakeIds: ["m1"], doneWhen: { type: "word_found", word: "cat" } }] }),
      action({ type: "tool", name: "find_word", args: { query: "cat" } }),
      action({ type: "finish", summary: "Ôn lại cat." }),
    ]);
    const deps: AiCallDependencies = {
      provider, ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }),
      readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }),
      allowedModels: new Set([model]), tracer: { record: vi.fn() }, now: Date.now,
      retry: { sleep: async () => {}, random: () => 0 },
    };
    const tools = createStudyTools({ words: [{ word: "cat", definition: "an animal" }], sounds: [],
      storeFile: path.join(directory, "saved.json"), allowWrite: true });
    const result = await runAgent(deps, tools, { directory, runId: "trace-run", model, input, approvePlan: () => false, approve: () => false, onEvent });
    return { result, provider };
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

it("emits one structured turn per model call and one aggregate exit", async () => {
  const events: AgentEvent[] = [];
  const { result, provider } = await trial(event => { events.push(event); });
  expect(result.exit.reason).toBe("completed");
  expect(events.map(event => [event.kind, event.turn, event.action])).toEqual([
    ["turn", 1, "plan"], ["turn", 2, "tool"], ["turn", 3, "finish"], ["exit", 3, null],
  ]);
  expect(events.filter(event => event.kind === "turn")).toHaveLength(provider.calls.length);
  expect(events[1]).toMatchObject({ runId: "trace-run", toolName: "find_word", toolArgs: { query: "cat" },
    ok: true, error: null, stopReason: "end_turn", exitReason: null });
  expect(events.slice(0, 3).every(event => event.tokens && event.costMicroUsd >= 0 && event.durationMs >= 0)).toBe(true);
  expect(events[3]).toMatchObject({ kind: "exit", exitReason: "completed", stopReason: null,
    costMicroUsd: result.state.costMicroUsd });
  expect(events[3].durationMs).toBeGreaterThanOrEqual(0);
});

it("ignores synchronous throws and asynchronous rejection from the event sink", async () => {
  const good = await trial(() => undefined);
  const bad = await trial(event => {
    if (event.turn % 2) throw new Error("sink failed");
    return Promise.reject(new Error("sink rejected"));
  });
  expect(bad.result.exit).toEqual(good.result.exit);
  expect(bad.provider.calls).toHaveLength(good.provider.calls.length);
});

it("records the attempted turn and exit when the model cannot receive a budget hold", async () => {
  const events: AgentEvent[] = [];
  const { result, provider } = await trial(event => { events.push(event); }, 1);
  expect(result.exit.reason).toBe("budget_exhausted");
  expect(provider.calls).toHaveLength(0);
  expect(events).toMatchObject([{ kind: "turn", turn: 1, exitReason: "budget_exhausted" },
    { kind: "exit", turn: 1, exitReason: "budget_exhausted" }]);
});
