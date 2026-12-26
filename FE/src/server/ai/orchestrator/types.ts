import "server-only";
import type { FeedbackRequest, FeedbackResponse } from "@/features/writing/feedback-contract";
import type { AiCallDependencies } from "../call";
import type { ToolSet } from "../tool-loop";

// The boundary between the writing route and the orchestrator (AI-019). Frozen before the parallel sessions start.
export type OrchestratorLimits = Readonly<{
  /** Every model attempt counts, retries included. */
  maxCalls: number; maxRetries: number; deadlineMs: number; maxCostMicroUsd: number;
  /** Input, output and cache tokens of every attempt together. Checked before each call, so the last call may pass it. */
  maxTokens: number;
  maxSubtasks: number; maxConcurrency: number; maxWorkerTurns: number; workerTimeoutMs: number; maxEvaluations: number;
}>;
export const orchestratorLimits: OrchestratorLimits = Object.freeze({
  maxCalls: 20, maxRetries: 4, deadlineMs: 120_000, maxCostMicroUsd: 500_000, maxTokens: 150_000,
  maxSubtasks: 5, maxConcurrency: 3, maxWorkerTurns: 3, workerTimeoutMs: 60_000, maxEvaluations: 3,
});
export const stopReasons = ["call_limit", "token_limit", "deadline", "cost_limit", "circuit_open", "provider_failed", "invalid_output", "refusal", "disabled", "cancelled"] as const;
export type StopReason = (typeof stopReasons)[number];

/** Metadata only: never learner text, prompts or model text. */
export type OrchestratorEvent = Readonly<{
  runId: string; at: number; step: "route" | "plan" | "worker" | "merge" | "evaluate" | "revise" | "fallback" | "end";
  phase: "start" | "end"; subtask?: string; attempt?: number; status?: string; reason?: StopReason; costMicroUsd?: number;
}>;
export type OrchestratorDependencies = Readonly<{
  /** The ledger is made for this run, with caps no higher than `maxCostMicroUsd`. */
  ai: AiCallDependencies; model: string; tools?: ToolSet; limits?: Partial<OrchestratorLimits>;
  sink?: (event: OrchestratorEvent) => void; signal?: AbortSignal;
}>;
export type OrchestratorResult =
  | Readonly<{ ok: true; response: FeedbackResponse; costMicroUsd: number; calls: number }>
  /** Nothing usable to show. The route answers 503, and the learner keeps the text. */
  | Readonly<{ ok: false; reason: StopReason; costMicroUsd: number; calls: number }>;
/** Implemented as `runWritingFeedback` in run.ts. The route has already validated the request. Never throws. */
export type RunWritingFeedback = (deps: OrchestratorDependencies, request: Omit<FeedbackRequest, "consent">) => Promise<OrchestratorResult>;
