import "server-only";
import { BudgetError, maxCallCostMicroUsd, type BudgetStatus, type Ledger } from "./budget";
import type { AiConfig, AiDisabledReason } from "./config";
import { AiProviderError, type AiProvider, type AiRequest, type AiResponse } from "./provider";
import { withRetry, type RetryDependencies } from "./retry";
import type { TraceEvent, TraceStatus, Tracer } from "./trace";

// The single entry point every AI feature uses to reach a model (AI-001). Per attempt: re-check availability, hold the worst
// case against the ledger, call the provider with a timeout, then settle. Features never call a provider directly.
//
// Mandatory before calling this (it is not enforced here, because it needs a route and a user): authenticate the caller, apply
// the per-user quota, and obtain consent for any stored text. The ledger is shared, so without a quota one user can empty it.
export type AiCallResult =
  | Readonly<{ status: "ok"; response: AiResponse; costMicroUsd: number; budgetStatus: BudgetStatus }>
  | Readonly<{ status: "budget_exhausted" }>
  | Readonly<{ status: "disabled"; reason: AiDisabledReason }>
  | Readonly<{ status: "failed"; kind: string }>;

export type AiCallDependencies = Readonly<{
  provider: AiProvider; ledger: Ledger; tracer: Tracer; retry: RetryDependencies;
  /** Read on every attempt, so the kill switch also stops a call that is already retrying. A process.env source changes only on restart. */
  readConfig: () => AiConfig;
  now: () => number;
  /** The models this deployment may use. The model is chosen by the feature, never by client input. */
  allowedModels: ReadonlySet<string>;
  attemptTimeoutMs?: number;
  deadlineMs?: number;
}>;
export type AiCallMeta = Readonly<{ traceId: string; feature: string }>;

export const maxInputBytes = 200_000;
const defaultAttemptTimeoutMs = 60_000;
const defaultDeadlineMs = 120_000;

// UTF-8 bytes bound the token count from above for any language (a token covers at least one byte), unlike a character count,
// which under-counts Japanese and Vietnamese. It only decides whether an attempt may start; real cost comes from usage.
const inputBytes = (request: AiRequest): number =>
  request.messages.reduce((sum, message) => sum + Buffer.byteLength(message.content, "utf8"), Buffer.byteLength(request.system ?? "", "utf8"));

// A stop that must not be retried and already carries the result to return.
class Stop extends Error { constructor(readonly result: AiCallResult) { super("stop"); } }

export async function callModel(deps: AiCallDependencies, request: AiRequest, meta: AiCallMeta): Promise<AiCallResult> {
  const started = deps.now();
  const spentBefore = deps.ledger.snapshot().runSpentMicroUsd;
  const finish = (result: AiCallResult, status: TraceStatus, extra: Partial<Pick<TraceEvent, "inputTokens" | "outputTokens" | "errorKind">> = {}): AiCallResult => {
    try { // tracing must never change the outcome of a call that may already have been paid for
      deps.tracer.record({ traceId: meta.traceId, feature: meta.feature, model: request.model, status, inputTokens: extra.inputTokens ?? 0, outputTokens: extra.outputTokens ?? 0,
        costMicroUsd: deps.ledger.snapshot().runSpentMicroUsd - spentBefore, durationMs: deps.now() - started, ...(extra.errorKind === undefined ? {} : { errorKind: extra.errorKind }) });
    } catch { /* ignore */ }
    return result;
  };
  const failed = (kind: string) => finish({ status: "failed", kind }, "failed", { errorKind: kind });

  const config = deps.readConfig();
  if (!config.enabled) return finish({ status: "disabled", reason: config.reason }, "disabled");
  if (!deps.allowedModels.has(request.model)) return failed("model_not_allowed");
  const bytes = inputBytes(request);
  if (bytes > maxInputBytes) return failed("input_too_large");
  // The configured caps are authoritative: a ledger built with larger caps than the configuration is a wiring mistake.
  const caps = deps.ledger.snapshot();
  if (caps.runCapMicroUsd > config.runCapMicroUsd || caps.totalCapMicroUsd > config.totalCapMicroUsd) return failed("budget_configuration");

  let worstCase: number;
  try { worstCase = maxCallCostMicroUsd(deps.ledger.prices, request.model, bytes, request.maxOutputTokens); } catch { return failed("budget_configuration"); }
  const attemptTimeoutMs = deps.attemptTimeoutMs ?? defaultAttemptTimeoutMs;
  const deadlineMs = deps.deadlineMs ?? defaultDeadlineMs;

  try {
    const outcome = await withRetry(async () => {
      if (deps.now() - started > deadlineMs) throw new Stop({ status: "failed", kind: "deadline_exceeded" });
      const current = deps.readConfig();
      if (!current.enabled) throw new Stop({ status: "disabled", reason: current.reason });
      const hold = deps.ledger.reserve(worstCase); // synchronous: parallel calls cannot all pass the same check
      if (!hold) throw new Stop({ status: "budget_exhausted" });
      let response: AiResponse;
      try {
        response = await deps.provider.complete(request, AbortSignal.timeout(attemptTimeoutMs));
      } catch (error) {
        // A client-side timeout may still have been billed with unknown usage: charge the worst case. Other failures were not billed.
        if (error instanceof AiProviderError && error.kind === "timeout") hold.settleWorstCase(); else hold.release();
        throw error;
      }
      const settled = hold.settle(request.model, response.usage);
      if (!settled.usageValid) throw new Stop({ status: "failed", kind: "invalid_usage" });
      return { response, settled };
    }, deps.retry);
    const { response, settled } = outcome;
    return finish({ status: "ok", response, costMicroUsd: settled.costMicroUsd, budgetStatus: settled.status },
      settled.status === "budget_exhausted" ? "budget_reached" : "ok", { inputTokens: response.usage.inputTokens, outputTokens: response.usage.outputTokens });
  } catch (error) {
    if (error instanceof Stop) {
      const result = error.result;
      return finish(result, result.status === "ok" ? "ok" : result.status, result.status === "failed" ? { errorKind: result.kind } : {});
    }
    return failed(error instanceof AiProviderError ? error.kind : error instanceof BudgetError ? "budget_configuration" : "unknown");
  }
}
