// @vitest-environment node
import { expect, it, vi } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { correctWriting } from "@/server/ai/corrector";
import { validateWritingFeedback } from "@/server/ai/guardrails/output-validator";
import type { AiProvider } from "@/server/ai/provider";
import { briefFor } from "@/server/ai/team/brief";
import { majority, proven } from "@/server/ai/team/reconcile";
import { runWorkers } from "@/server/ai/team/supervisor";
import type { Packet, Review } from "@/server/ai/team/types";
import { runWorker } from "@/server/ai/team/worker";
import type { ToolSet } from "@/server/ai/tool-loop";
import { createFakeProvider, fakeReply, type FakeStep } from "../support/fake-provider";

const model = "claude-sonnet-5-6", caps = { runCapMicroUsd: 1_000_000, totalCapMicroUsd: 1_000_000 };
const deps = (script: FakeStep[] | AiProvider): AiCallDependencies => ({ provider: Array.isArray(script) ? createFakeProvider(script) : script, now: Date.now, allowedModels: new Set([model]), ledger: createLedger(caps), tracer: { record: vi.fn() }, readConfig: () => ({ enabled: true, ...caps }), retry: { sleep: async () => {}, random: () => 0 } });
const quote = "The cat is asleep.";
const packet: Packet = { id: "p1", level: "A2", passage: quote, items: [{ id: "q1", question: "What is the clever cat doing?", key: "A", quote, explanation: quote,
  options: [{ id: "A", text: "Sleeping" }, { id: "B", text: "Running", note: quote }, { id: "C", text: "Eating", note: quote }, { id: "D", text: "Singing", note: quote }] }] };
const judge = (check: string) => ({ itemId: "q1", check, verdict: "ok", evidence: quote, detail: "" });
const act = (value: unknown) => fakeReply(JSON.stringify(value));
const solved = act({ type: "report", answers: [{ itemId: "q1", correct: ["A"], evidence: quote, detail: "" }] });

it("h3-1 refuses a report that repeats one check and skips another", async () => {
  const repeated = act({ type: "report", judgments: [judge("key"), judge("key")] });
  expect((await runWorker(deps(Array.from({ length: 6 }, () => repeated)), briefFor("explainer"), packet, { model })).status).toBe("failed");
});
const cat: ToolSet = { definitions: [], call: () => ({ isError: false, text: JSON.stringify({ words: [{ word: "cat", cefr: "B2" }, { word: "cat", cefr: "A1" }], next_cursor: null }) }) };
const lookup = act({ type: "lookup", words: ["cat"] }), sourced = act({ type: "report", judgments: [judge("evidence"), judge("level")] });
it("h3-2 takes the lowest listed level", async () => {
  expect(await runWorker(deps([lookup, sourced]), briefFor("source"), packet, { model, tools: cat })).toMatchObject({ status: "ok", lookups: [{ word: "cat", level: "A1" }] });
});
it("h3-3 gives a later turn only the time that is left", async () => {
  const timeout = vi.spyOn(AbortSignal, "timeout");
  const script = createFakeProvider([lookup, sourced]);
  await runWorker(deps({ name: "slow", complete: async request => { await new Promise(resolve => setTimeout(resolve, 40)); return script.complete(request); } }), { ...briefFor("source"), timeoutMs: 5000 }, packet, { model, tools: cat });
  expect(timeout.mock.calls[1][0]).toBeLessThan(4980);
  timeout.mockRestore();
});
it("h3-4 does not call a word at the packet's level too hard", () => {
  expect(proven(packet, { itemId: "q1", check: "level", verdict: "defect", evidence: "clever", detail: "" }, [{ word: "clever", level: "A2" }])).toBe(false);
});
it("h3-5 keeps an item that two of three send to a person", () => {
  const review = (status: "ok" | "needs_person"): Review => ({ packetId: "p1", failed: [], decisions: [{ packetId: "p1", itemId: "q1", check: "key", claims: [], missing: [], rule: "agreed", status }] });
  expect(majority([review("needs_person"), review("needs_person"), review("ok")]).decisions[0].status).toBe("needs_person");
});
it("h3-6 keeps the cost of a failed first attempt", async () => {
  const shared = deps([{ reply: { text: "", stopReason: "max_tokens", usage: { inputTokens: 100, outputTokens: 100 } } }, solved]);
  const [outcome] = await runWorkers(shared, ["solver"], packet, { model });
  expect(outcome).toMatchObject({ status: "ok", attempts: 2, costMicroUsd: shared.ledger.snapshot().runSpentMicroUsd });
});
it("h3-7 accepts a quote with an escaped character", async () => {
  const reply = act({ status: "ok", corrections: [{ quote: "Tom &amp; Ann goes", corrected: "Tom &amp; Ann go", category: "grammar", explanation: "Use the plural verb." }] });
  expect(await correctWriting(deps([reply]), { text: "Tom & Ann goes home.", level: "B1", locale: "en" })).toMatchObject({ status: "ok", feedback: { corrections: [{ quote: "Tom & Ann goes" }] } });
});
it("h3-8 refuses hidden characters in the explanation", () => {
  const raw = JSON.stringify({ status: "ok", corrections: [{ quote: "he go", corrected: "he goes", category: "grammar", explanation: "Use\u200B the verb." }] });
  expect(validateWritingFeedback(raw, "he go home")).toMatchObject({ ok: false, reason: "unsafe_content" });
});
