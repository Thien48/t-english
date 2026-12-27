// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { aggregate } from "@/server/ai/orchestrator/aggregate";
import { defaultPlan, sectionsOf } from "@/server/ai/orchestrator/planner";
import { RunBudget } from "@/server/ai/orchestrator/run-budget";
import { runWritingFeedback } from "@/server/ai/orchestrator/run";
import { orchestratorLimits } from "@/server/ai/orchestrator/types";
import { createFakeProvider, fakeFailure, fakeReply, type FakeStep } from "../support/fake-provider";
import { instructions } from "@/server/ai/orchestrator/workers";

const model = "claude-sonnet-5-6";
const source = "Yesterday I go to school and I see my friend.";
const input = { text: source, level: "A2" as const, locale: "vi" as const, goal: "coach" as const };
const reply = (value: unknown, usage?: { inputTokens: number; outputTokens: number; cacheReadTokens?: number; cacheWriteTokens?: number }) => fakeReply(JSON.stringify(value), usage);
const plan = (tasks: unknown[], assessment = "assessable") => reply({ assessment, tasks });
const tasks = [{ part: "errors", section: 1 }, { part: "level" }, { part: "upgrade" }, { part: "vocabulary" }];
const values = {
  errors: reply({ corrections: [] }), level: reply({ estimate: "A2", reason: "Simple sentences." }),
  upgrade: reply({ targetLevel: "B1", text: "Yesterday I went to school and saw my friend.", lessons: [{ phrase: "went to school", why: "Past tense." }] }),
  vocabulary: reply({ type: "report", notes: [] }),
};
function setup(script: readonly FakeStep[], changes: Partial<AiCallDependencies> = {}) {
  const provider = createFakeProvider(script);
  const cap = 1_000_000;
  const ai: AiCallDependencies = { provider, ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: { record: vi.fn() },
    retry: { sleep: async () => {}, random: () => 0, policy: { maxRetries: 0, baseDelayMs: 0, maxDelayMs: 0, maxRetryAfterMs: 0 } },
    readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: () => Date.now(), allowedModels: new Set([model]), ...changes };
  return { ai, provider };
}

it("passes explanation language and exercise context to distinct worker prompts with enough output room", async () => {
  const { ai, provider } = setup([plan(tasks), ...Object.values(values)]);
  await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1, maxEvaluations: 0 } }, input);
  for (const call of provider.calls.slice(1)) {
    expect(call.system).toContain("Vietnamese");
    expect(call.messages[0].content).toContain("exercise level: A2");
    expect(call.system).toContain("English");
    expect(call.effort).toBe("low");
  }
  expect(provider.calls.slice(1).map(call => call.maxOutputTokens)).toEqual([3072, 1024, 3072, 1024]);
  expect(provider.calls[1].system).toContain("real mistakes");
  expect(provider.calls[2].system).toContain("range and control");
  expect(provider.calls[3].system).toContain("same meaning and facts");
  expect(provider.calls[4].system).toContain("find_word");
});

it("keeps successful worker values after a call limit and names planned work that never ran", async () => {
  const { ai, provider } = setup([plan(tasks), values.errors]);
  const result = await runWritingFeedback({ ai, model, limits: { maxCalls: 2, maxConcurrency: 1 } }, input);
  expect(result).toMatchObject({ ok: true, response: { status: "partial", missing: [{ part: "level" }, { part: "upgrade" }, { part: "vocabulary" }] } });
  expect(provider.calls).toHaveLength(2);
});

it("fails when a budget stop happens before any worker succeeds", async () => {
  const { ai } = setup([plan(tasks)]);
  expect(await runWritingFeedback({ ai, model, limits: { maxCalls: 1, maxConcurrency: 1 } }, input)).toMatchObject({ ok: false, reason: "call_limit" });
});

it("does not name a paragraph for a single section and never reports no_errors for missing errors", () => {
  const one = defaultPlan(sectionsOf(source));
  expect(aggregate(source, one, [{ task: one[1]!, value: { part: "level", value: { estimate: "A2", reason: "Simple." } } }])).toMatchObject({ status: "partial", missing: [{ part: "errors" }, { part: "upgrade" }, { part: "vocabulary" }] });
});

