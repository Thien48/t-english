// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { parseAction } from "@/server/ai/agent/actions";
import { loadCheckpoint } from "@/server/ai/agent/checkpoint";
import { runAgent } from "@/server/ai/agent/loop";
import { createMemoryTools, withMemoryTools } from "@/server/ai/agent/memory";
import { createLedger } from "@/server/ai/budget";
import { createStudyTools } from "@/server/ai/tools/study-tools";
import { createFakeProvider, fakeReply } from "../support/fake-provider";

// Failures of the first live evaluation (docs/reviews/ai-016-failure-taxonomy-v1.md).
const steps = [{ id: "s1", goal: "g", mistakeIds: [], doneWhen: { type: "word_found", word: "bread" } }];

it("drops the empty args the model adds to a non-tool action, and nothing else", () => {
  expect(parseAction(JSON.stringify({ type: "plan", steps, args: {} }))?.type).toBe("plan");
  expect(parseAction(JSON.stringify({ type: "plan", steps, args: { query: "x" } }))).toBeUndefined();
  expect(parseAction(JSON.stringify({ type: "plan", steps, extra: 1 }))).toBeUndefined();
});

it("drops the reason the model adds to an action other than escalate, and nothing else", () => {
  // The first two are the malformed turns recorded in docs/reviews/ai-016-runs.jsonl and ai-016-passk-runs.jsonl.
  const save = { type: "tool", name: "save_word", args: { word: "library" } };
  const read = { type: "tool", name: "memory_read", args: { key: "review-word" } };
  for (const action of [save, read, { type: "plan", steps }, { type: "finish", summary: "bread" }])
    expect(parseAction(JSON.stringify({ ...action, reason: "Bước lưu cần em đồng ý trước." }))).toEqual(action);
  expect(parseAction(JSON.stringify({ type: "escalate", reason: "Which word?" }))).toEqual({ type: "escalate", reason: "Which word?" });
  expect(parseAction(JSON.stringify({ type: "escalate" }))).toBeUndefined();
  expect(parseAction(JSON.stringify({ ...save, reason: { word: "travel" } }))).toBeUndefined();
  expect(parseAction(JSON.stringify({ ...save, summary: "done" }))).toBeUndefined();
});

it("reads memory before the plan that depends on it, and checkpoints that state", async () => {
  const directory = mkdtempSync(path.join(tmpdir(), "ai-agent-preplan-"));
  try {
    const memory = path.join(directory, "memory");
    createMemoryTools(memory, "learner").call("memory_write", { key: "review-word", value: "bread", source: "earlier" });
    const study = createStudyTools({ words: [{ word: "bread" }], sounds: [], storeFile: path.join(directory, "saved.json"), allowWrite: false });
    const provider = createFakeProvider([
      { type: "tool", name: "memory_read", args: {} }, { type: "plan", steps },
      { type: "tool", name: "find_word", args: { query: "bread" } }, { type: "finish", summary: "bread" },
    ].map(action => fakeReply(JSON.stringify(action))));
    const caps = { runCapMicroUsd: 1_000_000, totalCapMicroUsd: 1_000_000 };
    const result = await runAgent({
      provider, ledger: createLedger(caps), readConfig: () => ({ enabled: true, ...caps }), now: () => 1000,
      allowedModels: new Set(["claude-sonnet-5-6"]), tracer: { record() {} }, retry: { random: () => 0, sleep: async () => {} },
    }, withMemoryTools(study, memory, "learner"), {
      directory, runId: "preplan", model: "claude-sonnet-5-6", input: { goal: "Review my note", mistakes: [] }, approvePlan: () => false, approve: () => false,
    });
    expect(result.exit.reason).toBe("completed");
    expect(loadCheckpoint(directory, "preplan").records.map(record => record.name)).toEqual(["memory_read", "find_word"]);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
