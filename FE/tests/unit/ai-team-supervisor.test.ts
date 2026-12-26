// @vitest-environment node
import { expect, it, vi } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import type { AiProvider, AiRequest, AiResponse } from "@/server/ai/provider";
import { runWorkers, type WorkerEvent } from "@/server/ai/team/supervisor";
import { briefFor, systemText } from "@/server/ai/team/brief";
import { workerIds, type Packet } from "@/server/ai/team/types";
import { createFakeProvider, fakeFailure, fakeReply } from "../support/fake-provider";

const model = "claude-sonnet-5-6";
const packet: Packet = {
  id: "p1", level: "A2", passage: "The cat is asleep.",
  items: [{ id: "q1", question: "What is the cat doing?", key: "A", quote: "The cat is asleep.", explanation: "The cat is asleep.", options: [
    { id: "A", text: "Sleeping" }, { id: "B", text: "Running", note: "The cat is asleep." },
    { id: "C", text: "Eating", note: "No eating is described." }, { id: "D", text: "Singing", note: "No singing is described." },
  ] }],
};
const judgment = (check: "key" | "explanation" | "evidence" | "level") => ({ itemId: "q1", check, verdict: "ok", evidence: check === "level" ? "" : "The cat is asleep.", detail: "Checked." });
const replyFor = (request: AiRequest): AiResponse => {
  const worker = workerIds.find(id => String(request.system).startsWith(systemText(briefFor(id))));
  const text = worker === "solver" ? { type: "report", answers: [{ itemId: "q1", correct: ["A"], evidence: "The cat is asleep.", detail: "Solved." }] } :
    { type: "report", judgments: (worker === "explainer" ? ["key", "explanation"] : worker === "source" ? ["evidence", "level"] : ["key", "explanation", "evidence", "level"]).map(check => judgment(check as "key" | "explanation" | "evidence" | "level")) };
  return { text: JSON.stringify(text), stopReason: "end_turn", usage: { inputTokens: 100, outputTokens: 100 } };
};
function deps(provider: AiProvider, cap = 1_000_000, enabled = true): AiCallDependencies {
  const limits = { runCapMicroUsd: cap, totalCapMicroUsd: cap };
  return { provider, ledger: createLedger(limits), tracer: { record: vi.fn() }, now: () => Date.now(),
    retry: { sleep: async () => {}, random: () => 0 }, readConfig: () => enabled ? { enabled: true, ...limits } : { enabled: false, reason: "kill_switch" },
    allowedModels: new Set([model]) };
}

it("overlaps workers, respects the cap, returns input order, and emits only metadata", async () => {
  let active = 0, peak = 0;
  const provider: AiProvider = { name: "parallel", async complete(request) {
    active += 1; peak = Math.max(peak, active);
    await new Promise(resolve => setTimeout(resolve, 20));
    active -= 1;
    return replyFor(request);
  } };
  const events: WorkerEvent[] = [];
  const result = await runWorkers(deps(provider), ["source", "solver", "explainer", "single", "single"], packet,
    { model, maxConcurrency: 3, sink: event => events.push(event) });
  expect(result.map(entry => entry.worker)).toEqual(["source", "solver", "explainer", "single", "single"]);
  expect(result.every(entry => entry.status === "ok")).toBe(true);
  expect(peak).toBe(3);
  expect(events).toHaveLength(10);
  expect(JSON.stringify(events)).not.toContain(packet.passage);
  await expect(runWorkers(deps(provider), Array(6).fill("single"), packet, { model })).rejects.toThrow(/five/);
  await expect(runWorkers(deps(provider), ["single"], packet, { model, maxConcurrency: 4 })).rejects.toThrow(/1 to 3/);
});

