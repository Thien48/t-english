import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { briefFor, systemText } from "./brief";
import { flagged, majority, reconcile } from "./reconcile";
import { checks, idSchema, packetSchema, workerIds, type Packet, type Review, type WorkerOutcome } from "./types";

// Scores one agent (A), three votes of that agent (B) and the team (C) as fixed beforehand in
// docs/plans/multi-agent-g5/danh-gia.md. Labels never reach a prompt: only `packet` is sent.
const labelSchema = z.strictObject({ itemId: idSchema, defect: z.enum(checks).nullable(), why: z.string() });
export const caseSchema = z.strictObject({ split: z.enum(["dev", "holdout"]), packet: packetSchema, labels: z.array(labelSchema) })
  .refine(value => value.labels.length === value.packet.items.length &&
    value.labels.every((label, i) => label.itemId === value.packet.items[i].id), "Labels must match the items in order");
export type QuizCase = z.infer<typeof caseSchema>;
export const readCases = (jsonl: string): QuizCase[] => jsonl.split("\n").filter(Boolean).map(line => caseSchema.parse(JSON.parse(line)));

export const arms = ["A", "B", "C"] as const;
export type Arm = (typeof arms)[number];
export type ArmResult = Readonly<{ arm: Arm; review: Review; outcomes: readonly WorkerOutcome[] }>;

/** `singles` are the three independent one-agent runs. A is the first of them. */
export function judgeArms(packet: Packet, singles: readonly WorkerOutcome[], team: readonly WorkerOutcome[]): ArmResult[] {
  const reviews = singles.map(outcome => reconcile(packet, [outcome]));
  return [
    { arm: "A", review: reviews[0], outcomes: singles.slice(0, 1) },
    { arm: "B", review: majority(reviews), outcomes: singles },
    { arm: "C", review: reconcile(packet, team), outcomes: team },
  ];
}

export type ArmScore = {
  defects: number; caught: number; caughtRightType: number; clean: number; falseAlarms: number; needsPerson: number;
  unreviewedChecks: number; failedWorkers: number; calls: number; tokens: number; costMicroUsd: number; wallMs: number;
  missed: string[]; alarms: string[];
};
export const emptyScore = (): ArmScore => ({ defects: 0, caught: 0, caughtRightType: 0, clean: 0, falseAlarms: 0, needsPerson: 0,
  unreviewedChecks: 0, failedWorkers: 0, calls: 0, tokens: 0, costMicroUsd: 0, wallMs: 0, missed: [], alarms: [] });

export function addScore(score: ArmScore, item: QuizCase, { review, outcomes }: ArmResult): void {
  for (const { itemId, defect } of item.labels) {
    const hit = flagged(review, itemId);
    if (defect === null) {
      score.clean++;
      if (hit) { score.falseAlarms++; score.alarms.push(itemId); }
    } else {
      score.defects++;
      if (hit) score.caught++; else score.missed.push(itemId);
      if (review.decisions.some(d => d.itemId === itemId && d.check === defect && (d.status === "defect" || d.status === "needs_person"))) score.caughtRightType++;
    }
  }
  score.needsPerson += review.decisions.filter(d => d.status === "needs_person").length;
  score.unreviewedChecks += review.decisions.filter(d => d.status === "unreviewed").length;
  score.failedWorkers += review.failed.length;
  for (const { turns, usage, costMicroUsd } of outcomes) {
    score.calls += turns;
    score.tokens += usage.inputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens;
    score.costMicroUsd += costMicroUsd;
  }
  score.wallMs += Math.max(...outcomes.map(o => o.endedAt)) - Math.min(...outcomes.map(o => o.startedAt));
}

const rate = (part: number, whole: number) => whole ? part / whole * 100 : 0;
export const caughtRate = (score: ArmScore) => rate(score.caught, score.defects);
export const alarmRate = (score: ArmScore) => rate(score.falseAlarms, score.clean);

/** The three thresholds fixed before any run. Compared as whole counts, so rounding cannot decide. */
export function verdict(scores: Readonly<Record<Arm, ArmScore>>) {
  const { A, B, C } = scores;
  const gain = caughtRate(C) - caughtRate(A) >= 10 - 1e-9;
  const quiet = alarmRate(C) - alarmRate(A) <= 5 + 1e-9;
  const beatsVotes = caughtRate(C) >= caughtRate(B) - 1e-9;
  return { gain, quiet, beatsVotes, worthIt: gain && quiet && beatsVotes };
}

/** Identifies the exact instructions a result belongs to. The holdout runs only against a recorded value. */
export const promptHash = () => createHash("sha256").update(workerIds.map(id => systemText(briefFor(id))).join("\n---\n")).digest("hex");
