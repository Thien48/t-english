// @vitest-environment node
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import * as checkpoint from "@/server/ai/agent/checkpoint";
import { resume, runAgent } from "@/server/ai/agent/loop";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { createStudyTools } from "@/server/ai/tools/study-tools";
import { createFakeProvider, fakeReply } from "../support/fake-provider";

const model = "claude-sonnet-5-6";
const runId = "checkpoint-run";
let directory: string;
beforeEach(() => { directory = mkdtempSync(path.join(tmpdir(), "ai-agent-checkpoint-")); });
afterEach(() => { vi.restoreAllMocks(); rmSync(directory, { recursive: true, force: true }); });
const stateFile = () => path.join(directory, "runs", runId, "state.json");
function setup(...actions: unknown[]) {
  const provider = createFakeProvider(actions.map(action => fakeReply(JSON.stringify(action))));
  const caps = { runCapMicroUsd: 1_000_000, totalCapMicroUsd: 1_000_000 };
  const deps: AiCallDependencies = {
    provider, ledger: createLedger(caps), allowedModels: new Set([model]), now: () => 1000, tracer: { record: vi.fn() },
    readConfig: () => ({ enabled: true, ...caps }), retry: { sleep: async () => {}, random: () => 0 },
  };
  const storeFile = path.join(directory, "saved.json");
  const tools = createStudyTools({ storeFile, allowWrite: true, words: [{ word: "cat" }], sounds: [] });
  const options = { directory, runId, model, approvePlan: vi.fn(() => true), approve: vi.fn(() => true), input: { goal: "Save cat", mistakes: [] } };
  return { provider, deps, tools, options, storeFile };
}
const finish = { type: "finish", summary: "Practise cat." };
const escalate = { type: "escalate", reason: "Please review." };

it("recovers a crash after the real save and before the turn checkpoint, with one durable write", async () => {
  const first = setup(
    { type: "plan", steps: [{ id: "s1", goal: "Save cat", mistakeIds: [], doneWhen: { type: "word_saved", word: "cat" } }] },
    { type: "tool", name: "save_word", args: { word: "cat", idempotency_key: "untrusted" } },
  );
  const write = checkpoint.writeCheckpoint;
  const failure = vi.spyOn(checkpoint, "writeCheckpoint").mockImplementation((root, state, create) => {
    if (state.records.length === 1) throw new Error("Power lost before checkpoint");
    write(root, state, create);
  });
  await expect(runAgent(first.deps, first.tools, first.options)).rejects.toThrow("Power lost");
  expect(checkpoint.loadCheckpoint(directory, runId)).toMatchObject({ pendingSave: { stepId: "s1", word: "cat" }, turns: 2, records: [] });
  const before = readFileSync(first.storeFile, "utf8");
  expect(JSON.parse(before)).toMatchObject({ words: ["cat"], keys: [[expect.stringMatching(/^[a-f0-9]{64}$/), "cat"]] });
  failure.mockRestore();

  const second = setup(finish);
  const result = await resume(second.deps, second.tools, second.options);
  expect(result.exit.reason).toBe("completed");
  expect(result.state.turns).toBe(3);
  expect(result.state.records).toHaveLength(1);
  expect(JSON.parse(result.state.records[0].text)).toMatchObject({ repeated: true });
  expect(second.options.approve).not.toHaveBeenCalled();
  expect(readFileSync(second.storeFile, "utf8")).toBe(before);
  expect(checkpoint.loadCheckpoint(directory, runId)).toEqual(result.state);
  expect(statSync(stateFile()).mode & 0o777).toBe(0o600);
  expect(readdirSync(path.dirname(stateFile()))).toEqual(["state.json"]);
  expect(await resume(second.deps, second.tools, second.options)).toEqual(result);
  expect(second.provider.calls).toHaveLength(1);
});

it.each(["../outside", ".", "/outside", "a/b", "a\\b", "a".repeat(65)])("rejects unsafe run ID %s", async unsafe => {
  const { deps, tools, options, provider } = setup();
  await expect(runAgent(deps, tools, { ...options, runId: unsafe })).rejects.toThrow();
  expect(() => checkpoint.loadCheckpoint(directory, unsafe)).toThrow();
  expect(provider.calls).toHaveLength(0);
  expect(readdirSync(directory)).toEqual([]);
});

it.each(["{", '{"version":1}', '{"exit":{"reason":"made_up"}}'])("keeps a damaged file untouched on load, write and restart", async damaged => {
  const { deps, tools, options, provider } = setup(escalate);
  const { state } = await runAgent(deps, tools, options);
  writeFileSync(stateFile(), damaged);
  await expect(resume(deps, tools, options)).rejects.toThrow();
  expect(() => checkpoint.writeCheckpoint(directory, state)).toThrow();
  await expect(runAgent(deps, tools, options)).rejects.toThrow();
  expect(readFileSync(stateFile(), "utf8")).toBe(damaged);
  expect(provider.calls).toHaveLength(1);
});

it("counts the turn and its worst-case cost when the process dies during a model call", async () => {
  const first = setup(escalate);
  const write = checkpoint.writeCheckpoint;
  const failure = vi.spyOn(checkpoint, "writeCheckpoint").mockImplementation((root, state, create) => {
    if (first.provider.calls.length === 1) throw new Error("Power lost during the call");
    write(root, state, create);
  });
  await expect(runAgent(first.deps, first.tools, first.options)).rejects.toThrow("Power lost");
  failure.mockRestore();
  const saved = checkpoint.loadCheckpoint(directory, runId);
  expect(saved.turns).toBe(1);
  expect(saved.costMicroUsd).toBeGreaterThanOrEqual(first.deps.ledger.snapshot().totalSpentMicroUsd);
  expect(saved.costMicroUsd).toBeGreaterThan(0);

  const second = setup(escalate);
  const { state } = await resume(second.deps, second.tools, second.options);
  expect(state.turns).toBe(2);
  expect(state.costMicroUsd).toBe(saved.costMicroUsd + second.deps.ledger.snapshot().totalSpentMicroUsd);
});

it("makes no model call when the checkpoint cannot be written first", async () => {
  const { deps, tools, options, provider } = setup(escalate);
  const write = checkpoint.writeCheckpoint;
  vi.spyOn(checkpoint, "writeCheckpoint").mockImplementation((root, state, create) => {
    if (!create) throw new Error("Disk full");
    write(root, state, create);
  });
  await expect(runAgent(deps, tools, options)).rejects.toThrow("Disk full");
  expect(provider.calls).toHaveLength(0);
  expect(deps.ledger.snapshot()).toMatchObject({ totalSpentMicroUsd: 0, inflightMicroUsd: 0 });
});
