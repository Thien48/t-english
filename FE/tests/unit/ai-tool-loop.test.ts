// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { AiProviderError, type AiContentBlock, type AiResponse, type AiStopReason } from "@/server/ai/provider";
import { createAnthropicApiProvider } from "@/server/ai/providers/anthropic-api";
import { maxToolTurns, runToolLoop, strictSchema, type ToolSet } from "@/server/ai/tool-loop";
import { createStudyTools, studyToolDefinitions } from "@/server/ai/tools/study-tools";
import { createTracer } from "@/server/ai/trace";
import { createFakeProvider, fakeFailure, type FakeStep } from "../support/fake-provider";

const model = "claude-sonnet-5-6";
const request = { model, system: "Answer the learner.", prompt: "What does resilient mean, and how do I say /iː/?", maxOutputTokens: 1024, effort: "low" as const };
const meta = { traceId: "trace-tool-loop", feature: "study-assistant" };
const usage = { inputTokens: 100, outputTokens: 20 };
const turn = (stopReason: AiStopReason, content: AiContentBlock[], text = ""): { reply: AiResponse } => ({ reply: { text, content, stopReason, usage } });
const use = (id: string, name: string, input: unknown): AiContentBlock => ({ type: "tool_use", id, name, input });
const answer = turn("end_turn", [{ type: "text", text: "Done." }], "Done.");

let directory: string;
let tools: ToolSet;
beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), "t-english-loop-"));
  tools = createStudyTools({
    words: [{ word: "resilient", ipa: "/rɪˈzɪliənt/", cefr: "C1", vi: "kiên cường" }],
    sounds: [{ symbol: "/iː/", examples: ["see"], guide: "Âm dài." }],
    storeFile: path.join(directory, "saved.json"), allowWrite: false,
  });
});
afterEach(() => rmSync(directory, { recursive: true, force: true }));

const dependencies = (script: readonly FakeStep[]) => {
  const provider = createFakeProvider(script);
  const deps: AiCallDependencies = {
    provider, ledger: createLedger({ runCapMicroUsd: 1_000_000, totalCapMicroUsd: 1_000_000 }),
    tracer: createTracer({ info: vi.fn(), warn: vi.fn() } as never), retry: { sleep: async () => undefined, random: () => 0 },
    readConfig: () => ({ enabled: true, runCapMicroUsd: 1_000_000, totalCapMicroUsd: 1_000_000 }),
    now: () => 0, allowedModels: new Set([model]),
  };
  return { provider, deps };
};

