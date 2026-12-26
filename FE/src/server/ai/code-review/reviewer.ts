import "server-only";
import { z } from "zod";
import { callModel, type AiCallDependencies } from "../call";
import type { AiEffort } from "../provider";
import { strictSchema } from "../tool-loop";
import { measuredLedger } from "../team/worker";
import { bundleView, systemText } from "./brief";
import { findingSchema, maxFindings, type Bundle, type ReviewOutcome, type ReviewerId } from "./types";
import type { FailureReason, Usage } from "../team/types";

const reportSchema = z.strictObject({ type: z.literal("report"), findings: z.array(findingSchema).max(maxFindings) });
const jsonSchema = strictSchema((() => { const schema = z.toJSONSchema(reportSchema); delete schema.$schema; return schema; })());
const correction = "The report was invalid. Return one valid JSON report with at most 15 findings, or an empty findings list.";
const retrySentence = "This is the one retry. Return a complete valid report promptly.";
const noRetry: ReadonlySet<FailureReason> = new Set(["budget_exhausted", "disabled", "refusal"]);
const emptyUsage = (): Usage => ({ inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 });

export type ReviewerEvent = Readonly<{ reviewer: ReviewerId; attempt: number; phase: "start" | "end"; at: number; status?: ReviewOutcome["status"]; reason?: FailureReason; costMicroUsd?: number }>;
export type ReviewerOptions = Readonly<{ model: string; effort?: AiEffort; maxOutputTokens?: number; maxConcurrency?: number; traceId?: string; sink?: (event: ReviewerEvent) => void }>;

function parseReport(text: unknown): z.infer<typeof reportSchema> | undefined {
  if (typeof text !== "string" || text.length > 24_000) return undefined;
  try { return reportSchema.safeParse(JSON.parse(text)).data; } catch { return undefined; }
}

async function attempt(deps: AiCallDependencies, reviewer: ReviewerId, bundle: Bundle, options: ReviewerOptions, retry: boolean): Promise<ReviewOutcome> {
  const startedAt = deps.now();
  const deadline = Date.now() + 180_000;
  const usage: { -readonly [K in keyof Usage]: Usage[K] } = emptyUsage();
  let turns = 0, costMicroUsd = 0;
  const ledger = measuredLedger(deps.ledger, cost => { costMicroUsd += cost; });
  const spent = () => ({ reviewer, attempts: 1, turns, usage, costMicroUsd, startedAt, endedAt: deps.now() });
  const failed = (reason: FailureReason): ReviewOutcome => ({ ...spent(), status: "failed", reason });
  for (let turn = 0; turn < 2; turn++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return failed("timeout");
    const data = JSON.stringify({ bundle: bundleView(bundle), observation: turn ? correction : "Report real defects in the supplied code." })
      .replaceAll("</", "<\\/"); // the code cannot close its own tag, and stays readable
    turns++;
    let result: Awaited<ReturnType<typeof callModel>>;
    try {
      result = await callModel({ ...deps, ledger, attemptTimeoutMs: remaining, deadlineMs: remaining,
        retry: { ...deps.retry, policy: { maxRetries: 0, baseDelayMs: 0, maxDelayMs: 0, maxRetryAfterMs: 0 } } },
      { model: options.model, maxOutputTokens: options.maxOutputTokens ?? 6000,
        ...(options.effort ? { effort: options.effort } : {}), system: systemText(reviewer) + (retry ? `\n${retrySentence}` : ""),
        messages: [{ role: "user", content: `<code_data>\n${data}\n</code_data>` }], jsonSchema },
      { traceId: options.traceId ?? `ai-018-${reviewer}-${startedAt}-${turn}`, feature: "ai-018" });
    } catch { return failed("provider_failed"); }
    if (result.status === "budget_exhausted") return failed("budget_exhausted");
    if (result.status === "disabled") return failed("disabled");
    if (result.status === "failed") return failed(result.kind === "timeout" || result.kind === "deadline_exceeded" ? "timeout" : result.kind === "refusal" ? "refusal" : "provider_failed");
    usage.inputTokens += result.response.usage.inputTokens;
    usage.outputTokens += result.response.usage.outputTokens;
    usage.cacheReadTokens += result.response.usage.cacheReadTokens ?? 0;
    usage.cacheWriteTokens += result.response.usage.cacheWriteTokens ?? 0;
    if (result.response.stopReason === "refusal") return failed("refusal");
    if (result.response.stopReason !== "end_turn") return failed(result.response.stopReason === "pause_turn" || result.response.stopReason === "tool_use" ? "turn_limit" : "invalid_output");
    const report = parseReport(result.response.text);
    if (report) return { ...spent(), status: "ok", findings: report.findings };
  }
  return failed("invalid_output");
}

function combine(first: ReviewOutcome, second: ReviewOutcome): ReviewOutcome {
  const usage: Usage = { inputTokens: first.usage.inputTokens + second.usage.inputTokens, outputTokens: first.usage.outputTokens + second.usage.outputTokens,
    cacheReadTokens: first.usage.cacheReadTokens + second.usage.cacheReadTokens, cacheWriteTokens: first.usage.cacheWriteTokens + second.usage.cacheWriteTokens };
  const spent = { reviewer: first.reviewer, attempts: 2, turns: first.turns + second.turns, usage,
    costMicroUsd: first.costMicroUsd + second.costMicroUsd, startedAt: first.startedAt, endedAt: second.endedAt };
  return second.status === "ok" ? { ...spent, status: "ok", findings: second.findings } : { ...spent, status: "failed", reason: second.reason };
}

/** Duplicate IDs are independent runs. Results retain input order. */
export async function runReviewers(deps: AiCallDependencies, reviewers: readonly ReviewerId[], bundle: Bundle, options: ReviewerOptions): Promise<ReviewOutcome[]> {
  if (reviewers.length > 5) throw new RangeError("At most five reviewers may be requested.");
  const concurrency = options.maxConcurrency ?? 3;
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 3) throw new RangeError("maxConcurrency must be 1 to 3.");
  const results = new Array<ReviewOutcome>(reviewers.length);
  let next = 0;
  const emit = (event: ReviewerEvent) => { try { options.sink?.(event); } catch { /* diagnostics cannot change results */ } };
  await Promise.all(Array.from({ length: Math.min(concurrency, reviewers.length) }, async () => {
    while (next < reviewers.length) {
      const index = next++;
      const reviewer = reviewers[index];
      const run = async (number: number, retry: boolean) => {
        emit({ reviewer, attempt: number, phase: "start", at: deps.now() });
        const outcome = await attempt(deps, reviewer, bundle, options, retry);
        emit({ reviewer, attempt: number, phase: "end", at: deps.now(), status: outcome.status,
          ...(outcome.status === "failed" ? { reason: outcome.reason } : {}), costMicroUsd: outcome.costMicroUsd });
        return outcome;
      };
      const first = await run(1, false);
      results[index] = first.status === "ok" || noRetry.has(first.reason) ? first : combine(first, await run(2, true));
    }
  }));
  return results;
}
