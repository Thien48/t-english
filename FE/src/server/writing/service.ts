import "server-only";
import type { FeedbackRequest, FeedbackResponse } from "@/features/writing/feedback-contract";
import type { OrchestratorDependencies, RunWritingFeedback } from "../ai/orchestrator/types";
import { problem, ProblemError } from "../problem";
import type { Limiter } from "../rate-limit";

const USER_LIMIT = 5;
const USER_WINDOW_MS = 60 * 60_000;
const GLOBAL_DAILY_LIMIT = 50;
// A lease must survive the orchestrator's 120-second deadline, including cleanup.
const LEASE_TTL_MS = 180_000;

const limited = () => new ProblemError(problem(429, "Too Many Requests", "Writing feedback limit reached."));
const unavailable = () => new ProblemError(problem(503, "Service Unavailable", "Writing feedback is unavailable."));

export type WritingService = ReturnType<typeof createWritingService>;

export function createWritingService(deps: Readonly<{
  limiter: Limiter;
  run: RunWritingFeedback;
  prepareRun: (signal: AbortSignal) => OrchestratorDependencies | null;
  userLeaseScope: (userId: string) => string;
}>) {
  async function feedback(userId: string, request: FeedbackRequest, signal: AbortSignal): Promise<FeedbackResponse> {
    // Availability is checked before any quota, including the caller's hourly bucket.
    const runDeps = deps.prepareRun(signal);
    if (!runDeps) throw unavailable();
    if (!await deps.limiter.consume("writing-feedback-user", userId, USER_LIMIT, USER_WINDOW_MS)) throw limited();

    const releaseUser = await deps.limiter.acquireLease(deps.userLeaseScope(userId), 1, LEASE_TTL_MS);
    if (!releaseUser) throw limited();
    try {
      const releaseGlobal = await deps.limiter.acquireLease("writing-feedback-global", 2, LEASE_TTL_MS);
      if (!releaseGlobal) throw limited();
      try {
        // A refused concurrency request never consumes the global daily allowance.
        if (!await deps.limiter.reserveDaily("writing-feedback-daily", 1, GLOBAL_DAILY_LIMIT)) throw limited();
        const input = {
          text: request.text, level: request.level, locale: request.locale, goal: request.goal,
          ...(request.request === undefined ? {} : { request: request.request }),
        };
        const result = await deps.run(runDeps, input);
        if (!result.ok) throw unavailable();
        return result.response;
      } finally {
        await releaseGlobal();
      }
    } finally {
      await releaseUser();
    }
  }

  return Object.freeze({ feedback });
}