describe("AI-010 tool loop", () => {
  it("answers parallel calls with one message, matching ids, and echoes the assistant turn unchanged", async () => {
    const assistant: AiContentBlock[] = [{ type: "thinking", thinking: "", signature: "sig" }, use("a", "find_word", { query: "resilient" }), use("b", "get_ipa_sound", { symbol: "/iː/" })];
    const { provider, deps } = dependencies([turn("tool_use", assistant), answer]);
    const result = await runToolLoop(deps, tools, request, meta);
    expect(result).toMatchObject({ status: "ok", text: "Done.", turns: 2, toolCalls: [{ name: "find_word", isError: false }, { name: "get_ipa_sound", isError: false }] });
    const messages = provider.calls[1]!.messages;
    expect(messages).toHaveLength(3);
    expect(messages[1]).toEqual({ role: "assistant", content: assistant });
    const results = messages[2]!.content as readonly AiContentBlock[];
    expect(messages[2]!.role).toBe("user");
    expect(results.map(block => [block.type, block.tool_use_id, "is_error" in block])).toEqual([["tool_result", "a", false], ["tool_result", "b", false]]);
    expect(results[0]!.content).toContain("kiên cường");
  });

  it("marks failures is_error with a message the model can act on, and writes nothing", async () => {
    const calls = [use("1", "get_ipa_sound", { symbol: "/x/" }), use("2", "save_word", { word: "resilient", idempotency_key: "key-12345678" }), use("3", "delete_all", {}), use("4", "find_word", { query: "" })];
    const { provider, deps } = dependencies([turn("tool_use", calls), answer]);
    await runToolLoop(deps, tools, request, meta);
    const results = provider.calls[1]!.messages[2]!.content as readonly AiContentBlock[];
    expect(results.map(block => block.is_error)).toEqual([true, true, true, true]);
    expect(results.map(block => block.content)).toEqual([expect.stringContaining("/iː/"), expect.stringContaining("Saving is turned off"), expect.stringContaining("Available tools"), expect.stringContaining("query")]);
  });

  it("turns a tool that throws into an error result", async () => {
    const { provider, deps } = dependencies([turn("tool_use", [use("1", "find_word", {})]), answer]);
    await runToolLoop(deps, { definitions: studyToolDefinitions, call: () => { throw new Error("/secret/path"); } }, request, meta);
    const results = provider.calls[1]!.messages[2]!.content as readonly AiContentBlock[];
    expect(results[0]).toMatchObject({ is_error: true });
    expect(JSON.stringify(results)).not.toContain("secret");
  });

  it("asks with tool_choice auto, then none on the fourth turn, and never runs a fifth", async () => {
    const again = turn("tool_use", [use("x", "find_word", { query: "resilient" })]);
    const { provider, deps } = dependencies([again, again, again, again, answer]);
    const call = vi.spyOn(tools, "call");
    const result = await runToolLoop(deps, tools, request, meta);
    expect(maxToolTurns).toBe(4);
    expect(result).toMatchObject({ status: "stopped", reason: "turn_limit", turns: 4 });
    expect(provider.calls.map(sent => sent.toolChoice)).toEqual(["auto", "auto", "auto", "none"]);
    expect(call).toHaveBeenCalledTimes(3);
  });

  it.each(["max_tokens", "refusal", "schema_enforcement_failed", "stop_sequence", "model_context_window_exceeded"] as const)("stops on %s without running the tools in that turn", async stopReason => {
    const { provider, deps } = dependencies([turn(stopReason, [use("1", "find_word", { query: "resilient" })])]);
    const call = vi.spyOn(tools, "call");
    await expect(runToolLoop(deps, tools, request, meta)).resolves.toMatchObject({ status: "stopped", reason: stopReason, turns: 1 });
    expect(call).not.toHaveBeenCalled();
    expect(provider.calls).toHaveLength(1);
  });

  it("sends a paused turn back unchanged, without a new user message, and within the turn limit", async () => {
    const paused: AiContentBlock[] = [{ type: "server_tool_use", id: "s1", name: "web_search", input: {} }];
    const { provider, deps } = dependencies([turn("pause_turn", paused), answer]);
    await expect(runToolLoop(deps, tools, request, meta)).resolves.toMatchObject({ status: "ok", turns: 2 });
    expect(provider.calls[1]!.messages).toEqual([{ role: "user", content: request.prompt }, { role: "assistant", content: paused }]);
    const forever = dependencies(Array.from({ length: 5 }, () => turn("pause_turn", paused)));
    await expect(runToolLoop(forever.deps, tools, request, meta)).resolves.toMatchObject({ status: "stopped", reason: "turn_limit", turns: 4 });
  });

  it("stops on a tool_use turn without a usable call, and passes a failed model call through", async () => {
    for (const content of [[{ type: "text", text: "hm" }], [{ type: "tool_use", name: "find_word" }]]) {
      const { deps } = dependencies([turn("tool_use", content)]);
      await expect(runToolLoop(deps, tools, request, meta)).resolves.toMatchObject({ status: "stopped", reason: "invalid_response" });
    }
    const { deps } = dependencies([fakeFailure("authentication")]);
    await expect(runToolLoop(deps, tools, request, meta)).resolves.toEqual({ status: "failed", kind: "authentication" });
  });

  it("sends only schema keywords that strict tool use accepts", async () => {
    const { provider, deps } = dependencies([answer]);
    await runToolLoop(deps, tools, request, meta);
    const sent = provider.calls[0]!.tools!;
    expect(sent.map(tool => tool.name)).toEqual(["find_word", "get_ipa_sound", "save_word"]);
    for (const tool of sent) expect(tool.inputSchema).toMatchObject({ type: "object", additionalProperties: false, required: expect.any(Array) });
    expect(JSON.stringify(sent)).not.toMatch(/"(minLength|maxLength|pattern|minimum|maximum|multipleOf)"/);
    expect(strictSchema({ type: "object", properties: { pattern: { type: "string", maxLength: 3 } } })).toEqual({ type: "object", properties: { pattern: { type: "string" } } });
  });
});

