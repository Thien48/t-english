import { readFileSync } from "node:fs";
import pino from "pino";
import { describe, expect, it, vi } from "vitest";
import { BudgetError, costMicroUsd, createLedger, defaultPrices, maxCallCostMicroUsd } from "@/server/ai/budget";
import { callModel, type AiCallDependencies, type AiCallMeta } from "@/server/ai/call";
import { maxRunCapMicroUsd, maxTotalCapMicroUsd, readAiConfig, type AiConfig } from "@/server/ai/config";
import { AiProviderError, isTransient, type AiProvider, type AiRequest, type AiResponse } from "@/server/ai/provider";
import { defaultRetryPolicy, withRetry } from "@/server/ai/retry";
import { createTracer } from "@/server/ai/trace";
import { createFakeProvider, fakeFailure, fakeReply, type FakeStep } from "../support/fake-provider";

const request: AiRequest = { model: "claude-haiku-5-5", system: "Correct the sentence.", messages: [{ role: "user", content: "She go to school yesterday." }], maxOutputTokens: 500 };
const meta: AiCallMeta = { traceId: "trace-integration", feature: "writing-feedback" };
const enabled: AiConfig = { enabled: true, runCapMicroUsd: 50_000, totalCapMicroUsd: 200_000 };
const worstCase = maxCallCostMicroUsd(defaultPrices, "claude-haiku-5-5", 48, 500); // 48 UTF-8 bytes of input, 500 output tokens
const validEnv = { AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: "100", AI_TOTAL_CAP_MICRO_USD: "1000" };

describe("AI-001 provider contract and fake provider", () => {
  it("plays its script in order, records requests and never touches the network", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const provider = createFakeProvider([fakeReply("She went to school yesterday."), fakeFailure("rate_limit", 1000)]);
    await expect(provider.complete(request)).resolves.toMatchObject({ text: "She went to school yesterday.", stopReason: "end_turn" });
    await expect(provider.complete(request)).rejects.toMatchObject({ kind: "rate_limit", retryAfterMs: 1000 });
    await expect(provider.complete(request)).rejects.toThrow("script exhausted");
    expect(provider.calls).toHaveLength(3);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("classifies only rate limit, overload, server error and timeout as transient", () => {
    for (const kind of ["rate_limit", "overloaded", "server_error", "timeout"] as const) expect(isTransient(kind)).toBe(true);
    for (const kind of ["invalid_request", "authentication", "permission", "refusal", "unknown"] as const) expect(isTransient(kind)).toBe(false);
  });
});

describe("AI-001 pricing", () => {
  it("prices additive usage buckets in integer micro-USD and rounds up", () => {
    expect(costMicroUsd(defaultPrices, "claude-haiku-5-5", { inputTokens: 1000, outputTokens: 1000 })).toBe(600);
    expect(costMicroUsd(defaultPrices, "claude-haiku-5-5", { inputTokens: 1, outputTokens: 0 })).toBe(1);
    expect(costMicroUsd(defaultPrices, "claude-sonnet-5-5", { inputTokens: 600, outputTokens: 0, cacheReadTokens: 400 })).toBe(1240);
    expect(costMicroUsd(defaultPrices, "claude-sonnet-5-5", { inputTokens: 10, outputTokens: 0, cacheReadTokens: 1000 })).toBe(120); // cache reads are not a subset of input
    expect(costMicroUsd(defaultPrices, "claude-haiku-5-5", { inputTokens: 0, outputTokens: 0, cacheWriteTokens: 1000 })).toBe(200); // assumed premium: twice the input price
  });

  it("rejects unknown models, prototype names, missing usage and unsafe numbers instead of treating them as free", () => {
    const usage = { inputTokens: 1, outputTokens: 1 };
    for (const model of ["claude-unknown", "constructor", "__proto__"]) expect(() => costMicroUsd(defaultPrices, model, usage)).toThrow(BudgetError);
    expect(() => costMicroUsd(defaultPrices, "claude-haiku-5-5", undefined as never)).toThrow(BudgetError);
    for (const bad of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 1e305, Number.MAX_SAFE_INTEGER, 100_000_001]) {
      expect(() => costMicroUsd(defaultPrices, "claude-haiku-5-5", { inputTokens: bad, outputTokens: 0 })).toThrow(BudgetError);
    }
    const huge = { m: { inputPerMTok: 1_000_000_000, outputPerMTok: 1_000_000_000 } };
    expect(() => costMicroUsd(huge, "m", { inputTokens: 100_000_000, outputTokens: 0 })).toThrow("overflow");
  });

  it("validates an explicit price table and freezes the default one", () => {
    const ok = { inputPerMTok: 1, outputPerMTok: 1 };
    for (const bad of [{ ...ok, inputPerMTok: Number.NaN }, { ...ok, outputPerMTok: -1 }, { ...ok, inputPerMTok: 0 }, { ...ok, inputPerMTok: "1" }, { ...ok, cacheReadPerMTok: 1.5 }]) {
      expect(() => createLedger({ prices: { m: bad as never }, runCapMicroUsd: 1, totalCapMicroUsd: 1 })).toThrow(BudgetError);
    }
    expect(() => createLedger({ prices: { m: ok }, runCapMicroUsd: 1, totalCapMicroUsd: 1 })).not.toThrow();
    expect(Object.isFrozen(defaultPrices) && Object.isFrozen(defaultPrices["claude-haiku-5-5"])).toBe(true);
  });
});

