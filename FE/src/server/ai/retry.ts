import "server-only";
import { AiProviderError, isTransient } from "./provider";

// Retry policy (AI-001): only transient provider errors, a small fixed number of times, exponential backoff with full jitter,
// honouring a provider retry-after. Time and randomness are injected so tests are deterministic. The operation owns what
// each attempt costs and whether the feature is still allowed; this function only decides whether to try again.
export type RetryPolicy = Readonly<{ maxRetries: number; baseDelayMs: number; maxDelayMs: number; maxRetryAfterMs: number }>;
export const defaultRetryPolicy: RetryPolicy = Object.freeze({ maxRetries: 3, baseDelayMs: 500, maxDelayMs: 8_000, maxRetryAfterMs: 30_000 });
export const maxAllowedRetries = 5;

export type RetryDependencies = Readonly<{ sleep: (ms: number) => Promise<void>; random: () => number; policy?: RetryPolicy }>;

function assertPolicy(policy: RetryPolicy): void {
  const delays = [policy.baseDelayMs, policy.maxDelayMs, policy.maxRetryAfterMs];
  if (!Number.isInteger(policy.maxRetries) || policy.maxRetries < 0 || policy.maxRetries > maxAllowedRetries || !delays.every((value) => Number.isFinite(value) && value >= 0)) {
    throw new RangeError("Invalid retry policy"); // a programming error: never run with an unbounded loop
  }
}

export async function withRetry<T>(operation: (attempt: number) => Promise<T>, deps: RetryDependencies): Promise<T> {
  const policy = deps.policy ?? defaultRetryPolicy;
  assertPolicy(policy);
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      // Validation, authentication, permission and refusal errors, and anything unknown, are never retried.
      if (!(error instanceof AiProviderError) || !isTransient(error.kind) || attempt >= policy.maxRetries) throw error;
      const retryAfter = error.retryAfterMs !== undefined && Number.isFinite(error.retryAfterMs) && error.retryAfterMs >= 0 ? error.retryAfterMs : undefined;
      if (retryAfter !== undefined && retryAfter > policy.maxRetryAfterMs) throw error; // too long to wait: give up now
      const backoff = Math.floor(deps.random() * Math.min(policy.maxDelayMs, policy.baseDelayMs * 2 ** attempt));
      await deps.sleep(Math.max(backoff, retryAfter ?? 0));
    }
  }
}
