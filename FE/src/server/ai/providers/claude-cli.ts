import "server-only";
import { execFile, spawn as nodeSpawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Readable, Writable } from "node:stream";
import { readAiConfig } from "../config";
import { AiProviderError, type AiErrorKind, type AiProvider, type AiRequest, type AiResponse, type AiStopReason } from "../provider";

// Live provider for practice on the developer's own machine (AI-003): runs `claude -p` once per call, using the Claude login
// already on that machine. Learner text reaches an agent program, so the process is locked down (docs/decisions/0009).
// Nothing from the process (stdout, stderr, messages) is ever put into an error or a log.

export const lockedDownFlags = [
  "--tools", "", "--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence", "--setting-sources", "",
] as const;
const requiredOptions = ["--print", "--model", "--system-prompt", "--output-format", "--max-budget-usd", ...lockedDownFlags.filter(flag => flag.startsWith("--"))];

// Only these are copied from our environment. API keys and every other secret stay out, so a call uses the local login.
const inheritedVariables = ["HOME", "PATH", "USER", "LOGNAME", "TMPDIR", "LANG"] as const;
const hostedMarkers = ["CI", "VERCEL", "KUBERNETES_SERVICE_HOST", "AWS_LAMBDA_FUNCTION_NAME", "K_SERVICE", "DYNO"] as const;

const defaultTimeoutMs = 55_000; // below the harness's 60 s, so the process is killed before the harness stops waiting
const defaultMaxBudgetUsd = 0.05;
const maxStdoutBytes = 1_000_000;
const modelName = /^claude-[a-z0-9-]{1,60}$/;

type Environment = Readonly<Record<string, string | undefined>>;
export type CliChild = Readonly<{
  pid?: number | undefined; stdin: Writable; stdout: Readable; stderr: Readable; kill(signal?: NodeJS.Signals): boolean;
  on(event: "error", listener: (error: Error) => void): unknown; on(event: "close", listener: (code: number | null) => void): unknown;
}>;
export type CliSpawn = (command: string, args: readonly string[], options: Readonly<{ cwd: string; env: Record<string, string>; shell: false; detached: true }>) => CliChild;
export type ClaudeCliOptions = Readonly<{
  env: Environment; platform?: NodeJS.Platform; command?: string; timeoutMs?: number; maxBudgetUsd?: number;
  spawn?: CliSpawn; readHelp?: (command: string, env: Record<string, string>) => Promise<string>; killTree?: (child: CliChild) => void;
}>;

/** Why this machine may not run the adapter, or null. It needs an explicit opt-in on top of the AI-001 switches. */
export const cliRefusal = (env: Environment, platform: NodeJS.Platform): string | null => {
  if (env.NODE_ENV === "production") return "production";
  if (hostedMarkers.some(name => (env[name] ?? "") !== "")) return "hosted_environment";
  if (platform !== "darwin" && platform !== "linux") return "unsupported_platform";
  if (env.AI_PROVIDER !== "claude-cli") return "not_selected";
  return readAiConfig(env).enabled ? null : "ai_disabled";
};

const childEnvironment = (env: Environment, maxOutputTokens?: number): Record<string, string> => ({
  ...Object.fromEntries(inheritedVariables.flatMap(name => (env[name] === undefined ? [] : [[name, env[name]]]))),
  CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1",
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  CLAUDE_CODE_MAX_RETRIES: "0", // the harness owns retries, and counts each one against the budget
  MAX_THINKING_TOKENS: "0", // thinking needs at least 1024 output tokens, which would make a small cap fail
  ...(maxOutputTokens === undefined ? {} : { CLAUDE_CODE_MAX_OUTPUT_TOKENS: String(maxOutputTokens) }),
});

const helpText = (command: string, env: Record<string, string>): Promise<string> => new Promise((resolve, reject) => {
  execFile(command, ["--help"], { env: env as NodeJS.ProcessEnv, timeout: 20_000, maxBuffer: maxStdoutBytes }, (error, stdout) => (error ? reject(error) : resolve(stdout)));
});

