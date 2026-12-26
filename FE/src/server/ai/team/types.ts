import "server-only";
import { z } from "zod";

// Shared contract of the quiz-review team (AI-017). Frozen before the parallel sessions start: neither session edits this file.
const text = (max: number) => z.string().trim().min(1).max(max);
export const idSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
export const levels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Level = (typeof levels)[number];
export const optionIds = ["A", "B", "C", "D"] as const;
export type OptionId = (typeof optionIds)[number];

/** `note` says why a wrong option is wrong; the key has none. */
const option = z.strictObject({ id: z.enum(optionIds), text: text(200), note: text(400).optional() });
export const itemSchema = z.strictObject({
  id: idSchema, question: text(400), options: z.array(option).length(4), key: z.enum(optionIds),
  explanation: text(600), quote: text(400),
}).refine(item => item.options.every((entry, i) => entry.id === optionIds[i] && (entry.note === undefined) === (entry.id === item.key)),
  "Options must be A to D, with a note on every wrong option only");
export type Item = z.infer<typeof itemSchema>;
export const packetSchema = z.strictObject({
  id: idSchema, level: z.enum(levels), passage: text(3000), items: z.array(itemSchema).min(1).max(8),
}).refine(packet => new Set(packet.items.map(item => item.id)).size === packet.items.length, "Duplicate item ID");
export type Packet = z.infer<typeof packetSchema>;

/**
 * key: exactly one option is right and it is the marked key. explanation: the explanation and notes are true.
 * evidence: the quote proves the key. level: no word in the question or options is above the packet's level.
 */
export const checks = ["key", "explanation", "evidence", "level"] as const;
export type Check = (typeof checks)[number];

/** `single` is the one-agent baseline. It goes through the same runner and the same evidence gate as the team. */
export const teamWorkers = ["solver", "explainer", "source"] as const;
export const workerIds = [...teamWorkers, "single"] as const;
export type WorkerId = (typeof workerIds)[number];
/** `key` has two independent opinions: the solver never sees the marked key, the explainer does. */
export const checksOf: Readonly<Record<WorkerId, readonly Check[]>> = {
  solver: ["key"], explainer: ["key", "explanation"], source: ["evidence", "level"], single: checks,
};

export type Brief = Readonly<{
  worker: WorkerId; objective: string; scope: readonly string[]; outOfScope: readonly string[];
  tools: readonly "find_word"[]; output: string; maxTurns: number; timeoutMs: number; stopWhen: string;
  /** Added by code for the single retry. A fixed sentence per failure reason, never text a worker wrote. */
  refinement?: string;
}>;

/** One opinion on one check of one item. `evidence` is a verbatim quote, or the offending word for `level`. Untrusted. */
export const judgmentSchema = z.strictObject({
  itemId: idSchema, check: z.enum(checks), verdict: z.enum(["ok", "defect"]),
  evidence: z.string().trim().max(400), detail: z.string().trim().max(400),
});
export type Judgment = z.infer<typeof judgmentSchema>;

/** Recorded by code from the find_word result. `level` is the lowest level listed for that exact word, or null when absent. */
export type Lookup = Readonly<{ word: string; level: Level | null }>;
export type Usage = Readonly<{ inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number }>;
export const failureReasons = ["invalid_output", "turn_limit", "timeout", "provider_failed", "refusal", "budget_exhausted", "disabled"] as const;
export type FailureReason = (typeof failureReasons)[number];
/** Totals cover every attempt, including a failed first one. */
type Spent = Readonly<{ worker: WorkerId; attempts: number; turns: number; usage: Usage; costMicroUsd: number; startedAt: number; endedAt: number }>;
export type WorkerOutcome = Spent & (
  | Readonly<{ status: "ok"; judgments: readonly Judgment[]; lookups: readonly Lookup[] }>
  | Readonly<{ status: "failed"; reason: FailureReason }>);

export const rules = ["agreed", "no_evidence", "proven_side_wins", "needs_person", "worker_failed"] as const;
export type Rule = (typeof rules)[number];
export type Claim = Readonly<{ worker: WorkerId; verdict: Judgment["verdict"]; evidence: string; detail: string; proven: boolean }>;
export type Status = "ok" | "defect" | "needs_person" | "unreviewed";
/** One per item and check. `claims` keeps every opinion, also the losing one. */
export type Decision = Readonly<{
  packetId: string; itemId: string; check: Check; claims: readonly Claim[];
  /** Workers assigned to this check that failed. */
  missing: readonly WorkerId[];
  rule: Rule; status: Status;
}>;
export type Review = Readonly<{
  packetId: string; decisions: readonly Decision[];
  /** Named so a failed part is never read as a pass. */
  failed: readonly Readonly<{ worker: WorkerId; reason: FailureReason; checks: readonly Check[] }>[];
}>;
