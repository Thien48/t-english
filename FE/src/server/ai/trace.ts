import "server-only";
import type { Logger } from "pino";

// Trace events carry only an allow-list of safe fields (AI-001). Prompts, completions, credentials and personal data are
// never part of the type, and `record` copies fields one by one so extra properties on a caller's object cannot reach the log.
// Free text can not pass: statuses and error kinds come from fixed sets, and the model and feature must look like identifiers.
export type TraceStatus = "ok" | "budget_reached" | "budget_exhausted" | "disabled" | "failed";
const statuses: ReadonlySet<string> = new Set(["ok", "budget_reached", "budget_exhausted", "disabled", "failed"]);
const errorKinds: ReadonlySet<string> = new Set([
  "rate_limit", "overloaded", "server_error", "timeout", "invalid_request", "authentication", "permission", "refusal", "unknown",
  "budget_configuration", "invalid_usage", "model_not_allowed", "input_too_large", "deadline_exceeded",
]);
export type TraceEvent = Readonly<{
  traceId: string; feature: string; model: string; status: TraceStatus;
  inputTokens: number; outputTokens: number; costMicroUsd: number; durationMs: number; errorKind?: string;
}>;

const safeId = /^[A-Za-z0-9_-]{8,64}$/;
const safeLabel = /^[A-Za-z0-9._-]{1,64}$/;
const safeNumber = (value: unknown): number => (typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0);

export interface Tracer { record(event: TraceEvent): void }

export function createTracer(logger: Logger): Tracer {
  return {
    record(event) {
      logger.info({
        event: "ai_call",
        trace_id: safeId.test(event.traceId) ? event.traceId : "invalid",
        feature: safeLabel.test(event.feature) ? event.feature : "invalid",
        model: safeLabel.test(event.model) ? event.model : "invalid",
        status: statuses.has(event.status) ? event.status : "invalid",
        input_tokens: safeNumber(event.inputTokens),
        output_tokens: safeNumber(event.outputTokens),
        cost_micro_usd: safeNumber(event.costMicroUsd),
        duration_ms: safeNumber(event.durationMs),
        ...(event.errorKind !== undefined && errorKinds.has(event.errorKind) ? { error_kind: event.errorKind } : {}),
      });
    },
  };
}
