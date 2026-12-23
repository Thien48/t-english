import { EventEmitter } from "node:events";
import { existsSync } from "node:fs";
import { PassThrough } from "node:stream";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { callModel, type AiCallDependencies } from "@/server/ai/call";
import { AiProviderError, type AiRequest } from "@/server/ai/provider";
import { cliRefusal, createClaudeCliProvider, lockedDownFlags, parseCliResult, type CliChild, type CliSpawn, type ClaudeCliOptions } from "@/server/ai/providers/claude-cli";
import { createTracer } from "@/server/ai/trace";

const env = {
  AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: "1000000", AI_TOTAL_CAP_MICRO_USD: "2000000",
  HOME: "/home/dev", PATH: "/usr/bin", USER: "dev", ANTHROPIC_API_KEY: "sk-ant-secret", DATABASE_URL: "postgres://secret", AUTH_SECRET_KEY: "secret",
};
const help = "--print --model --system-prompt --output-format --max-budget-usd --tools --strict-mcp-config --disable-slash-commands --no-session-persistence --setting-sources";
const request: AiRequest = { model: "claude-haiku-5-5", system: "Stable system.", messages: [{ role: "user", content: "learner private text; rm -rf / $(whoami)" }], maxOutputTokens: 800 };
const result = (overrides: Record<string, unknown> = {}) => JSON.stringify({
  type: "result", subtype: "success", is_error: false, api_error_status: null, result: "answer", stop_reason: "end_turn", total_cost_usd: 0.0000628,
  usage: { input_tokens: 243, output_tokens: 77, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }, ...overrides,
});

type Spawned = { command: string; args: readonly string[]; cwd: string; env: Record<string, string>; shell: boolean; stdin: string; cwdExisted: boolean };
const build = (stdout: string | null, overrides: Partial<ClaudeCliOptions> = {}, startError = false) => {
  const spawned: Spawned[] = [];
  let kills = 0;
  const spawn: CliSpawn = (command, args, options) => {
    const events = new EventEmitter();
    const stdin = new PassThrough(), out = new PassThrough(), err = new PassThrough();
    const seen: Spawned = { command, args, ...options, stdin: "", cwdExisted: existsSync(options.cwd) };
    spawned.push(seen);
    stdin.on("data", (chunk: Buffer) => { seen.stdin += chunk.toString("utf8"); });
    stdin.on("end", () => {
      if (startError) return events.emit("error", new Error("ENOENT secret path"));
      if (stdout === null) return; // never answers
      err.end("stderr with secret");
      out.on("end", () => events.emit("close", 0));
      out.end(stdout);
    });
    return { stdin, stdout: out, stderr: err, kill: () => true, on: events.on.bind(events) } as unknown as CliChild;
  };
  const provider = createClaudeCliProvider({ env, platform: "darwin", spawn, readHelp: async () => help, killTree: () => { kills += 1; }, ...overrides });
  return { provider, spawned, kills: () => kills };
};
const kindOf = async (promise: Promise<unknown>) => {
  try { await promise; } catch (error) {
    if (!(error instanceof AiProviderError)) throw error;
    expect(error.message).not.toMatch(/secret|private|ENOENT/);
    return error.kind;
  }
  throw new Error("expected a failure");
};

