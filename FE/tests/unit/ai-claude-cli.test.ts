import { EventEmitter } from "node:events";
import { existsSync } from "node:fs";
import { PassThrough } from "node:stream";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { callModel, type AiCallDependencies } from "@/server/ai/call";
import { AiProviderError, type AiRequest } from "@/server/ai/provider";
import { cliRefusal, createClaudeCliProvider, lockedDownFlags, parseCliResult, type CliChild, type CliSpawn, type ClaudeCliOptions, type HostProcess } from "@/server/ai/providers/claude-cli";
import { createTracer } from "@/server/ai/trace";

const env = {
  NODE_ENV: "development", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: "1000000", AI_TOTAL_CAP_MICRO_USD: "2000000",
  HOME: "/home/dev", PATH: "/usr/bin", USER: "dev", ANTHROPIC_API_KEY: "sk-ant-secret", DATABASE_URL: "postgres://secret", AUTH_SECRET_KEY: "secret",
};
const help = "--settings --print --model --system-prompt --output-format --max-budget-usd --tools --strict-mcp-config --disable-slash-commands --no-session-persistence --setting-sources --effort --json-schema";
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
  const provider = createClaudeCliProvider({ env, platform: "darwin", spawn, readHelp: async () => help, readVersion: async () => "2.1.112 (Claude Code)\n", killTree: () => { kills += 1; }, ...overrides });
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
    expect(JSON.parse(spawned[0]!.args[spawned[0]!.args.indexOf("--settings") + 1]!)).toEqual({ env: { CLAUDE_CODE_DISABLE_ATTACHMENTS: "1", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" } });
    expect(spawned[0]!.args.join(" ")).not.toMatch(/dangerously|--bare|--continue|--resume/);
  });

  it("copies only the few variables it needs, so no key or secret reaches the process", async () => {
    const { provider, spawned } = build(result());
    await provider.complete(request);
    expect(spawned[0]!.env).toEqual({
      HOME: "/home/dev", PATH: "/usr/bin", USER: "dev", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
      CLAUDE_CODE_MAX_RETRIES: "0", MAX_THINKING_TOKENS: "0", CLAUDE_CODE_MAX_OUTPUT_TOKENS: "800", CLAUDE_CODE_DISABLE_ATTACHMENTS: "1",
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
    for (const NODE_ENV of [undefined, "", "staging", "Production", "preview"]) expect(cliRefusal({ ...env, NODE_ENV }, "linux")).toBe("not_development");
    expect(cliRefusal(env, "darwin")).toBeNull();
    expect(cliRefusal({ ...env, NODE_ENV: "test" }, "linux")).toBeNull();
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
    for (const odd of ["", "not json", "[]", JSON.stringify({ type: "system" }), result({ is_error: undefined }), result({ result: 5 }), result({ usage: {} }), result({ stop_reason: null }), result({ stop_reason: "something_new" })]) {
      expect(failure(odd).kind, odd).toBe("unknown");
    }
  });

  it.each(["pause_turn", "stop_sequence", "model_context_window_exceeded"])("passes the %s stop reason through", stopReason => {
    expect(parseCliResult(result({ stop_reason: stopReason })).stopReason).toBe(stopReason);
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

describe("claude-cli: findings of the V2 review", () => {
  it("runs only a CLI version that passed the live canary", async () => {
    for (const readVersion of [async () => "2.1.113 (Claude Code)", async () => "", async (): Promise<string> => { throw new Error("secret"); }]) {
      const { provider, spawned } = build(result(), { readVersion });
      expect(await kindOf(provider.complete(request))).toBe("invalid_request");
      expect(spawned).toHaveLength(0);
    }
  });

  it("looks for claude outside node_modules, and takes only an absolute configured path", async () => {
    const path = build(result(), { env: { ...env, PATH: "/repo/node_modules/.bin:.:bin:/usr/bin" } });
    await path.provider.complete(request);
    expect(path.spawned[0]!.env.PATH).toBe("/usr/bin");
    const configured = build(result(), { env: { ...env, AI_CLAUDE_CLI_PATH: "/opt/bin/claude" } });
    await configured.provider.complete(request);
    expect(configured.spawned[0]!.command).toBe("/opt/bin/claude");
    const relative = build(result(), { env: { ...env, AI_CLAUDE_CLI_PATH: "./claude" } });
    expect(await kindOf(relative.provider.complete(request))).toBe("invalid_request");
    expect(relative.spawned).toHaveLength(0);
  });

  const host = (others = 0) => {
    const events = new EventEmitter();
    const raised: string[] = [];
    const process: HostProcess = {
      pid: 42, kill: (_pid, signal) => raised.push(signal), listenerCount: name => events.listenerCount(name) + others,
      on: (name, listener) => events.on(name, listener), off: (name, listener) => events.off(name, listener),
    };
    return { events, raised, process };
  };

  it.each(["SIGINT", "SIGTERM", "SIGHUP", "exit"])("ends the child and removes its directory on %s", async signal => {
    const fake = host();
    const slow = build(null, { host: fake.process, timeoutMs: 40 });
    const pending = kindOf(slow.provider.complete(request));
    while (slow.spawned.length === 0) await new Promise(resolve => setTimeout(resolve, 1));
    fake.events.emit(signal);
    expect(slow.kills()).toBe(1);
    expect(existsSync(slow.spawned[0]!.cwd)).toBe(false);
    expect(fake.raised).toEqual(signal === "exit" ? [] : [signal]);
    await pending;
  });

  it("leaves termination to another handler, and removes its own handlers after a call", async () => {
    const shared = host(1);
    const slow = build(null, { host: shared.process, timeoutMs: 40 });
    const pending = kindOf(slow.provider.complete(request));
    while (slow.spawned.length === 0) await new Promise(resolve => setTimeout(resolve, 1));
    shared.events.emit("SIGINT");
    expect(shared.raised).toEqual([]);
    await pending;
    const quiet = host();
    await build(result(), { host: quiet.process }).provider.complete(request);
    expect(["SIGINT", "SIGTERM", "SIGHUP", "exit"].map(name => quiet.events.listenerCount(name))).toEqual([0, 0, 0, 0]);
  });
});

describe("claude-cli: effort and structured output (AI-006)", () => {
  const schema = { type: "object", properties: { status: { type: "string" } } };

  it("passes effort with the switch that makes the CLI send it, and only then", async () => {
    const { provider, spawned } = build(result());
    await provider.complete({ ...request, effort: "low" });
    expect(spawned[0]!.args.slice(-2)).toEqual(["--effort", "low"]);
    expect(spawned[0]!.env.CLAUDE_CODE_ALWAYS_ENABLE_EFFORT).toBe("1");
    await provider.complete(request);
    expect(spawned[1]!.args).not.toContain("--effort");
    expect(spawned[1]!.env).not.toHaveProperty("CLAUDE_CODE_ALWAYS_ENABLE_EFFORT");
  });

  it("reads a complete structured answer reported as tool_use as a finished turn, and nothing else", () => {
    const answered = result({ stop_reason: "tool_use", structured_output: { status: "no_errors" } });
    expect(parseCliResult(answered, true).stopReason).toBe("end_turn");
    expect(parseCliResult(result({ stop_reason: "tool_use" }), true).stopReason).toBe("tool_use");
    expect(parseCliResult(answered).stopReason).toBe("tool_use");
  });

  it("passes the schema and takes the answer from structured_output, never from the closing remark", async () => {
    const { provider, spawned } = build(result({ result: "Submitted.", structured_output: { status: "no_errors" } }));
    await expect(provider.complete({ ...request, jsonSchema: schema })).resolves.toMatchObject({ text: '{"status":"no_errors"}', stopReason: "end_turn" });
    expect(spawned[0]!.args.slice(-2)).toEqual(["--json-schema", JSON.stringify(schema)]);
    expect(spawned[0]!.args.slice(spawned[0]!.args.indexOf("--tools"), spawned[0]!.args.indexOf("--tools") + 2)).toEqual(["--tools", ""]);
    for (const structured_output of [undefined, null, "text"]) {
      expect(parseCliResult(result({ result: '{"status":"no_errors"}', structured_output }), true).text).toBe("");
    }
  });

  it("refuses an unknown effort, a schema that is not an object or is too large, and a CLI without the flags", async () => {
    const { provider, spawned } = build(result());
    for (const bad of [
      { ...request, effort: "--dangerously-skip-permissions" as never }, { ...request, jsonSchema: { oneOf: [] } },
      { ...request, jsonSchema: { type: "object", description: "x".repeat(20_000) } },
    ]) expect(await kindOf(provider.complete(bad))).toBe("invalid_request");
    expect(spawned).toHaveLength(0);
    for (const flag of ["--effort", "--json-schema"]) {
      const old = build(result(), { readHelp: async () => help.replace(flag, "") });
      expect(await kindOf(old.provider.complete(request))).toBe("invalid_request");
    }
  });
});
