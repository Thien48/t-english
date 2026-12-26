// @vitest-environment node
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { expect, it, vi } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { callModel, type AiCallDependencies } from "@/server/ai/call";
import { readAiConfig } from "@/server/ai/config";
import { AiProviderError, type AiProvider } from "@/server/ai/provider";
import { createClaudeCliProvider, type CliChild, type HostProcess } from "@/server/ai/providers/claude-cli";
import { withRetry } from "@/server/ai/retry";
import { runToolLoop } from "@/server/ai/tool-loop";
import { createStudyTools } from "@/server/ai/tools/study-tools";
import { createFakeProvider } from "../support/fake-provider";

const model = "claude-sonnet-5-6", caps = { runCapMicroUsd: 1_000_000, totalCapMicroUsd: 1_000_000 };
const deps = (provider: AiProvider): AiCallDependencies => ({ provider, now: () => 1000, allowedModels: new Set([model]), ledger: createLedger(caps), tracer: { record: vi.fn() }, readConfig: () => ({ enabled: true, ...caps }), retry: { sleep: async () => {}, random: () => 0 } });
const words = createStudyTools({ words: ["cat", "catalog", "cater"].map(word => ({ word })), sounds: [], storeFile: "/nowhere", allowWrite: false });

it("h2-1 counts holds against the total cap", () => {
  const ledger = createLedger({ runCapMicroUsd: 100, totalCapMicroUsd: 10 });
  expect(ledger.reserve(6)).not.toBeNull();
  expect(ledger.reserve(6)).toBeNull();
});
it("h2-2 retries no more than the policy says", async () => {
  let calls = 0;
  await expect(withRetry(async () => { calls++; throw new AiProviderError("rate_limit"); }, { sleep: async () => {}, random: () => 0, policy: { maxRetries: 1, baseDelayMs: 0, maxDelayMs: 0, maxRetryAfterMs: 0 } })).rejects.toThrow();
  expect(calls).toBe(2);
});
it("h2-3 charges an attempt that ended in an unknown error", async () => {
  const shared = deps({ name: "x", complete: async () => { throw new Error("socket"); } });
  await callModel(shared, { model, messages: [{ role: "user", content: "hi" }], maxOutputTokens: 100 }, { traceId: "trace-0001", feature: "f" });
  expect(shared.ledger.snapshot().runSpentMicroUsd).toBeGreaterThan(0);
});
it("h2-4 refuses a public AI setting", () => {
  for (const name of ["NEXT_PUBLIC_AI_MODEL", "NEXT_PUBLIC_ANTHROPIC_API_KEY"]) expect(readAiConfig({ [name]: "x" })).toEqual({ enabled: false, reason: "public_setting" });
});
it("h2-5 adds up the cost of every turn", async () => {
  const usage = { inputTokens: 100, outputTokens: 20 };
  const shared = deps(createFakeProvider([{ reply: { text: "", content: [{ type: "tool_use", id: "a", name: "find_word", input: { query: "cat" } }], stopReason: "tool_use", usage } }, { reply: { text: "ok", stopReason: "end_turn", usage } }]));
  const result = await runToolLoop(shared, words, { model, prompt: "cat?", maxOutputTokens: 100 }, { traceId: "trace-0001", feature: "f" });
  expect(result).toMatchObject({ status: "ok", costMicroUsd: shared.ledger.snapshot().runSpentMicroUsd });
});
const env = { NODE_ENV: "development", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: "1000", AI_TOTAL_CAP_MICRO_USD: "1000", PATH: "/usr/bin:bin:./tools::/opt/bin" };
const help = "--settings --print --model --system-prompt --output-format --max-budget-usd --tools --strict-mcp-config --disable-slash-commands --no-session-persistence --setting-sources --effort --json-schema";
function cli(output: string) {
  const host = Object.assign(new EventEmitter(), { pid: 1, kill: () => true });
  let seen: Record<string, string> = {};
  const provider = createClaudeCliProvider({ env, platform: "darwin", host: host as unknown as HostProcess, readHelp: async () => help, readVersion: async () => "2.1.352", killTree: () => {},
    spawn: (_command, _args, options) => {
      seen = options.env;
      const events = new EventEmitter(), stdin = new PassThrough(), stdout = new PassThrough();
      stdin.resume().on("end", () => { stdout.on("end", () => events.emit("close", 0)); stdout.end(output); });
      return { stdin, stdout, stderr: new PassThrough(), kill: () => true, on: events.on.bind(events) } as unknown as CliChild;
    } });
  return { host, path: () => seen.PATH, run: () => provider.complete({ model, messages: [{ role: "user", content: "hi" }], maxOutputTokens: 10 }) };
}
// First: the hook is shared by the whole module, and a leaked one from another test would hide this.
it("h2-7 removes its signal handlers after a failed call", async () => {
  const test = cli("not json");
  await expect(test.run()).rejects.toThrow();
  expect(test.host.listenerCount("SIGINT")).toBe(0);
});
it("h2-6 gives the child only absolute PATH entries", async () => {
  const test = cli("not json");
  await expect(test.run()).rejects.toThrow();
  expect(test.path()).toBe("/usr/bin:/opt/bin");
});
it("h2-8 gives no cursor after the last full page", () => { expect(JSON.parse(words.call("find_word", { query: "cat", limit: 3 }).text).next_cursor).toBeNull(); });