describe("claude-cli: the process that is started", () => {
  it("passes the prompt on stdin, never as an argument, without a shell, in a temporary directory that is removed", async () => {
    const { provider, spawned } = build(result());
    await expect(provider.complete(request)).resolves.toEqual({
      text: "answer", stopReason: "end_turn", reportedCostMicroUsd: 63, usage: { inputTokens: 243, outputTokens: 77, cacheReadTokens: 0, cacheWriteTokens: 0 },
    });
    const [call] = spawned;
    expect(call).toMatchObject({ command: "claude", shell: false, stdin: request.messages[0]!.content, cwdExisted: true });
    expect(call!.args.join(" ")).not.toContain("private");
    expect(existsSync(call!.cwd)).toBe(false);
    expect(call!.cwd).not.toContain("t-english/");
  });

  it("locks the agent down and names the model, system text and budget", async () => {
    const { provider, spawned } = build(result());
    await provider.complete(request);
    expect(spawned[0]!.args).toEqual(["--print", "--model", "claude-haiku-5-5", "--system-prompt", "Stable system.", "--output-format", "json", "--max-budget-usd", "0.05", ...lockedDownFlags]);
    expect(spawned[0]!.args[spawned[0]!.args.indexOf("--tools") + 1]).toBe("");
    expect(spawned[0]!.args[spawned[0]!.args.indexOf("--setting-sources") + 1]).toBe("");
    expect(spawned[0]!.args.join(" ")).not.toMatch(/dangerously|--bare|--continue|--resume/);
  });

  it("copies only the few variables it needs, so no key or secret reaches the process", async () => {
    const { provider, spawned } = build(result());
    await provider.complete(request);
    expect(spawned[0]!.env).toEqual({
      HOME: "/home/dev", PATH: "/usr/bin", USER: "dev", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
      CLAUDE_CODE_MAX_RETRIES: "0", MAX_THINKING_TOKENS: "0", CLAUDE_CODE_MAX_OUTPUT_TOKENS: "800",
    });
  });

  it("refuses conversations, odd model names and bad token limits before starting anything", async () => {
    const { provider, spawned } = build(result());
    for (const bad of [
      { ...request, messages: [] }, { ...request, messages: [...request.messages, ...request.messages] }, { ...request, messages: [{ role: "assistant" as const, content: "x" }] },
      { ...request, model: "--dangerously-skip-permissions" }, { ...request, model: "claude-x y" }, { ...request, maxOutputTokens: 0 },
    ]) expect(await kindOf(provider.complete(bad))).toBe("invalid_request");
    expect(spawned).toHaveLength(0);
  });

  it("does not run when the installed CLI no longer lists a lock-down flag, or help cannot be read", async () => {
    for (const readHelp of [async () => help.replace("--strict-mcp-config", ""), async () => help.replace("--tools", "--tools-extra"), async (): Promise<string> => { throw new Error("secret"); }]) {
      const { provider, spawned } = build(result(), { readHelp });
      expect(await kindOf(provider.complete(request))).toBe("invalid_request");
      expect(spawned).toHaveLength(0);
    }
  });

  it("reads the help once", async () => {
    let reads = 0;
    const { provider } = build(result(), { readHelp: async () => { reads += 1; return help; } });
    await provider.complete(request);
    await provider.complete(request);
    expect(reads).toBe(1);
  });
});

describe("claude-cli: where it may run", () => {
  it("is refused in production, hosted or CI environments, on Windows, without opt-in and when AI is off", async () => {
    const cases: [Record<string, string | undefined>, NodeJS.Platform, string][] = [
      [{ ...env, NODE_ENV: "production" }, "darwin", "production"], [{ ...env, CI: "true" }, "linux", "hosted_environment"], [{ ...env, VERCEL: "1" }, "linux", "hosted_environment"],
      [env, "win32", "unsupported_platform"], [{ ...env, AI_PROVIDER: undefined }, "darwin", "not_selected"], [{ ...env, AI_FEATURES_ENABLED: "false" }, "darwin", "ai_disabled"],
      [{ ...env, AI_KILL_SWITCH: "1" }, "darwin", "ai_disabled"],
    ];
    for (const [environment, platform, reason] of cases) {
      expect(cliRefusal(environment, platform)).toBe(reason);
      const { provider, spawned } = build(result(), { env: environment, platform });
      expect(await kindOf(provider.complete(request))).toBe("permission");
      expect(spawned).toHaveLength(0);
    }
    expect(cliRefusal(env, "darwin")).toBeNull();
    expect(cliRefusal({ ...env, NODE_ENV: "development" }, "linux")).toBeNull();
  });
});