describe("AI-001 spend ledger reservations", () => {
  it("holds money synchronously against both caps, counting other in-flight holds", () => {
    const ledger = createLedger({ runCapMicroUsd: 1000, totalCapMicroUsd: 5000, totalSpentMicroUsd: 3500 });
    const first = ledger.reserve(400);
    expect(first).not.toBeNull();
    expect(ledger.reserve(700)).toBeNull(); // 400 held + 700 > run cap 1000
    expect(ledger.snapshot().inflightMicroUsd).toBe(400);
    expect(first?.settle("claude-haiku-5-5", { inputTokens: 1000, outputTokens: 1000 })).toEqual({ costMicroUsd: 600, status: "ok", usageValid: true });
    expect(ledger.snapshot()).toMatchObject({ runSpentMicroUsd: 600, totalSpentMicroUsd: 4100, inflightMicroUsd: 0 });
    expect(first?.settle("claude-haiku-5-5", { inputTokens: 1000, outputTokens: 1000 }).costMicroUsd).toBe(0); // settling twice charges nothing more
    expect(ledger.reserve(401)).toBeNull(); // 600 + 401 > 1000
    expect(ledger.reserve(400)?.settle("claude-haiku-5-5", { inputTokens: 1000, outputTokens: 1000 }).status).toBe("budget_exhausted"); // run reaches 1200
  });

  it("enforces the total cap and gives back released holds", () => {
    const ledger = createLedger({ runCapMicroUsd: 10_000, totalCapMicroUsd: 5000, totalSpentMicroUsd: 4500 });
    const hold = ledger.reserve(500);
    expect(hold).not.toBeNull();
    expect(ledger.reserve(1)).toBeNull();
    hold?.release();
    expect(ledger.reserve(500)).not.toBeNull();
    const charged = createLedger({ runCapMicroUsd: 1000, totalCapMicroUsd: 1000 });
    charged.reserve(300)?.settleWorstCase();
    expect(charged.snapshot()).toMatchObject({ runSpentMicroUsd: 300, inflightMicroUsd: 0 });
  });

  it("charges the held worst case and closes the ledger when usage cannot be priced", () => {
    const ledger = createLedger({ runCapMicroUsd: 10_000, totalCapMicroUsd: 10_000 });
    const result = ledger.reserve(300)?.settle("claude-haiku-5-5", undefined as never);
    expect(result).toEqual({ costMicroUsd: 300, status: "budget_exhausted", usageValid: false });
    expect(ledger.reserve(1)).toBeNull();
  });

  it("rejects invalid caps and invalid holds", () => {
    expect(() => createLedger({ runCapMicroUsd: -1, totalCapMicroUsd: 1 })).toThrow(BudgetError);
    expect(() => createLedger({ runCapMicroUsd: 1, totalCapMicroUsd: 1.5 })).toThrow(BudgetError);
    expect(() => createLedger({ runCapMicroUsd: 1, totalCapMicroUsd: 1 }).reserve(-5)).toThrow(BudgetError);
  });
});

