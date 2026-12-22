import "server-only";
import { AiProviderError, type AiErrorKind, type AiProvider, type AiRequest, type AiResponse, type AiUsage } from "@/server/ai/provider";

// Deterministic provider for tests: plays a fixed script, one step per call, and records each request. No network.
export type FakeStep = Readonly<{ reply: AiResponse } | { fail: AiErrorKind; retryAfterMs?: number }>;

export const fakeReply = (text: string, usage: AiUsage = { inputTokens: 100, outputTokens: Math.max(1, Math.ceil(text.length / 4)) }): FakeStep =>
  ({ reply: { text, usage, stopReason: "end_turn" } });
export const fakeFailure = (kind: AiErrorKind, retryAfterMs?: number): FakeStep => ({ fail: kind, ...(retryAfterMs === undefined ? {} : { retryAfterMs }) });

export type FakeProvider = AiProvider & Readonly<{ calls: readonly AiRequest[]; remaining(): number }>;

export function createFakeProvider(script: readonly FakeStep[]): FakeProvider {
  const calls: AiRequest[] = [];
  let next = 0;
  return {
    name: "fake",
    calls,
    remaining: () => script.length - next,
    async complete(request) {
      calls.push(request);
      const step = script[next++];
      if (!step) throw new Error("Fake provider script exhausted"); // a test bug, not a provider error
      if ("fail" in step) throw new AiProviderError(step.fail, step.retryAfterMs);
      return step.reply;
    },
  };
}
