import "server-only";

// Provider contract for every AI feature (AI-001). Features depend on this interface, never on a vendor SDK, so tests run on
// the deterministic fake provider and the live adapter stays replaceable.
export type AiMessage = Readonly<{ role: "user" | "assistant"; content: string }>;
export type AiRequest = Readonly<{ model: string; system?: string; messages: readonly AiMessage[]; maxOutputTokens: number }>;
// Additive buckets with the provider's own semantics: inputTokens counts only uncached input, and cache reads and writes are
// separate buckets (never subsets of inputTokens), each priced on its own.
export type AiUsage = Readonly<{ inputTokens: number; outputTokens: number; cacheReadTokens?: number; cacheWriteTokens?: number }>;
export type AiStopReason = "end_turn" | "max_tokens" | "refusal" | "tool_use";
export type AiResponse = Readonly<{ text: string; usage: AiUsage; stopReason: AiStopReason }>;

export type AiErrorKind =
  | "rate_limit" | "overloaded" | "server_error" | "timeout"
  | "invalid_request" | "authentication" | "permission" | "refusal" | "unknown";

// Only these are safe to retry: the same request may succeed later. Everything else needs a different input or a human.
const transientKinds: ReadonlySet<AiErrorKind> = new Set(["rate_limit", "overloaded", "server_error", "timeout"]);
export const isTransient = (kind: AiErrorKind): boolean => transientKinds.has(kind);

export class AiProviderError extends Error {
  readonly kind: AiErrorKind;
  readonly retryAfterMs: number | undefined;
  constructor(kind: AiErrorKind, retryAfterMs?: number) {
    super(`AI provider error: ${kind}`); // never carries provider text, prompts or credentials
    this.name = "AiProviderError";
    this.kind = kind;
    this.retryAfterMs = retryAfterMs;
  }
}

// Adapters should honour `signal` (the harness aborts each attempt after a timeout) and map an abort to AiProviderError("timeout").
// The harness does not rely on it: it stops waiting at the timeout itself, and it charges any error that is not a known-unbilled
// AiProviderError at the worst case.
export interface AiProvider {
  readonly name: string;
  complete(request: AiRequest, signal?: AbortSignal): Promise<AiResponse>;
}