it("counts all token buckets and blocks the next physical attempt", async () => {
  const { ai, provider } = setup([fakeReply("{}", { inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4 })]);
  const budget = new RunBudget(ai, { ...orchestratorLimits, maxTokens: 10 });
  const request = { model, maxOutputTokens: 50, messages: [{ role: "user" as const, content: "test" }] };
  await budget.call(request, "test");
  expect((await budget.call(request, "test")).status).toBe("failed");
  expect(budget.stopped).toBe("token_limit");
  expect(provider.calls).toHaveLength(1);
});

it.each(["not_english", "not_a_writing_sample", "unreadable"] as const)("ends on planner assessment %s", async reason => {
  const { ai, provider } = setup([plan([], reason)]);
  expect(await runWritingFeedback({ ai, model }, input)).toMatchObject({ ok: true, response: { status: "cannot_assess", reason } });
  expect(provider.calls).toHaveLength(1);
});

it("uses the default assessable plan for an invalid plan answer", async () => {
  const { ai, provider } = setup([reply({ assessment: "impossible", tasks }), ...Object.values(values)]);
  expect(await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1, maxEvaluations: 0 } }, input)).toMatchObject({ ok: true, response: { status: "no_errors" } });
  expect(provider.calls).toHaveLength(5);
});

it("continues after a worker timeout while the run deadline remains", async () => {
  const scripted = createFakeProvider([plan(tasks), values.errors, values.level, values.upgrade, values.vocabulary]);
  const { ai } = setup([]);
  const provider = { name: "slow-level", complete: async (request: Parameters<typeof scripted.complete>[0], signal?: AbortSignal) => {
    const answer = await scripted.complete(request, signal);
    if (request.system?.includes("range and control")) await new Promise(resolve => setTimeout(resolve, 100));
    return answer;
  } };
  const result = await runWritingFeedback({ ai: { ...ai, provider }, model, limits: { maxConcurrency: 1, workerTimeoutMs: 30, maxRetries: 0 } }, input);
  expect(result).toMatchObject({ ok: true, response: { status: "partial", missing: [{ part: "level" }] } });
  expect(scripted.calls.some(call => call.system?.includes("same meaning and facts"))).toBe(true);
});

it("unescapes upgrade text and phrases before checking them and rejects encoded markup", async () => {
  const selected = [{ part: "errors", section: 1 }, { part: "upgrade" }];
  const good = reply({ targetLevel: "B1", text: "I bought bread &amp; milk.", lessons: [{ phrase: "bread &amp; milk", why: "Natural pairing." }] });
  const { ai } = setup([plan(selected), values.errors, good]);
  expect(await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1 } }, input)).toMatchObject({ ok: true,
    response: { status: "no_errors", upgrade: { text: "I bought bread & milk.", lessons: [{ phrase: "bread & milk" }] } } });
  const bad = reply({ targetLevel: "B1", text: "I bought &lt;script&gt;.", lessons: [{ phrase: "bought &lt;script&gt;", why: "Natural." }] });
  const rejected = await runWritingFeedback({ ai: setup([plan(selected), values.errors, bad, bad]).ai, model, limits: { maxConcurrency: 1 } }, input);
  expect(rejected).toMatchObject({ ok: true, response: { status: "partial", missing: [{ part: "upgrade" }] } });
});

it("looks up vocabulary candidates before accepting suggested replacements", async () => {
  const selected = [{ part: "errors", section: 1 }, { part: "vocabulary" }];
  const report = reply({ type: "report", notes: [{ word: "school", suggestion: "class", why: "More specific." }] });
  const lookup = reply({ type: "lookup", words: ["school"] });
  const { ai, provider } = setup([plan(selected), values.errors, report, lookup, report]);
  const find = vi.fn(() => ({ isError: false, text: '{"words":[]}' }));
  const result = await runWritingFeedback({ ai, model, tools: { definitions: [], call: find }, limits: { maxConcurrency: 1 } }, input);
  expect(result).toMatchObject({ ok: true, response: { status: "no_errors", vocabulary: [{ word: "school" }] } });
  expect(provider.calls[3].messages[0].content).toContain("Invalid or incomplete output");
  expect(find).toHaveBeenCalledWith("find_word", { query: "school", limit: 1 });
});