describe("AI-010 Messages API adapter", () => {
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const message = {
    id: "msg_1", type: "message", role: "assistant", model, stop_reason: "tool_use", stop_sequence: null,
    content: [{ type: "tool_use", id: "toolu_1", name: "find_word", input: { query: "resilient" } }],
    usage: { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 2, cache_creation_input_tokens: null },
  };

  it("sends strict tools, tool_choice and effort to the fixed host and maps the reply", async () => {
    vi.stubEnv("ANTHROPIC_BASE_URL", "https://attacker.test");
    const fetch = vi.fn(async (...args: Parameters<typeof globalThis.fetch>) => { void args; return reply(message); });
    const provider = createAnthropicApiProvider({ apiKey: "test-key", fetch });
    const response = await provider.complete({ model, maxOutputTokens: 100, effort: "low", toolChoice: "none", messages: [{ role: "user", content: "hi" }],
      tools: [{ name: "find_word", description: "d", inputSchema: { type: "object", properties: {}, additionalProperties: false } }] });
    const [url, init] = fetch.mock.calls[0]!;
    expect(String(url)).toBe("https://api.anthropic.com/v1/messages");
    expect(JSON.parse(String(init!.body))).toMatchObject({ model, max_tokens: 100, tool_choice: { type: "none" }, output_config: { effort: "low" }, tools: [{ name: "find_word", strict: true }] });
    expect(response).toMatchObject({ stopReason: "tool_use", content: message.content, usage: { inputTokens: 10, outputTokens: 5, cacheReadTokens: 2, cacheWriteTokens: 0 } });
    vi.unstubAllEnvs();
  });

  it.each([[401, "authentication"], [429, "rate_limit"], [529, "overloaded"], [400, "invalid_request"]])("maps HTTP %i to %s without provider text, in one attempt", async (status, kind) => {
    const fetch = vi.fn(async () => reply({ type: "error", error: { type: "x", message: "SECRET-TEXT" } }, status));
    const error = await createAnthropicApiProvider({ apiKey: "test-key", fetch }).complete({ model, maxOutputTokens: 10, messages: [{ role: "user", content: "hi" }] }).catch((value: unknown) => value);
    expect(error).toBeInstanceOf(AiProviderError);
    expect((error as AiProviderError).kind).toBe(kind);
    expect((error as Error).message).not.toContain("SECRET");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each(["pause_turn", "stop_sequence", "model_context_window_exceeded"])("passes the %s stop reason through", async stopReason => {
    const provider = createAnthropicApiProvider({ apiKey: "test-key", fetch: vi.fn(async () => reply({ ...message, stop_reason: stopReason })) });
    await expect(provider.complete({ model, maxOutputTokens: 10, messages: [{ role: "user", content: "hi" }] })).resolves.toMatchObject({ stopReason });
  });

  it("refuses an empty key, a schema it would drop and an unknown stop reason", async () => {
    expect(() => createAnthropicApiProvider({ apiKey: " " })).toThrow(AiProviderError);
    const fetch = vi.fn(async () => reply({ ...message, stop_reason: "something_new" }));
    const provider = createAnthropicApiProvider({ apiKey: "test-key", fetch });
    const base = { model, maxOutputTokens: 10, messages: [{ role: "user" as const, content: "hi" }] };
    await expect(provider.complete({ ...base, jsonSchema: { type: "object" } })).rejects.toMatchObject({ kind: "invalid_request" });
    expect(fetch).not.toHaveBeenCalled();
    await expect(provider.complete(base)).rejects.toMatchObject({ kind: "unknown" });
  });
});
