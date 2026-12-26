import "server-only";
import { execFile, spawn as nodeSpawn } from "node:child_process";
import { rmSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Readable, Writable } from "node:stream";
import { readAiConfig } from "../config";
import { AiProviderError, aiEfforts, type AiErrorKind, type AiProvider, type AiRequest, type AiResponse, type AiStopReason } from "../provider";

// Live provider for practice on the developer's own machine (AI-003): runs `claude -p` once per call, using the Claude login
// already on that machine. Learner text reaches an agent program, so the process is locked down (docs/decisions/0009).
// Nothing from the process (stdout, stderr, messages) is ever put into an error or a log.

export const lockedDownFlags = [
  "--tools", "", "--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence", "--setting-sources", "",
  // An `env` block in the user's ~/.claude.json overrides our environment; this settings layer overrides that block.
  "--settings", JSON.stringify({ env: { CLAUDE_CODE_DISABLE_ATTACHMENTS: "1", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" } }),
] as const;
const requiredOptions = ["--print", "--model", "--system-prompt", "--output-format", "--max-budget-usd", "--effort", "--json-schema", ...lockedDownFlags.filter(flag => flag.startsWith("--"))];

// Only these are copied from our environment. API keys and every other secret stay out, so a call uses the local login.
const inheritedVariables = ["HOME", "PATH", "USER", "LOGNAME", "TMPDIR", "LANG"] as const;
const hostedMarkers = ["CI", "VERCEL", "KUBERNETES_SERVICE_HOST", "AWS_LAMBDA_FUNCTION_NAME", "K_SERVICE", "DYNO"] as const;

/**
 * CLI versions on which the live canary passed (tests/unit/ai-claude-cli-live.test.ts). The switch that stops `@path` in a prompt
 * from reading local files is undocumented, so an unknown version is refused rather than trusted.
 */
export const verifiedCliVersions: readonly string[] = ["2.1.112", "2.1.352"];

const defaultTimeoutMs = 55_000; // below the harness's 60 s, so the process is killed before the harness stops waiting
const defaultMaxBudgetUsd = 0.05;
const maxStdoutBytes = 1_000_000;
const modelName = /^claude-[a-z0-9-]{1,60}$/;
const maxSchemaChars = 20_000;

type Environment = Readonly<Record<string, string | undefined>>;
export type CliChild = Readonly<{
  pid?: number | undefined; stdin: Writable; stdout: Readable; stderr: Readable; kill(signal?: NodeJS.Signals): boolean;
  on(event: "error", listener: (error: Error) => void): unknown; on(event: "close", listener: (code: number | null) => void): unknown;
}>;
export type CliSpawn = (command: string, args: readonly string[], options: Readonly<{ cwd: string; env: Record<string, string>; shell: false; detached: true }>) => CliChild;
/** The parts of `process` used to end children when we are ended. */
export type HostProcess = Readonly<{
  pid: number; kill(pid: number, signal: NodeJS.Signals): unknown; listenerCount(event: string): number;
  on(event: string, listener: () => void): unknown; off(event: string, listener: () => void): unknown;
}>;
export type ClaudeCliOptions = Readonly<{
  env: Environment; platform?: NodeJS.Platform; command?: string; timeoutMs?: number; maxBudgetUsd?: number;
  host?: HostProcess; readVersion?: (command: string, env: Record<string, string>) => Promise<string>;
  spawn?: CliSpawn; readHelp?: (command: string, env: Record<string, string>) => Promise<string>; killTree?: (child: CliChild) => void;
}>;

/** Why this machine may not run the adapter, or null. It needs an explicit opt-in on top of the AI-001 switches. */
export const cliRefusal = (env: Environment, platform: NodeJS.Platform): string | null => {
  if (env.NODE_ENV === "production") return "production";
  // An allow-list: an unset or unfamiliar value is not a developer machine. The hosting markers below are a second layer.
  if (env.NODE_ENV !== "development" && env.NODE_ENV !== "test") return "not_development";
  if (hostedMarkers.some(name => (env[name] ?? "") !== "")) return "hosted_environment";
  if (platform !== "darwin" && platform !== "linux") return "unsupported_platform";
  if (env.AI_PROVIDER !== "claude-cli") return "not_selected";
  return readAiConfig(env).enabled ? null : "ai_disabled";
};

const childEnvironment = (env: Environment, maxOutputTokens?: number, withEffort = false): Record<string, string> => ({
  ...Object.fromEntries(inheritedVariables.flatMap(name => (env[name] === undefined ? [] : [[name, env[name]]]))),
  // `npm run` puts node_modules/.bin first: a dependency must not be able to supply its own `claude`.
  ...(env.PATH === undefined ? {} : { PATH: env.PATH.split(":").filter(entry => entry.startsWith("/") && !entry.includes("/node_modules/")).join(":") }),
  // Without this the CLI reads any `@/path` in the prompt from disk and sends the file, even with every tool disabled.
  CLAUDE_CODE_DISABLE_ATTACHMENTS: "1",
  CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1",
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  CLAUDE_CODE_MAX_RETRIES: "0", // the harness owns retries, and counts each one against the budget
  MAX_THINKING_TOKENS: "0", // stops the CLI asking for a thinking budget, which fails a small cap; the model may still think
  ...(maxOutputTokens === undefined ? {} : { CLAUDE_CODE_MAX_OUTPUT_TOKENS: String(maxOutputTokens) }),
  // Without this the CLI silently drops `--effort` for a model it does not know, as seen with claude-haiku-5-5 (undocumented).
  ...(withEffort ? { CLAUDE_CODE_ALWAYS_ENABLE_EFFORT: "1" } : {}),
});

const cliOutput = (argument: "--help" | "--version") => (command: string, env: Record<string, string>): Promise<string> => new Promise((resolve, reject) => {
  execFile(command, [argument], { env: env as NodeJS.ProcessEnv, timeout: 20_000, maxBuffer: maxStdoutBytes }, (error, stdout) => (error ? reject(error) : resolve(stdout)));
});

// The child leads its own process group, so a timeout also ends anything it started.
const killGroup = (child: CliChild): void => {
  try { if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL"); else child.kill("SIGKILL"); } catch { child.kill("SIGKILL"); }
};

// Children lead their own process groups, so Ctrl+C does not reach them: end them, and remove their directories, ourselves.
const live = new Set<() => void>();
let unhook: (() => void) | undefined;
const endAll = () => { for (const end of live) end(); live.clear(); };
const track = (host: HostProcess, end: () => void): (() => void) => {
  live.add(end);
  if (!unhook) {
    const signals = ["SIGINT", "SIGTERM", "SIGHUP"] as const;
    const handlers = signals.map(signal => [signal, () => {
      endAll();
      unhook?.();
      // Listening replaced the default "terminate": send the signal again when nobody else is handling it.
      if (host.listenerCount(signal) === 0) host.kill(host.pid, signal);
    }] as const);
    for (const [signal, handler] of handlers) host.on(signal, handler);
    host.on("exit", endAll);
    unhook = () => { for (const [signal, handler] of handlers) host.off(signal, handler); host.off("exit", endAll); unhook = undefined; };
  }
  return () => { live.delete(end); if (live.size === 0) unhook?.(); };
};

const record = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {});
const count = (value: unknown): number | null => (typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null);

const kindOfStatus = (status: number): AiErrorKind =>
  status === 401 ? "authentication" : status === 403 ? "permission" : status === 429 ? "rate_limit" : status === 529 ? "overloaded"
    : status >= 500 ? "server_error" : status >= 400 ? "invalid_request" : "unknown";
const stopReasons: ReadonlySet<string> = new Set(["end_turn", "max_tokens", "refusal", "tool_use", "pause_turn", "stop_sequence", "model_context_window_exceeded"]);

/** Maps the CLI's final JSON object to a response or a typed error. Errors keep `subtype: "success"`, so `is_error` decides. */
export const parseCliResult = (stdout: string, structured = false): AiResponse => {
  let value: unknown;
  try { value = JSON.parse(stdout); } catch { throw new AiProviderError("unknown"); }
  const result = record(value);
  if (result.type !== "result") throw new AiProviderError("unknown");
  const cost = typeof result.total_cost_usd === "number" && Number.isFinite(result.total_cost_usd) && result.total_cost_usd >= 0 ? Math.ceil(result.total_cost_usd * 1_000_000) : undefined;
  const usage = record(result.usage);
  const input = count(usage.input_tokens), output = count(usage.output_tokens);
  const tokens = input === null || output === null ? null
    : { inputTokens: input, outputTokens: output, cacheReadTokens: count(usage.cache_read_input_tokens) ?? 0, cacheWriteTokens: count(usage.cache_creation_input_tokens) ?? 0 };
  const reported = cost === undefined ? {} : { reportedCostMicroUsd: cost };

  if (result.is_error !== false || result.subtype !== "success") {
    const message = typeof result.result === "string" ? result.result : "";
    // The answer was cut off by our own token cap: that is a stop reason, not a failure, and it was paid for.
    if (tokens && /exceeded the \d+ output token maximum/.test(message)) return { text: "", usage: tokens, stopReason: "max_tokens", ...reported };
    const kind: AiErrorKind = result.subtype === "error_max_budget_usd" ? "invalid_request"
      : typeof result.api_error_status === "number" ? kindOfStatus(result.api_error_status)
        : /not logged in|\/login/i.test(message) ? "authentication" : "unknown";
    throw new AiProviderError(kind, undefined, cost);
  }
  // With a schema the answer is `structured_output`; `result` is only the model's closing remark and is never used as the answer.
  const text = structured ? (typeof result.structured_output === "object" && result.structured_output !== null ? JSON.stringify(result.structured_output) : "") : result.result;
  if (typeof text !== "string" || !tokens || typeof result.stop_reason !== "string" || !stopReasons.has(result.stop_reason)) {
    throw new AiProviderError("unknown", undefined, cost);
  }
  // Newer CLIs report `tool_use` for a complete structured answer, because it arrives through their StructuredOutput tool.
  const stopReason = structured && text !== "" && result.stop_reason === "tool_use" ? "end_turn" : result.stop_reason;
  return { text, usage: tokens, stopReason: stopReason as AiStopReason, ...reported };
};

export function createClaudeCliProvider(options: ClaudeCliOptions): AiProvider {
  const configured = options.env.AI_CLAUDE_CLI_PATH;
  const command = options.command ?? configured ?? "claude";
  const host = options.host ?? (process as unknown as HostProcess);
  const readVersion = options.readVersion ?? cliOutput("--version");
  const platform = options.platform ?? process.platform;
  const spawn = options.spawn ?? (nodeSpawn as unknown as CliSpawn);
  const readHelp = options.readHelp ?? cliOutput("--help");
  const killTree = options.killTree ?? killGroup;
  const timeoutMs = options.timeoutMs ?? defaultTimeoutMs;
  const maxBudgetUsd = options.maxBudgetUsd ?? defaultMaxBudgetUsd;
  let checked: Promise<void> | undefined;

  // A CLI update that drops a lock-down flag, or that nobody has qualified, must stop the adapter.
  const checkCli = (): Promise<void> => {
    checked ??= Promise.all([readHelp(command, childEnvironment(options.env)), readVersion(command, childEnvironment(options.env))]).then(([help, version]) => {
      if (!verifiedCliVersions.includes(version.trim().split(/\s+/)[0] ?? "")) throw new AiProviderError("invalid_request");
      const known = new Set(help.match(/--[a-z][a-z-]*/g) ?? []);
      if (!requiredOptions.every(flag => known.has(flag))) throw new AiProviderError("invalid_request");
    }).catch(() => { checked = undefined; throw new AiProviderError("invalid_request"); });
    return checked;
  };

  const run = (args: readonly string[], input: string, env: Record<string, string>, cwd: string, signal: AbortSignal | undefined, started: (kill: () => void) => void): Promise<string> =>
    new Promise((resolve, reject) => {
      let child: CliChild;
      try { child = spawn(command, args, { cwd, env, shell: false, detached: true }); } catch { reject(new AiProviderError("invalid_request")); return; }
      started(() => killTree(child));
      const chunks: Buffer[] = [];
      let bytes = 0, done = false;
      const finish = (action: () => void) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        signal?.removeEventListener("abort", abort);
        action();
      };
      const stop = (kind: AiErrorKind) => finish(() => { killTree(child); reject(new AiProviderError(kind)); });
      const abort = () => stop("timeout");
      const timer = setTimeout(abort, timeoutMs);
      signal?.addEventListener("abort", abort, { once: true });
      // "error" means the program never started, so nothing was billed.
      child.on("error", () => finish(() => reject(new AiProviderError("invalid_request"))));
      child.stdout.on("data", (chunk: Buffer | string) => {
        const buffer = Buffer.from(chunk);
        bytes += buffer.length;
        if (bytes > maxStdoutBytes) stop("unknown"); else chunks.push(buffer);
      });
      child.stderr.on("data", () => undefined); // drained so the child cannot block on it, never kept
      child.on("close", () => finish(() => resolve(Buffer.concat(chunks).toString("utf8"))));
      child.stdin.on("error", () => undefined); // the child may exit before reading everything
      child.stdin.end(input, "utf8");
      if (signal?.aborted) abort();
    });

  return {
    name: "claude-cli",
    async complete(request: AiRequest, signal?: AbortSignal): Promise<AiResponse> {
      if (cliRefusal(options.env, platform) !== null) throw new AiProviderError("permission");
      if (configured !== undefined && !path.isAbsolute(configured)) throw new AiProviderError("invalid_request");
      const [message, ...rest] = request.messages;
      // `claude -p` takes one prompt. Refuse a conversation rather than flatten it and change who said what.
      if (!message || rest.length > 0 || message.role !== "user" || !modelName.test(request.model)) throw new AiProviderError("invalid_request");
      // It runs with every tool off and cannot return a tool call, so a tool request is refused instead of silently dropped.
      const prompt = message.content;
      if (typeof prompt !== "string" || request.tools !== undefined) throw new AiProviderError("invalid_request");
      if (!Number.isSafeInteger(request.maxOutputTokens) || request.maxOutputTokens < 1) throw new AiProviderError("invalid_request");
      if (request.effort !== undefined && !aiEfforts.includes(request.effort)) throw new AiProviderError("invalid_request");
      const schema = request.jsonSchema === undefined ? undefined : JSON.stringify(request.jsonSchema);
      // The API takes only an object at the top: a `oneOf` there is refused after the process has started.
      if (schema !== undefined && (request.jsonSchema?.type !== "object" || schema.length > maxSchemaChars)) throw new AiProviderError("invalid_request");
      await checkCli();
      if (signal?.aborted) throw new AiProviderError("timeout");
      // The prompt goes on stdin. The system text and schema are our own (never learner text), so they may be arguments.
      const args = ["--print", "--model", request.model, "--system-prompt", request.system ?? "You are a helpful assistant.",
        "--output-format", "json", "--max-budget-usd", String(maxBudgetUsd), ...lockedDownFlags,
        ...(request.effort === undefined ? [] : ["--effort", request.effort]), ...(schema === undefined ? [] : ["--json-schema", schema])];
      const cwd = await mkdtemp(path.join(tmpdir(), "t-english-ai-"));
      // Ends the running child if we are ended first; `end` is replaced once it has started.
      let end = () => undefined as void;
      const untrack = track(host, () => { end(); rmSync(cwd, { recursive: true, force: true }); });
      try {
        const env = childEnvironment(options.env, request.maxOutputTokens, request.effort !== undefined);
        return parseCliResult(await run(args, prompt, env, cwd, signal, kill => { end = kill; }), schema !== undefined);
      } finally {
        untrack();
        await rm(cwd, { recursive: true, force: true }).catch(() => undefined);
      }
    },
  };
}