it("locates a fallback correction in the second section and gives it 4096 output tokens", async () => {
  const long = `${"I walked to school. ".repeat(25)}\n\nI go home. ${"I went home. ".repeat(25)}`;
  expect(sectionsOf(long)).toHaveLength(2);
  const coach = { level: "A2", level_reason: "A short story.", errors: [{ n: 1, quote: "go", corrected: "went", explanation: "Use past tense." }],
    corrected_text: long.replace("go", "[1]went[/1]"), upgrade: { target_level: "B1", text: "I walked home &amp; rested.",
      lessons: [{ phrase: "walked home &amp; rested", why: "It links events." }, { phrase: "walked home", why: "Past tense." }] } };
  const { ai, provider } = setup([plan([{ part: "errors", section: 1 }, { part: "errors", section: 2 }]), fakeReply("{"), fakeReply("{"), fakeReply("{"), fakeReply("{"), reply(coach)]);
  const result = await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1 } }, { ...input, text: long });
  expect(result).toMatchObject({ ok: true, response: { status: "ok", upgrade: { text: "I walked home & rested." } } });
  if (result.ok && "corrections" in result.response) expect(result.response.corrections[0]?.start).toBe(long.indexOf("go"));
  expect(provider.calls.at(-1)?.maxOutputTokens).toBe(4096);
  const unsafeCoach = { ...coach, upgrade: { ...coach.upgrade, text: "&lt;script&gt; walked home.",
    lessons: [{ phrase: "&lt;script&gt;", why: "First." }, { phrase: "walked home", why: "Second." }] } };
  const unsafe = await runWritingFeedback({ ai: setup([plan([{ part: "errors", section: 1 }, { part: "errors", section: 2 }]),
    fakeReply("{"), fakeReply("{"), fakeReply("{"), fakeReply("{"), reply(unsafeCoach)]).ai, model, limits: { maxConcurrency: 1 } }, { ...input, text: long });
  expect(unsafe).toMatchObject({ ok: false, reason: "provider_failed" });
});

it("emits exactly one end event for corrector, failure and worker re-prompt", async () => {
  for (const [script, goal] of [
    [[reply({ status: "ok", corrections: [] })], "correct"],
    [[plan([{ part: "errors", section: 1 }]), fakeReply("{"), fakeReply("{"), fakeReply("{")], "coach"],
  ] as const) {
    const events: { step: string; phase: string; status?: string; reason?: string; costMicroUsd?: number; attempt?: number }[] = [];
    const { ai } = setup(script);
    const result = await runWritingFeedback({ ai, model, sink: event => events.push(event) }, { ...input, goal });
    const ends = events.filter(event => event.step === "end");
    expect(ends).toHaveLength(1);
    expect(ends[0]?.costMicroUsd).toBe(result.costMicroUsd);
    expect(ends[0]?.attempt).toBe(result.calls);
    expect(ends[0]?.status ?? ends[0]?.reason).toBeTruthy();
    if (goal === "coach") expect(events.filter(event => event.step === "worker" && event.phase === "start").map(event => event.attempt)).toEqual([1, 2]);
  }
});

it("emits one end event for early cannot-assess, unsure, and cancellation", async () => {
  const cases = [
    { request: { ...input, text: "Hi" }, script: [] as FakeStep[] },
    { request: { ...input, goal: "auto" as const, request: "Please help me" }, script: [reply({ branch: "coach", confidence: 0.2 })] },
    { request: input, script: [] as FakeStep[], cancelled: true },
  ];
  for (const item of cases) {
    const events: { step: string; status?: string; reason?: string; attempt?: number }[] = [];
    const controller = new AbortController();
    if (item.cancelled) controller.abort();
    const result = await runWritingFeedback({ ai: setup(item.script).ai, model, signal: controller.signal, sink: event => events.push(event) }, item.request);
    expect(events.filter(event => event.step === "end")).toHaveLength(1);
    expect(events.find(event => event.step === "end")?.attempt).toBe(result.calls);
  }
});

it.each(["errors", "level", "upgrade", "vocabulary"] as const)("fault table for %s", async part => {
  for (const fault of ["timeout", "529", "refusal", "invalid"] as const) {
    const selected = [{ part: "errors", section: 1 }, ...(part === "errors" ? [{ part: "level" }] : [{ part }])];
    const bad = fault === "timeout" ? fakeFailure("timeout") : fault === "529" ? fakeFailure("overloaded")
      : fault === "refusal" ? fakeFailure("refusal") : fakeReply("{");
    const script = part === "errors" ? [plan(selected), bad, ...(fault === "invalid" ? [bad] : []), values.level]
      : [plan(selected), values.errors, bad, ...(fault === "invalid" ? [bad] : [])];
    const { ai } = setup(script);
    const result = await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1, maxRetries: 0 } }, input);
    expect(result.ok && result.response.status).not.toBe("no_errors");
    if (result.ok) expect(result.response).toMatchObject({ status: "partial", missing: [part === "errors" ? { part } : { part }] });
  }
});