describe("claude-cli: results and failures", () => {
  it("trusts is_error over the subtype, and maps the HTTP status", () => {
    for (const [status, kind] of [[400, "invalid_request"], [401, "authentication"], [403, "permission"], [404, "invalid_request"], [429, "rate_limit"], [500, "server_error"], [529, "overloaded"]] as const) {
      expect(() => parseCliResult(result({ is_error: true, api_error_status: status, result: "API Error: secret" }))).toThrow(`AI provider error: ${kind}`);
    }
  });

  it("maps the budget stop, a missing login and anything unrecognised, keeping the reported cost", () => {
    const failure = (stdout: string) => { try { parseCliResult(stdout); } catch (error) { return error as AiProviderError; } throw new Error("expected"); };
    expect(failure(result({ is_error: true, subtype: "error_max_budget_usd", result: undefined }))).toMatchObject({ kind: "invalid_request", reportedCostMicroUsd: 63 });
    expect(failure(result({ is_error: true, result: "Not logged in · Please run /login" })).kind).toBe("authentication");
    for (const odd of ["", "not json", "[]", JSON.stringify({ type: "system" }), result({ is_error: undefined }), result({ result: 5 }), result({ usage: {} }), result({ stop_reason: null }), result({ stop_reason: "stop_sequence" })]) {
      expect(failure(odd).kind, odd).toBe("unknown");
    }
  });

  it("reports an answer cut off by the token cap as a stop reason", () => {
    expect(parseCliResult(result({ is_error: true, result: "API Error: Claude's response exceeded the 40 output token maximum. Set ..." })))
      .toMatchObject({ text: "", stopReason: "max_tokens", reportedCostMicroUsd: 63 });
  });

  it("kills the process on its own timeout and on abort", async () => {
    const slow = build(null, { timeoutMs: 5 });
    expect(await kindOf(slow.provider.complete(request))).toBe("timeout");
    expect(slow.kills()).toBe(1);
    const aborted = build(null);
    const controller = new AbortController();
    const pending = kindOf(aborted.provider.complete(request, controller.signal));
    setTimeout(() => controller.abort(), 5);
    expect(await pending).toBe("timeout");
    expect(aborted.kills()).toBe(1);
  });

  it("kills a process that floods its output, and reports a program that cannot start", async () => {
    const flood = build("x".repeat(1_000_001));
    expect(await kindOf(flood.provider.complete(request))).toBe("unknown");
    expect(flood.kills()).toBe(1);
    expect(await kindOf(build(result(), {}, true).provider.complete(request))).toBe("invalid_request");
  });
});

describe("claude-cli: what the ledger records", () => {
  const call = async (stdout: string) => {
    const lines: string[] = [];
    const ledger = createLedger({ runCapMicroUsd: 1_000_000, totalCapMicroUsd: 2_000_000 });
    const deps: AiCallDependencies = {
      provider: build(stdout).provider, ledger, tracer: createTracer(pino({ base: undefined }, { write: (line: string) => lines.push(line) })),
      retry: { sleep: async () => undefined, random: () => 0 }, readConfig: () => ({ enabled: true, runCapMicroUsd: 1_000_000, totalCapMicroUsd: 2_000_000 }),
      now: () => 1000, allowedModels: new Set(["claude-haiku-5-5"]),
    };
    const outcome = await callModel(deps, request, { traceId: "trace-claude-cli", feature: "writing-feedback" });
    expect(lines.join("")).not.toMatch(/private|secret|answer/);
    return { outcome, ...ledger.snapshot() };
  };

  it("records the larger of the reported cost and the price table", async () => {
    expect(await call(result({ total_cost_usd: 0.0005 }))).toMatchObject({ outcome: { status: "ok", costMicroUsd: 500 }, runSpentMicroUsd: 500, inflightMicroUsd: 0 });
    expect(await call(result({ total_cost_usd: 0 }))).toMatchObject({ outcome: { costMicroUsd: 64 }, runSpentMicroUsd: 64 });
  });

  it("records what a failed call cost, even for a kind that is normally not billed", async () => {
    expect(await call(result({ is_error: true, api_error_status: 400, total_cost_usd: 0.0005 }))).toMatchObject({ outcome: { status: "failed", kind: "invalid_request" }, runSpentMicroUsd: 500, inflightMicroUsd: 0 });
  });
});