// The child leads its own process group, so a timeout also ends anything it started.
const killGroup = (child: CliChild): void => {
  try { if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL"); else child.kill("SIGKILL"); } catch { child.kill("SIGKILL"); }
};

const record = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {});
const count = (value: unknown): number | null => (typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null);

const kindOfStatus = (status: number): AiErrorKind =>
  status === 401 ? "authentication" : status === 403 ? "permission" : status === 429 ? "rate_limit" : status === 529 ? "overloaded"
    : status >= 500 ? "server_error" : status >= 400 ? "invalid_request" : "unknown";
const stopReasons: ReadonlySet<string> = new Set(["end_turn", "max_tokens", "refusal", "tool_use"]);

/** Maps the CLI's final JSON object to a response or a typed error. Errors keep `subtype: "success"`, so `is_error` decides. */
export const parseCliResult = (stdout: string): AiResponse => {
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
  if (typeof result.result !== "string" || !tokens || typeof result.stop_reason !== "string" || !stopReasons.has(result.stop_reason)) {
    throw new AiProviderError("unknown", undefined, cost);
  }
  return { text: result.result, usage: tokens, stopReason: result.stop_reason as AiStopReason, ...reported };
};

export function createClaudeCliProvider(options: ClaudeCliOptions): AiProvider {
  const command = options.command ?? "claude";
  const platform = options.platform ?? process.platform;
  const spawn = options.spawn ?? (nodeSpawn as unknown as CliSpawn);
  const readHelp = options.readHelp ?? helpText;
  const killTree = options.killTree ?? killGroup;
  const timeoutMs = options.timeoutMs ?? defaultTimeoutMs;
  const maxBudgetUsd = options.maxBudgetUsd ?? defaultMaxBudgetUsd;
  let checked: Promise<void> | undefined;

  // A CLI update that drops one of the lock-down flags must stop the adapter, not silently run without it.
  const checkFlags = (): Promise<void> => {
    checked ??= readHelp(command, childEnvironment(options.env)).then(help => {
      const known = new Set(help.match(/--[a-z][a-z-]*/g) ?? []);
      if (!requiredOptions.every(flag => known.has(flag))) throw new AiProviderError("invalid_request");
    }).catch(() => { checked = undefined; throw new AiProviderError("invalid_request"); });
    return checked;
  };

  const run = (args: readonly string[], input: string, env: Record<string, string>, cwd: string, signal?: AbortSignal): Promise<string> =>
    new Promise((resolve, reject) => {
      let child: CliChild;
      try { child = spawn(command, args, { cwd, env, shell: false, detached: true }); } catch { reject(new AiProviderError("invalid_request")); return; }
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
      const [message, ...rest] = request.messages;
      // `claude -p` takes one prompt. Refuse a conversation rather than flatten it and change who said what.
      if (!message || rest.length > 0 || message.role !== "user" || !modelName.test(request.model)) throw new AiProviderError("invalid_request");
      if (!Number.isSafeInteger(request.maxOutputTokens) || request.maxOutputTokens < 1) throw new AiProviderError("invalid_request");
      await checkFlags();
      if (signal?.aborted) throw new AiProviderError("timeout");
      // The prompt goes on stdin. The system text is our own template (never learner text), so it may be an argument.
      const args = ["--print", "--model", request.model, "--system-prompt", request.system ?? "You are a helpful assistant.",
        "--output-format", "json", "--max-budget-usd", String(maxBudgetUsd), ...lockedDownFlags];
      const cwd = await mkdtemp(path.join(tmpdir(), "t-english-ai-"));
      try {
        return parseCliResult(await run(args, message.content, childEnvironment(options.env, request.maxOutputTokens), cwd, signal));
      } finally {
        await rm(cwd, { recursive: true, force: true }).catch(() => undefined);
      }
    },
  };
}