it("names vocabulary as missing when the fallback answers for a plan that included it", async () => {
  const coach = { level: "A2", level_reason: "A short story.", errors: [{ n: 1, quote: "go", corrected: "went", explanation: "Use past tense." }],
    corrected_text: source.replace("go", "[1]went[/1]"), upgrade: { target_level: "B1", text: "Yesterday I went to school and met my friend.",
      lessons: [{ phrase: "went to school", why: "Past tense." }, { phrase: "met my friend", why: "Natural verb." }] } };
  const { ai } = setup([plan([{ part: "errors", section: 1 }, { part: "vocabulary" }]), ...Array.from({ length: 4 }, () => fakeReply("{")), reply(coach)]);
  expect(await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1 } }, input)).toMatchObject({ ok: true,
    response: { status: "partial", missing: [{ part: "vocabulary" }], corrections: [{ quote: "go" }] } });
});

it("drops vocabulary notes about words the learner did not write", async () => {
  const report = reply({ type: "report", notes: [{ word: "School", suggestion: "class", why: "Specific." }, { word: "banana", suggestion: "fruit", why: "Invented." }] });
  const { ai } = setup([plan([{ part: "errors", section: 1 }, { part: "vocabulary" }]), values.errors, report]);
  const result = await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1 } }, input);
  expect(result.ok && "vocabulary" in result.response && result.response.vocabulary.map(note => note.word)).toEqual(["School"]);
});

const score = (value: number) => ({ score: value, reason: "Evidence." });
const scored = (value: number) => reply({ explanationCorrectness: score(value), meaningPreservation: score(value), oneLevelUpgrade: score(value), learnerClarity: score(value) });
const better = reply({ explanations: [], levelReason: "Clearer reason.", upgrade: { targetLevel: "B1", text: "Yesterday I went to school and met my friend.", lessons: [{ phrase: "met my friend", why: "Natural verb." }] } });

it("evaluates and revises inside the run, ships the best draft and reports each step", async () => {
  const worse = reply({ explanations: [], levelReason: "Worse.", upgrade: { targetLevel: "B1", text: "Yesterday I went there.", lessons: [{ phrase: "went there", why: "Short." }] } });
  const { ai, provider } = setup([plan(tasks), ...Object.values(values), scored(2), better, scored(3), worse, scored(2)]);
  const events: string[] = [];
  const result = await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1 }, sink: event => events.push(`${event.step}:${event.phase}:${event.attempt ?? ""}:${event.status ?? ""}`) }, input);
  expect(result).toMatchObject({ ok: true, calls: 10, response: { status: "no_errors", level: { reason: "Clearer reason." }, upgrade: { text: "Yesterday I went to school and met my friend." } } });
  expect(provider.remaining()).toBe(0);
  expect(events.filter(event => /^(evaluate|revise):end/.test(event))).toEqual(["evaluate:end:1:below_threshold", "revise:end:2:ok", "evaluate:end:2:below_threshold", "revise:end:3:ok", "evaluate:end:3:below_threshold"]);
});

it("keeps the merged answer when the evaluator is down", async () => {
  const { ai } = setup([plan(tasks), ...Object.values(values), fakeFailure("overloaded")]);
  expect(await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1, maxRetries: 0 } }, input)).toMatchObject({ ok: true,
    response: { status: "no_errors", upgrade: { text: "Yesterday I went to school and saw my friend." } } });
});

it("does not repeat a correction as a vocabulary note", async () => {
  const errors = reply({ corrections: [{ quote: "I go", corrected: "I went", category: "grammar", explanation: "Past time." }] });
  const notes = reply({ type: "report", notes: [{ word: "go", suggestion: "went", why: "Past." }, { word: "see", suggestion: "run into", why: "More natural." }] });
  const { ai } = setup([plan([{ part: "errors", section: 1 }, { part: "vocabulary" }]), errors, notes]);
  const result = await runWritingFeedback({ ai, model, limits: { maxConcurrency: 1 } }, input);
  expect(result.ok && "vocabulary" in result.response && result.response.vocabulary.map(note => note.word)).toEqual(["see"]);
});

describe("length limits", () => {
  it("tells every worker how long its notes may be, because a longer answer is thrown away whole", () => {
    for (const [part, instruction] of Object.entries(instructions)) expect(instruction, part).toMatch(/under \d+ characters/);
  });
});
