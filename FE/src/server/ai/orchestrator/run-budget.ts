import "server-only";
import { randomUUID } from "node:crypto";
import { createLedger } from "../budget";
import { callModel, type AiCallDependencies, type AiCallResult } from "../call";
import { AiProviderError, type AiRequest } from "../provider";
import { correctorEffort } from "../corrector";
import { measuredLedger } from "../team/worker";
import type { StopReason, OrchestratorLimits } from "./types";
import { CircuitBreaker } from "./circuit-breaker";

class RunStop extends AiProviderError { constructor(readonly reason: StopReason) { super("invalid_request"); } }

/** The provider boundary counts every physical attempt, including callModel's retries. */
export class RunBudget {
  readonly breaker: CircuitBreaker;
  readonly ai: AiCallDependencies;
  calls = 0;
  retries = 0;
  tokens = 0;
  stopped: StopReason | null = null;
  private settledCost = 0;
  private readonly started: number;

  constructor(base: AiCallDependencies, readonly limits: OrchestratorLimits, private readonly signal?: AbortSignal) {
    this.started = base.now();
    this.breaker = new CircuitBreaker(base.now);
    const original = base.ledger.snapshot();
    const ledger = measuredLedger(createLedger({ prices: base.ledger.prices, runCapMicroUsd: Math.min(original.runCapMicroUsd, limits.maxCostMicroUsd),
      totalCapMicroUsd: original.totalCapMicroUsd, totalSpentMicroUsd: original.totalSpentMicroUsd }), cost => { this.settledCost += cost; });
    this.ai = {
      ...base, ledger,
      retry: {
        ...base.retry,
        policy: { maxRetries: Math.min(4, limits.maxRetries, base.retry.policy?.maxRetries ?? 4), baseDelayMs: base.retry.policy?.baseDelayMs ?? 500,
          maxDelayMs: base.retry.policy?.maxDelayMs ?? 8_000, maxRetryAfterMs: base.retry.policy?.maxRetryAfterMs ?? 30_000 },
        sleep: async ms => {
          this.check(base.now);
          if (this.retries >= limits.maxRetries) throw new AiProviderError("invalid_request");
          this.retries += 1;
          await Promise.race([base.retry.sleep(ms), this.abortPromise()]);
          this.check(base.now);
        },
      },
      provider: {
        name: base.provider.name,
        complete: async (request, attemptSignal) => {
          this.check(base.now);
          if (this.calls >= limits.maxCalls) { this.stopped = "call_limit"; throw new RunStop("call_limit"); }
          if (!this.breaker.enter()) { this.stopped = "circuit_open"; throw new RunStop("circuit_open"); }
          this.calls += 1;
          const deadlineSignal = AbortSignal.timeout(Math.max(1, this.remainingMs));
          const combined = AbortSignal.any([attemptSignal ?? new AbortController().signal, deadlineSignal,
            ...(this.signal ? [this.signal] : [])]);
          const expired = new Promise<never>((_resolve, reject) => deadlineSignal.addEventListener("abort", () => reject(new Error("run deadline")), { once: true }));
          try {
            const response = await Promise.race([base.provider.complete(request, combined), this.abortPromise(), expired]);
            const usage = response?.usage;
            if (usage) this.tokens += [usage.inputTokens, usage.outputTokens, usage.cacheReadTokens, usage.cacheWriteTokens]
              .reduce<number>((total, count) => total + (Number.isSafeInteger(count) && count! >= 0 ? count! : 0), 0);
            this.breaker.success();
            return response;
          } catch (error) {
            if (this.signal?.aborted) { this.stopped = "cancelled"; throw new Error("cancelled"); }
            if (deadlineSignal.aborted && this.remainingMs <= 0) { this.stopped = "deadline"; throw new Error("run deadline"); }
            this.breaker.failure(error instanceof AiProviderError ? error.kind : "unknown");
            throw error;
          }
        },
      },
    };
  }

  private abortPromise(): Promise<never> {
    if (!this.signal) return new Promise<never>(() => undefined);
    if (this.signal.aborted) return Promise.reject(new RunStop("cancelled"));
    return new Promise<never>((_resolve, reject) => this.signal?.addEventListener("abort", () => reject(new RunStop("cancelled")), { once: true }));
  }

  check(now = this.ai.now): void {
    if (this.signal?.aborted) { this.stopped = "cancelled"; throw new RunStop("cancelled"); }
    if (now() - this.started >= this.limits.deadlineMs) { this.stopped = "deadline"; throw new RunStop("deadline"); }
    if (this.spent >= this.limits.maxCostMicroUsd) { this.stopped = "cost_limit"; throw new RunStop("cost_limit"); }
    if (this.tokens >= this.limits.maxTokens) { this.stopped = "token_limit"; throw new RunStop("token_limit"); }
    if (this.breaker.state === "open") { this.stopped = "circuit_open"; throw new RunStop("circuit_open"); }
  }

  get spent(): number { return this.settledCost; }
  get remainingMs(): number { return Math.max(0, this.limits.deadlineMs - (this.ai.now() - this.started)); }

  async call(request: AiRequest, step: string, timeoutMs = this.remainingMs): Promise<AiCallResult> {
    try { this.check(); } catch { return { status: "failed", kind: this.stopped ?? "provider_failed" }; }
    const remaining = Math.max(1, Math.min(timeoutMs, this.remainingMs));
    const result = await callModel({ ...this.ai, attemptTimeoutMs: remaining,
      deadlineMs: remaining }, { ...request, effort: request.effort ?? correctorEffort }, { traceId: `orchestrator-${randomUUID()}`, feature: `ai-019-${step}` });
    if (result.status === "budget_exhausted") this.stopped = "cost_limit";
    if (result.status === "disabled") this.stopped = "disabled";
    if (result.status === "failed" && result.kind === "deadline_exceeded" && this.remainingMs <= 0) this.stopped = "deadline";
    return result;
  }
}
