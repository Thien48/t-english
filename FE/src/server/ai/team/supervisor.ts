import "server-only";
import type { AiCallDependencies } from "../call";
import { briefFor } from "./brief";
import { runWorker, type WorkerOptions } from "./worker";
import type { FailureReason, Packet, Usage, WorkerId, WorkerOutcome } from "./types";

export type WorkerEvent = Readonly<{
  worker: WorkerId; attempt: number; phase: "start" | "end"; at: number;
  status?: WorkerOutcome["status"]; reason?: FailureReason; costMicroUsd?: number;
}>;
export type SupervisorOptions = WorkerOptions & Readonly<{
  maxConcurrency?: number; sink?: (event: WorkerEvent) => void;
}>;

const refinement: Readonly<Record<FailureReason, string>> = {
  invalid_output: "Return valid JSON with exactly one report entry for every assigned item and check.",
  turn_limit: "Use the available turns to finish with a complete report.",
  timeout: "Keep the response brief and complete the report promptly.",
  provider_failed: "Return the complete report in the required JSON shape.",
  refusal: "Return the complete report if permitted.",
  budget_exhausted: "Return the complete report within the shared budget.",
  disabled: "Return the complete report when enabled.",
};
const noRetry: ReadonlySet<FailureReason> = new Set(["budget_exhausted", "disabled", "refusal"]);

function combine(first: WorkerOutcome, second: WorkerOutcome): WorkerOutcome {
  const usage: Usage = {
    inputTokens: first.usage.inputTokens + second.usage.inputTokens,
    outputTokens: first.usage.outputTokens + second.usage.outputTokens,
    cacheReadTokens: first.usage.cacheReadTokens + second.usage.cacheReadTokens,
    cacheWriteTokens: first.usage.cacheWriteTokens + second.usage.cacheWriteTokens,
  };
  const spent = {
    worker: first.worker, attempts: 2, turns: first.turns + second.turns, usage,
    costMicroUsd: first.costMicroUsd + second.costMicroUsd,
    startedAt: first.startedAt, endedAt: second.endedAt,
  };
  return second.status === "ok" ? { ...spent, status: "ok", judgments: second.judgments, lookups: second.lookups } : { ...spent, status: "failed", reason: second.reason };
}

/** Bounded fan-out. Duplicate worker IDs are intentional for the voting baseline. */
export async function runWorkers(deps: AiCallDependencies, workers: readonly WorkerId[], packet: Packet, options: SupervisorOptions): Promise<WorkerOutcome[]> {
  if (workers.length > 5) throw new RangeError("At most five workers may be requested.");
  const maxConcurrency = options.maxConcurrency ?? 3;
  if (!Number.isInteger(maxConcurrency) || maxConcurrency < 1 || maxConcurrency > 3) throw new RangeError("maxConcurrency must be 1 to 3.");
  const results = new Array<WorkerOutcome>(workers.length);
  let next = 0;
  const emit = (event: WorkerEvent) => { try { options.sink?.(event); } catch { /* diagnostics cannot change review results */ } };
  const one = async (worker: WorkerId): Promise<WorkerOutcome> => {
    const attempt = async (number: number, reason?: FailureReason) => {
      const brief = { ...briefFor(worker), ...(reason ? { refinement: refinement[reason] } : {}) };
      emit({ worker, attempt: number, phase: "start", at: deps.now() });
      const result = await runWorker(deps, brief, packet, options);
      emit({ worker, attempt: number, phase: "end", at: deps.now(), status: result.status, ...(result.status === "failed" ? { reason: result.reason } : {}), costMicroUsd: result.costMicroUsd });
      return result;
    };
    const first = await attempt(1);
    if (first.status === "ok" || noRetry.has(first.reason)) return first;
    return combine(first, await attempt(2, first.reason));
  };
  await Promise.all(Array.from({ length: Math.min(maxConcurrency, workers.length) }, async () => {
    while (next < workers.length) {
      const index = next++;
      results[index] = await one(workers[index]);
    }
  }));
  return results;
}
