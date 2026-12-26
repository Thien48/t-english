import "server-only";

// Provider contract for every AI feature (AI-001). Features depend on this interface, never on a vendor SDK, so tests run on
// the deterministic fake provider and the live adapter stays replaceable.
/**
 * One block of a turn in the provider's own wire shape (`text`, `tool_use`, `tool_result`, `thinking`). An assistant turn is
 * echoed back exactly as received, so this stays opaque: the tool loop reads only the fields it needs.
 */
export type AiContentBlock = Readonly<{ type: string } & Record<string, unknown>>;
export type AiMessage = Readonly<{ role: "user" | "assistant"; content: string | readonly AiContentBlock[] }>;
/** A tool the model may ask for. Adapters send it strict, so `inputSchema` must stay inside the strict JSON Schema subset. */
export type AiToolDefinition = Readonly<{ name: string; description: string; inputSchema: Readonly<Record<string, unknown>> }>;
export const aiEfforts = ["low", "medium", "high", "xhigh", "max"] as const;
export type AiEffort = (typeof aiEfforts)[number];
/**
 * `effort` sets how much the model may reason; without it the model's default applies. With `jsonSchema` (our own, never built from
 * user input) the response `text` is the JSON the model produced against it, or empty. It is still untrusted: validate it.
 */
export type AiRequest = Readonly<{
  model: string; system?: string; messages: readonly AiMessage[]; maxOutputTokens: number;
  effort?: AiEffort; jsonSchema?: Readonly<Record<string, unknown>>;
  tools?: readonly AiToolDefinition[]; toolChoice?: "auto" | "none";
}>;
// Additive buckets with the provider's own semantics: inputTokens counts only uncached input, and cache reads and writes are
// separate buckets (never subsets of inputTokens), each priced on its own.
export type AiUsage = Readonly<{ inputTokens: number; outputTokens: number; cacheReadTokens?: number; cacheWriteTokens?: number }>;
/** Every Messages API stop reason. `pause_turn` is not an ending: the turn is sent back unchanged so the model can go on. */
export type AiStopReason =
  | "end_turn" | "max_tokens" | "refusal" | "tool_use" | "schema_enforcement_failed"
  | "pause_turn" | "stop_sequence" | "model_context_window_exceeded";
/** `reportedCostMicroUsd` is the provider's own figure, when it gives one; the ledger records the larger of it and the price table. */
/** `content` is the whole assistant turn, set by adapters that support tools. */
export type AiResponse = Readonly<{ text: string; usage: AiUsage; stopReason: AiStopReason; reportedCostMicroUsd?: number; content?: readonly AiContentBlock[] }>;

export type AiErrorKind =
  | "rate_limit" | "overloaded" | "server_error" | "timeout"
  | "invalid_request" | "authentication" | "permission" | "refusal" | "unknown";

// Only these are safe to retry: the same request may succeed later. Everything else needs a different input or a human.
const transientKinds: ReadonlySet<AiErrorKind> = new Set(["rate_limit", "overloaded", "server_error", "timeout"]);
export const isTransient = (kind: AiErrorKind): boolean => transientKinds.has(kind);

export class AiProviderError extends Error {
  readonly kind: AiErrorKind;
  readonly retryAfterMs: number | undefined;
  /** What the provider says the failed attempt cost, when it says. */
  readonly reportedCostMicroUsd: number | undefined;
  constructor(kind: AiErrorKind, retryAfterMs?: number, reportedCostMicroUsd?: number) {
    super(`AI provider error: ${kind}`); // never carries provider text, prompts or credentials
    this.name = "AiProviderError";
    this.kind = kind;
    this.retryAfterMs = retryAfterMs;
    this.reportedCostMicroUsd = reportedCostMicroUsd;
  }
}

// Adapters should honour `signal` (the harness aborts each attempt after a timeout) and map an abort to AiProviderError("timeout").
// The harness does not rely on it: it stops waiting at the timeout itself, and it charges any error that is not a known-unbilled
// AiProviderError at the worst case.
export interface AiProvider {
  readonly name: string;
  complete(request: AiRequest, signal?: AbortSignal): Promise<AiResponse>;
}