describe("AI-001 configuration and kill switch", () => {
  it("is disabled unless explicitly enabled with valid caps", () => {
    expect(readAiConfig({})).toEqual({ enabled: false, reason: "not_enabled" });
    expect(readAiConfig({ AI_FEATURES_ENABLED: "false" })).toEqual({ enabled: false, reason: "not_enabled" });
    expect(readAiConfig(validEnv)).toEqual({ enabled: true, runCapMicroUsd: 100, totalCapMicroUsd: 1000 });
  });

  it("disables instead of throwing on a missing, malformed, inconsistent or oversized cap", () => {
    const invalid = { enabled: false, reason: "invalid_configuration" };
    const caps = (run: string, total: string) => ({ AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: run, AI_TOTAL_CAP_MICRO_USD: total });
    expect(readAiConfig({ AI_FEATURES_ENABLED: "true" })).toEqual(invalid);
    for (const [run, total] of [["abc", "100"], ["0", "100"], ["-5", "100"], ["200", "100"], ["1.5", "100"], [String(maxRunCapMicroUsd + 1), String(maxTotalCapMicroUsd)], ["100", String(maxTotalCapMicroUsd + 1)]]) {
      expect(readAiConfig(caps(run, total))).toEqual(invalid);
    }
    expect(readAiConfig(caps(String(maxRunCapMicroUsd), String(maxTotalCapMicroUsd))).enabled).toBe(true);
  });

  it("trips the kill switch for any value except an explicit off, and it overrides a valid configuration", () => {
    for (const value of ["true", "1", "yes", "on", " TRUE ", "anything"]) expect(readAiConfig({ ...validEnv, AI_KILL_SWITCH: value })).toEqual({ enabled: false, reason: "kill_switch" });
    for (const value of ["false", "0", "no", "off", "", "  "]) expect(readAiConfig({ ...validEnv, AI_KILL_SWITCH: value }).enabled).toBe(true);
  });

  it("fails closed when an AI or provider setting uses a browser-exposed name", () => {
    const names = ["NEXT_PUBLIC_ANTHROPIC_API_KEY", "NEXT_PUBLIC_AI_ENABLED", "NEXT_PUBLIC_LLM_KEY", "NEXT_PUBLIC_OPENAI_API_KEY", "NEXT_PUBLIC_GEMINI_KEY",
      "NEXT_PUBLIC_CLAUDE_MODEL", "NEXT_PUBLIC_GROQ_KEY", "NEXT_PUBLIC_OPENROUTER_KEY", "NEXT_PUBLIC_SERVICE_TOKEN"];
    for (const name of names) expect(readAiConfig({ ...validEnv, [name]: "x" })).toEqual({ enabled: false, reason: "public_setting" });
    expect(readAiConfig({ ...validEnv, NEXT_PUBLIC_API_URL: "http://localhost" }).enabled).toBe(true);
  });

  it("finds no browser-exposed AI setting in FE/.env.example", () => {
    const names = [...readFileSync(`${process.cwd()}/.env.example`, "utf8").matchAll(/^\s*#?\s*(NEXT_PUBLIC_[A-Z0-9_]+)\s*=/gm)].map((match) => match[1] as string);
    for (const name of names) expect(readAiConfig({ ...validEnv, [name]: "x" }), name).not.toEqual({ enabled: false, reason: "public_setting" });
  });
});

describe("AI-001 retry policy", () => {
  const harness = (random = 0.5) => { const sleeps: number[] = []; return { sleeps, deps: { sleep: async (ms: number) => { sleeps.push(ms); }, random: () => random } }; };

  it("retries transient errors with exponential full-jitter backoff and then succeeds", async () => {
    const { sleeps, deps } = harness(0.5);
    const outcomes = [new AiProviderError("overloaded"), new AiProviderError("server_error"), "done"];
    const operation = vi.fn(async () => { const next = outcomes.shift(); if (next instanceof Error) throw next; return next; });
    await expect(withRetry(operation, deps)).resolves.toBe("done");
    expect(operation).toHaveBeenCalledTimes(3);
    expect(sleeps).toEqual([250, 500]); // floor(0.5 * 500), floor(0.5 * 1000)
  });

  it("honours retry-after when it is longer than the backoff and ignores a non-finite one", async () => {
    const longer = harness(0);
    const outcomes = [new AiProviderError("rate_limit", 2000), "ok"];
    await withRetry(async () => { const next = outcomes.shift(); if (next instanceof Error) throw next; return next; }, longer.deps);
    expect(longer.sleeps).toEqual([2000]);
    const nan = harness(0);
    const again = [new AiProviderError("rate_limit", Number.NaN), "ok"];
    await withRetry(async () => { const next = again.shift(); if (next instanceof Error) throw next; return next; }, nan.deps);
    expect(nan.sleeps).toEqual([0]);
  });

  it("gives up after the bounded number of retries and rethrows the last error", async () => {
    const { sleeps, deps } = harness();
    const operation = vi.fn(async () => { throw new AiProviderError("timeout"); });
    await expect(withRetry(operation, deps)).rejects.toMatchObject({ kind: "timeout" });
    expect(operation).toHaveBeenCalledTimes(defaultRetryPolicy.maxRetries + 1);
    expect(sleeps).toHaveLength(defaultRetryPolicy.maxRetries);
  });

  it("does not wait when retry-after is longer than the allowed ceiling", async () => {
    const { sleeps, deps } = harness();
    const operation = vi.fn(async () => { throw new AiProviderError("rate_limit", 120_000); });
    await expect(withRetry(operation, deps)).rejects.toMatchObject({ kind: "rate_limit" });
    expect(operation).toHaveBeenCalledTimes(1);
    expect(sleeps).toEqual([]);
  });

  it("never retries validation, authentication, permission or refusal errors, nor unknown errors", async () => {
    for (const kind of ["invalid_request", "authentication", "permission", "refusal", "unknown"] as const) {
      const { sleeps, deps } = harness();
      const operation = vi.fn(async () => { throw new AiProviderError(kind); });
      await expect(withRetry(operation, deps)).rejects.toMatchObject({ kind });
      expect(operation).toHaveBeenCalledTimes(1);
      expect(sleeps).toEqual([]);
    }
    const plain = vi.fn(async () => { throw new Error("bug"); });
    await expect(withRetry(plain, harness().deps)).rejects.toThrow("bug");
    expect(plain).toHaveBeenCalledTimes(1);
  });

  it("refuses an unbounded or non-finite policy instead of looping forever", async () => {
    const base = defaultRetryPolicy;
    for (const policy of [{ ...base, maxRetries: Number.NaN }, { ...base, maxRetries: Number.POSITIVE_INFINITY }, { ...base, maxRetries: 6 }, { ...base, maxRetries: -1 }, { ...base, baseDelayMs: Number.NaN }]) {
      const operation = vi.fn(async () => "never");
      await expect(withRetry(operation, { ...harness().deps, policy })).rejects.toThrow(RangeError);
      expect(operation).not.toHaveBeenCalled();
    }
  });
});

describe("AI-001 trace redaction", () => {
  const capture = () => { const lines: string[] = []; return { lines, tracer: createTracer(pino({ base: undefined }, { write: (value: string) => lines.push(value) })) }; };
  const good = { traceId: "trace-abcdef12", feature: "writing-feedback", model: "claude-haiku-5-5", status: "ok", inputTokens: 120, outputTokens: 80, costMicroUsd: 52, durationMs: 340 } as const;

  it("logs only the allow-listed fields", () => {
    const { lines, tracer } = capture();
    tracer.record(good);
    expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({ event: "ai_call", trace_id: "trace-abcdef12", feature: "writing-feedback", model: "claude-haiku-5-5", status: "ok", input_tokens: 120, output_tokens: 80, cost_micro_usd: 52, duration_ms: 340 });
  });

  it("drops extra properties, free-text labels and unknown error kinds, and sanitizes numbers", () => {
    const { lines, tracer } = capture();
    tracer.record({ ...good, traceId: "bad id with spaces", feature: "my essay about Alice", model: "model <script>", status: "my private status" as never, inputTokens: -4, outputTokens: Number.NaN, costMicroUsd: 1.9,
      errorKind: "secret prompt text", prompt: "My private essay about Alice", completion: "secret completion", apiKey: "sk-ant-secret", email: "learner@example.test" } as never);
    const logged = lines.join("");
    expect(logged).not.toMatch(/private essay|secret completion|secret prompt|sk-ant|learner@example|bad id|<script>|my essay|private status/);
    expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({ trace_id: "invalid", feature: "invalid", model: "invalid", status: "invalid", input_tokens: 0, output_tokens: 0, cost_micro_usd: 1 });
    expect(JSON.parse(lines[0] ?? "{}")).not.toHaveProperty("error_kind");
  });
});

describe("AI-001 callModel integration", () => {
  type Options = Partial<AiCallDependencies> & { advance?: (ms: number) => void };
  const build = (script: readonly FakeStep[], overrides: Options = {}, ledgerCaps: { run: number; total: number } = { run: 50_000, total: 200_000 }) => {
    const lines: string[] = [];
    let clock = 1000;
    const provider = createFakeProvider(script);
    const sleeps: number[] = [];
    const deps: AiCallDependencies = {
      provider, ledger: createLedger({ runCapMicroUsd: ledgerCaps.run, totalCapMicroUsd: ledgerCaps.total }),
      tracer: createTracer(pino({ base: undefined }, { write: (value: string) => lines.push(value) })),
      retry: { sleep: async (ms) => { sleeps.push(ms); clock += ms; overrides.advance?.(ms); }, random: () => 0 },
      readConfig: () => enabled, now: () => clock, allowedModels: new Set(["claude-haiku-5-5"]), ...overrides,
    };
    return { provider, deps, lines, sleeps, advanceClock: (ms: number) => { clock += ms; } };
  };

  it("calls the provider, records spend and traces without content", async () => {
    const { provider, deps, lines } = build([fakeReply("She went to school yesterday.", { inputTokens: 1000, outputTokens: 1000 })]);
    const result = await callModel(deps, request, meta);
    expect(result).toMatchObject({ status: "ok", costMicroUsd: 600, budgetStatus: "ok" });
    expect(provider.calls).toHaveLength(1);
    expect(deps.ledger.snapshot()).toMatchObject({ runSpentMicroUsd: 600, inflightMicroUsd: 0 });
    expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({ status: "ok", cost_micro_usd: 600, input_tokens: 1000, output_tokens: 1000, trace_id: "trace-integration", feature: "writing-feedback" });
    expect(lines.join("")).not.toMatch(/school|Correct the sentence/);
  });

  it("passes an abort signal to the provider so a hung attempt can be cut off", async () => {
    let seen: AbortSignal | undefined;
    const provider: AiProvider = { name: "spy", complete: async (_request, signal): Promise<AiResponse> => { seen = signal; return { text: "ok", usage: { inputTokens: 1, outputTokens: 1 }, stopReason: "end_turn" }; } };
    const { deps } = build([], { provider });
    await callModel(deps, request, meta);
    expect(seen).toBeInstanceOf(AbortSignal);
  });

  it("does not call the provider when features are disabled", async () => {
    const { provider, deps } = build([fakeReply("never")], { readConfig: () => ({ enabled: false, reason: "not_enabled" }) });
    expect(await callModel(deps, request, meta)).toEqual({ status: "disabled", reason: "not_enabled" });
    expect(provider.calls).toHaveLength(0);
  });

  it("re-reads the kill switch on every attempt, so a call that is already retrying stops", async () => {
    let config: AiConfig = enabled;
    const { provider, deps } = build([fakeFailure("overloaded"), fakeReply("never used")], { readConfig: () => config, advance: () => { config = { enabled: false, reason: "kill_switch" }; } });
    expect(await callModel(deps, request, meta)).toEqual({ status: "disabled", reason: "kill_switch" });
    expect(provider.calls).toHaveLength(1);
  });

  it("stops retrying once the overall deadline has passed", async () => {
    const { provider, deps } = build([fakeFailure("overloaded"), fakeReply("never used")], { deadlineMs: 120_000, advance: () => undefined });
    const wait = deps.retry.sleep;
    const slow: AiCallDependencies = { ...deps, retry: { ...deps.retry, sleep: async (ms) => { await wait(ms + 200_000); } } };
    expect(await callModel(slow, request, meta)).toEqual({ status: "failed", kind: "deadline_exceeded" });
    expect(provider.calls).toHaveLength(1);
  });

  it("never lets parallel calls pass the same budget check: only what fits is sent to the provider", async () => {
    const script = Array.from({ length: 5 }, () => fakeReply("ok", { inputTokens: 48, outputTokens: 10 }));
    const { provider, deps } = build(script, {}, { run: worstCase * 2 + 10, total: 200_000 });
    const results = await Promise.all(Array.from({ length: 5 }, () => callModel(deps, request, meta)));
    expect(results.filter((result) => result.status === "ok")).toHaveLength(2);
    expect(results.filter((result) => result.status === "budget_exhausted")).toHaveLength(3);
    expect(provider.calls).toHaveLength(2);
    expect(deps.ledger.snapshot().inflightMicroUsd).toBe(0);
  });

  it("charges a response whose usage is missing or unusable at the worst case and closes the ledger", async () => {
    for (const usage of [undefined, { inputTokens: 1.5, outputTokens: 1 }, { inputTokens: -1, outputTokens: 1 }]) {
      const { provider, deps } = build([{ reply: { text: "paid but unreadable", usage: usage as never, stopReason: "end_turn" } }, fakeReply("never used")]);
      expect(await callModel(deps, request, meta)).toEqual({ status: "failed", kind: "invalid_usage" });
      expect(deps.ledger.snapshot().runSpentMicroUsd).toBe(worstCase);
      expect(await callModel(deps, request, meta)).toEqual({ status: "budget_exhausted" });
      expect(provider.calls).toHaveLength(1);
    }
  });

  it("charges the worst case for every timed-out attempt but nothing for failures that were not billed", async () => {
    const timeouts = build(Array.from({ length: 4 }, () => fakeFailure("timeout")));
    expect(await callModel(timeouts.deps, request, meta)).toEqual({ status: "failed", kind: "timeout" });
    expect(timeouts.provider.calls).toHaveLength(4);
    expect(timeouts.deps.ledger.snapshot()).toMatchObject({ runSpentMicroUsd: worstCase * 4, inflightMicroUsd: 0 });
    expect(JSON.parse(timeouts.lines[0] ?? "{}")).toMatchObject({ status: "failed", error_kind: "timeout", cost_micro_usd: worstCase * 4 });
    for (const kind of ["overloaded", "rate_limit", "server_error"] as const) {
      const free = build(Array.from({ length: 4 }, () => fakeFailure(kind)));
      expect(await callModel(free.deps, request, meta)).toEqual({ status: "failed", kind });
      expect(free.deps.ledger.snapshot().runSpentMicroUsd).toBe(0);
    }
  });

  // V2 review findings 1 to 3 (2026-12-23): a hold must never outlive its attempt, and only known-unbilled failures are free.
  it("settles the hold when the provider resolves with something that is not a response", async () => {
    for (const reply of [undefined, null, {}, { text: "x" }, 5, "text"]) {
      const provider: AiProvider = { name: "malformed", complete: async () => reply as never };
      const { deps } = build([], { provider });
      expect(await callModel(deps, request, meta)).toEqual({ status: "failed", kind: "invalid_usage" });
      expect(deps.ledger.snapshot()).toMatchObject({ runSpentMicroUsd: worstCase, inflightMicroUsd: 0 });
      expect(await callModel(deps, request, meta)).toEqual({ status: "budget_exhausted" }); // fails closed, like unusable usage
    }
  });

  it("charges the worst case for an error that is not a typed provider error, and for an unknown one", async () => {
    const raw: Error[] = [new Error("ECONNRESET"), new DOMException("The operation was aborted", "AbortError"), new TypeError("fetch failed")];
    for (const error of raw) {
      const provider: AiProvider = { name: "raw", complete: async () => { throw error; } };
      const { deps } = build([], { provider });
      expect(await callModel(deps, request, meta)).toEqual({ status: "failed", kind: "unknown" });
      expect(deps.ledger.snapshot()).toMatchObject({ runSpentMicroUsd: worstCase, inflightMicroUsd: 0 });
    }
    const unknown = build([fakeFailure("unknown")]);
    expect(await callModel(unknown.deps, request, meta)).toEqual({ status: "failed", kind: "unknown" });
    expect(unknown.deps.ledger.snapshot().runSpentMicroUsd).toBe(worstCase);
  });

  it("stops waiting for a provider that ignores the abort signal, charges the attempt and keeps retrying within the limit", async () => {
    const provider: AiProvider = { name: "hung", complete: () => new Promise<AiResponse>(() => undefined) };
    const { deps } = build([], { provider, attemptTimeoutMs: 15 });
    expect(await callModel(deps, request, meta)).toEqual({ status: "failed", kind: "timeout" });
    expect(deps.ledger.snapshot()).toMatchObject({ runSpentMicroUsd: worstCase * 4, inflightMicroUsd: 0 }); // first try and three retries
  });

  it("treats a raw abort error after the harness timeout as a timeout, and ignores a late answer", async () => {
    const provider: AiProvider = {
      name: "late",
      complete: (_request, signal) => new Promise<AiResponse>((resolve, reject) => {
        signal?.addEventListener("abort", () => { reject(new DOMException("aborted", "AbortError")); resolve({ text: "late", usage: { inputTokens: 1, outputTokens: 1 }, stopReason: "end_turn" }); });
      }),
    };
    const { deps, provider: _unused } = build([], { provider, attemptTimeoutMs: 15 });
    void _unused;
    expect(await callModel(deps, request, meta)).toEqual({ status: "failed", kind: "timeout" });
    expect(deps.ledger.snapshot()).toMatchObject({ runSpentMicroUsd: worstCase * 4, inflightMicroUsd: 0 });
  });

  it("does not let a late rejection of an abandoned attempt escape as an unhandled rejection", async () => {
    const unhandled: unknown[] = [];
    const listener = (reason: unknown) => { unhandled.push(reason); };
    process.on("unhandledRejection", listener);
    try {
      const provider: AiProvider = { name: "slow-fail", complete: () => new Promise<AiResponse>((_resolve, reject) => { setTimeout(() => reject(new Error("late failure")), 40); }) };
      const { deps } = build([], { provider, attemptTimeoutMs: 10, retry: { sleep: async () => undefined, random: () => 0, policy: { maxRetries: 0, baseDelayMs: 0, maxDelayMs: 0, maxRetryAfterMs: 0 } } });
      expect(await callModel(deps, request, meta)).toEqual({ status: "failed", kind: "timeout" });
      await new Promise(resolve => setTimeout(resolve, 80));
      expect(unhandled).toEqual([]);
    } finally { process.off("unhandledRejection", listener); }
  });

  it("still releases the hold for failures the provider reported before doing any work", async () => {
    for (const kind of ["invalid_request", "authentication", "permission", "rate_limit", "overloaded", "server_error", "refusal"] as const) {
      const { deps } = build([fakeFailure(kind), fakeFailure(kind), fakeFailure(kind), fakeFailure(kind)]);
      await callModel(deps, request, meta);
      expect(deps.ledger.snapshot()).toMatchObject({ runSpentMicroUsd: 0, inflightMicroUsd: 0 });
    }
  });

  it("re-checks the budget before every retry, so retries cannot exceed the cap", async () => {
    const { provider, deps } = build([fakeFailure("timeout"), fakeReply("never used")], {}, { run: worstCase + 10, total: 200_000 });
    expect(await callModel(deps, request, meta)).toEqual({ status: "budget_exhausted" });
    expect(provider.calls).toHaveLength(1);
  });

  it("does not retry or charge permanent failures", async () => {
    for (const kind of ["authentication", "permission", "invalid_request", "refusal"] as const) {
      const { provider, deps, lines } = build([fakeFailure(kind)]);
      expect(await callModel(deps, request, meta)).toEqual({ status: "failed", kind });
      expect(provider.calls).toHaveLength(1);
      expect(deps.ledger.snapshot().runSpentMicroUsd).toBe(0);
      expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({ status: "failed", error_kind: kind });
    }
  });

  it("refuses models that are not allowed or not priced, and oversized input, without calling the provider", async () => {
    const { provider, deps } = build([fakeReply("never used")], { allowedModels: new Set(["claude-haiku-5-5", "claude-unpriced"]) });
    expect(await callModel(deps, { ...request, model: "claude-opus-5-5" }, meta)).toEqual({ status: "failed", kind: "model_not_allowed" });
    expect(await callModel(deps, { ...request, model: "claude-unpriced" }, meta)).toEqual({ status: "failed", kind: "budget_configuration" });
    expect(await callModel(deps, { ...request, messages: [{ role: "user", content: "a".repeat(200_001) }] }, meta)).toEqual({ status: "failed", kind: "input_too_large" });
    expect(await callModel(deps, { ...request, messages: [{ role: "user", content: "あ".repeat(70_000) }] }, meta)).toEqual({ status: "failed", kind: "input_too_large" }); // 70,000 characters, 210,000 bytes
    expect(provider.calls).toHaveLength(0);
  });

  it("treats the configured caps as authoritative over a ledger built with larger caps", async () => {
    const { provider, deps } = build([fakeReply("never used")], {}, { run: 60_000, total: 200_000 });
    expect(await callModel(deps, request, meta)).toEqual({ status: "failed", kind: "budget_configuration" });
    expect(provider.calls).toHaveLength(0);
  });

  it("keeps a paid success a success when tracing throws, and never logs an unexpected error's text", async () => {
    const throwing = build([fakeReply("ok", { inputTokens: 10, outputTokens: 10 })], { tracer: { record: () => { throw new Error("log sink down"); } } });
    expect((await callModel(throwing.deps, request, meta)).status).toBe("ok");
    const lines: string[] = [];
    const provider: AiProvider = { name: "bad", complete: async () => { throw new Error("secret prompt text sk-ant-key"); } };
    const { deps } = build([], { provider, tracer: createTracer(pino({ base: undefined }, { write: (value: string) => lines.push(value) })) });
    const result = await callModel(deps, request, meta);
    expect(result).toEqual({ status: "failed", kind: "unknown" });
    expect(lines.join("") + JSON.stringify(result)).not.toMatch(/secret prompt|sk-ant/);
  });

  it("marks a success that reaches a cap and uses the trace id of each call", async () => {
    const { deps, lines } = build([fakeReply("ok", { inputTokens: 1000, outputTokens: 1000 })], {}, { run: 700, total: 200_000 });
    expect(await callModel(deps, request, meta)).toMatchObject({ status: "ok", budgetStatus: "ok" });
    expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({ trace_id: "trace-integration" });
    const second = build([fakeReply("ok", { inputTokens: 1000, outputTokens: 1000 })], {}, { run: 600, total: 200_000 });
    expect(await callModel(second.deps, request, { ...meta, traceId: "trace-second-call" })).toMatchObject({ status: "ok", budgetStatus: "budget_exhausted" });
    expect(JSON.parse(second.lines[0] ?? "{}")).toMatchObject({ status: "budget_reached", trace_id: "trace-second-call" });
  });
});

describe("AI-005 prompt reference in traces", () => {
  const event = { traceId: "trace-abcdef12", feature: "writing-feedback", model: "claude-haiku-5-5", status: "ok", inputTokens: 1, outputTokens: 1, costMicroUsd: 1, durationMs: 1 } as const;
  const prompt = { id: "corrector", version: 1, sha256: "a".repeat(64) };
  const logged = (value: unknown) => {
    const lines: string[] = [];
    createTracer(pino({ base: undefined }, { write: (line: string) => lines.push(line) })).record({ ...event, prompt: value as never });
    return { line: lines.join(""), fields: Object.keys(JSON.parse(lines[0] ?? "{}") as object).filter(key => key.startsWith("prompt")) };
  };

  it("logs id, version and hash, and nothing else from the object", () => {
    const { line, fields } = logged({ ...prompt, system: "secret system text" });
    expect(JSON.parse(line)).toMatchObject({ prompt_id: "corrector", prompt_version: 1, prompt_sha256: prompt.sha256 });
    expect(fields).toEqual(["prompt_id", "prompt_version", "prompt_sha256"]);
    expect(line).not.toContain("secret");
  });

  it("drops the whole reference when any part is not what it should be", () => {
    for (const bad of [{ ...prompt, id: "my essay about Alice" }, { ...prompt, version: 0 }, { ...prompt, version: 1.5 }, { ...prompt, version: "private" }, { ...prompt, sha256: "private text" }, { id: "corrector" }]) {
      const { line, fields } = logged(bad);
      expect(fields).toEqual([]);
      expect(line).not.toMatch(/Alice|private/);
    }
  });
});