it("supports three identical baseline workers", async () => {
  const provider = createFakeProvider([fakeReply(JSON.stringify({ type: "report", judgments: ["key", "explanation", "evidence", "level"].map(check => judgment(check as "key" | "explanation" | "evidence" | "level")) })),
    fakeReply(JSON.stringify({ type: "report", judgments: ["key", "explanation", "evidence", "level"].map(check => judgment(check as "key" | "explanation" | "evidence" | "level")) })),
    fakeReply(JSON.stringify({ type: "report", judgments: ["key", "explanation", "evidence", "level"].map(check => judgment(check as "key" | "explanation" | "evidence" | "level")) }))]);
  const result = await runWorkers(deps(provider), ["single", "single", "single"], packet, { model });
  expect(result).toHaveLength(3);
  expect(result.every(entry => entry.status === "ok")).toBe(true);
});

it("retries a failed worker once, with a fixed refinement, and sums both attempts", async () => {
  const provider = createFakeProvider([fakeFailure("authentication"), fakeReply(JSON.stringify({ type: "report", answers: [{ itemId: "q1", correct: ["A"], evidence: "The cat is asleep.", detail: "Solved." }] }))]);
  const events: WorkerEvent[] = [];
  const result = await runWorkers(deps(provider), ["solver"], packet, { model, sink: event => events.push(event) });
  expect(result[0]).toMatchObject({ status: "ok", attempts: 2, turns: 2 });
  expect(provider.calls).toHaveLength(2);
  expect(provider.calls[1].system).toContain("Return the complete report in the required JSON shape.");
  expect(events.map(event => [event.phase, event.attempt])).toEqual([["start", 1], ["end", 1], ["start", 2], ["end", 2]]);
});

it("keeps a successful worker when another fails and includes failed-attempt spending", async () => {
  const replies = ["{", "{", "{", JSON.stringify({ type: "report", answers: [{ itemId: "q1", correct: ["A"], evidence: "The cat is asleep.", detail: "Solved." }] })];
  let next = 0;
  const provider: AiProvider = { name: "mixed", async complete(request) {
    if (String(request.system) === systemText(briefFor("explainer"))) return replyFor(request);
    return { ...replyFor(request), text: replies[next++] ?? "{" };
  } };
  const shared = deps(provider);
  const result = await runWorkers(shared, ["solver", "explainer"], packet, { model });
  expect(result.map(entry => entry.status)).toEqual(["ok", "ok"]);
  expect(result[0]).toMatchObject({ attempts: 2, turns: 4 });
  expect(result[0].costMicroUsd).toBeGreaterThan(0);
  expect(result[0].usage.inputTokens).toBe(400);
  expect(result.reduce((sum, entry) => sum + entry.costMicroUsd, 0)).toBe(shared.ledger.snapshot().runSpentMicroUsd);
});

it("does not retry refusal, disabled, or exhausted budget", async () => {
  const refused = createFakeProvider([fakeFailure("refusal")]);
  expect((await runWorkers(deps(refused), ["solver"], packet, { model }))[0]).toMatchObject({ status: "failed", reason: "refusal", attempts: 1 });
  expect(refused.calls).toHaveLength(1);
  const disabled = createFakeProvider([]);
  expect((await runWorkers(deps(disabled, 1_000_000, false), ["solver"], packet, { model }))[0]).toMatchObject({ status: "failed", reason: "disabled", attempts: 1 });
  expect(disabled.calls).toHaveLength(0);
  const blocked = createFakeProvider([]);
  expect((await runWorkers(deps(blocked, 1), ["solver"], packet, { model }))[0]).toMatchObject({ status: "failed", reason: "budget_exhausted", attempts: 1 });
  expect(blocked.calls).toHaveLength(0);
});

it("uses one shared ledger across concurrent requests", async () => {
  let calls = 0;
  const provider: AiProvider = { name: "slow", async complete(request) {
    calls += 1;
    await new Promise(resolve => setTimeout(resolve, 20));
    return replyFor(request);
  } };
  const result = await runWorkers(deps(provider, 15_000), ["solver", "solver", "solver"], packet, { model, maxOutputTokens: 100 });
  expect(result.some(entry => entry.status === "failed" && entry.reason === "budget_exhausted")).toBe(true);
  expect(calls).toBeGreaterThan(0);
  expect(calls).toBeLessThan(3);
});
