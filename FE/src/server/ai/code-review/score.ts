import "server-only";
import { createHash } from "node:crypto";
import { systemText } from "./brief";
import { locate, merge } from "./findings";
import { matchDistance, reviewerIds, type Bundle, type Merged, type ReviewCase, type ReviewOutcome } from "./types";

export const arms = ["A", "B", "C"] as const;
export type Arm = (typeof arms)[number];
export type ArmResult = Readonly<{ arm: Arm; merged: readonly Merged[]; rejected: number; outcomes: readonly ReviewOutcome[] }>;

/** A shares the first run with B; all arms use the same quote gate and 15 finding cap. */
export function judgeArms(bundle: Bundle, singles: readonly ReviewOutcome[], team: readonly ReviewOutcome[]): ArmResult[] {
  if (singles.length !== 3 || team.length !== 3) throw new RangeError("Three single and three team runs are required.");
  const one = (arm: Arm, outcomes: readonly ReviewOutcome[]): ArmResult => {
    const found = outcomes.map(outcome => locate(bundle, outcome));
    return { arm, merged: merge(found.map(result => result.located)), rejected: found.reduce((sum, result) => sum + result.rejected, 0), outcomes };
  };
  return [one("A", singles.slice(0, 1)), one("B", singles), one("C", team)];
}

export type Pair = Readonly<{ key: string; labelId: string; file: string; line: number; distance: number; why: string; consequences: readonly string[] }>;
export type ScoredArm = Readonly<{ found: string[]; missed: string[]; extras: Merged[]; pairs: Pair[]; candidates: Pair[] }>;

/**
 * Nearest available claim and label pair wins; a blind rejection permits the next candidate. The key carries the claims themselves,
 * so rejecting one wording never rejects another that points at the same line.
 */
export function scoreArm(item: ReviewCase, merged: readonly Merged[], rejectedPairs: ReadonlySet<string> = new Set()): ScoredArm {
  const candidates = merged.flatMap((finding, index) => item.labels.flatMap(label => {
    const away = (line: number) => Math.min(...[label.line, ...label.also].map(place => Math.abs(place - line)));
    const near = finding.file === label.file ? finding.claims.filter(claim => away(claim.line) <= matchDistance) : [];
    if (near.length === 0) return [];
    const consequences = [...new Set(near.map(claim => claim.consequence))].sort();
    const claimsHash = createHash("sha256").update(consequences.join("\n")).digest("hex").slice(0, 12);
    const key = `${item.bundle.id}:${label.id}:${finding.file}:${finding.line}:${claimsHash}`;
    return [{ index, label, finding, key, distance: Math.min(...near.map(claim => away(claim.line))), consequences }];
  })).sort((a, b) => a.distance - b.distance || a.label.id.localeCompare(b.label.id) || a.finding.file.localeCompare(b.finding.file) || a.finding.line - b.finding.line || a.index - b.index);
  const toPair = ({ key, label, finding, distance, consequences }: (typeof candidates)[number]): Pair =>
    ({ key, labelId: label.id, file: finding.file, line: finding.line, distance, why: label.why, consequences });
  const usedLabels = new Set<string>(), usedFindings = new Set<number>();
  const pairs: Pair[] = [];
  for (const candidate of candidates) {
    if (rejectedPairs.has(candidate.key) || usedLabels.has(candidate.label.id) || usedFindings.has(candidate.index)) continue;
    usedLabels.add(candidate.label.id);
    usedFindings.add(candidate.index);
    pairs.push(toPair(candidate));
  }
  return { found: item.labels.filter(label => usedLabels.has(label.id)).map(label => label.id),
    missed: item.labels.filter(label => !usedLabels.has(label.id)).map(label => label.id),
    extras: merged.filter((_, index) => !usedFindings.has(index)), pairs, candidates: candidates.map(toPair) };
}

export type ArmScore = { labels: number; found: number; extras: number; turns: number; tokens: number;
  inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number;
  costMicroUsd: number; wallMs: number; failedReviewers: number; missedIds: string[] };
export const emptyScore = (): ArmScore => ({ labels: 0, found: 0, extras: 0, turns: 0, tokens: 0,
  inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, costMicroUsd: 0, wallMs: 0, failedReviewers: 0, missedIds: [] });

export function addScore(score: ArmScore, item: ReviewCase, result: ArmResult, rejectedPairs?: ReadonlySet<string>): ScoredArm {
  const judged = scoreArm(item, result.merged, rejectedPairs);
  score.labels += item.labels.length;
  score.found += judged.found.length;
  score.extras += judged.extras.length;
  score.missedIds.push(...judged.missed.map(id => `${item.bundle.id}:${id}`));
  for (const outcome of result.outcomes) {
    score.turns += outcome.turns;
    score.inputTokens += outcome.usage.inputTokens;
    score.outputTokens += outcome.usage.outputTokens;
    score.cacheReadTokens += outcome.usage.cacheReadTokens;
    score.cacheWriteTokens += outcome.usage.cacheWriteTokens;
    score.tokens += outcome.usage.inputTokens + outcome.usage.outputTokens + outcome.usage.cacheReadTokens + outcome.usage.cacheWriteTokens;
    score.costMicroUsd += outcome.costMicroUsd;
    if (outcome.status === "failed") score.failedReviewers++;
  }
  if (result.outcomes.length) score.wallMs += Math.max(...result.outcomes.map(outcome => outcome.endedAt)) - Math.min(...result.outcomes.map(outcome => outcome.startedAt));
  return judged;
}

export const foundRate = (score: ArmScore): number => score.labels ? score.found / score.labels * 100 : 0;
export function verdict(scores: Readonly<Record<Arm, ArmScore>>) {
  const gain = foundRate(scores.C) - foundRate(scores.A) >= 10 - 1e-9;
  const quiet = scores.C.extras <= scores.A.extras * 1.5;
  const beatsPooled = foundRate(scores.C) >= foundRate(scores.B) - 1e-9;
  return { gain, quiet, beatsPooled, worthIt: gain && quiet && beatsPooled };
}

export const promptHash = () => createHash("sha256").update(reviewerIds.map(systemText).join("\n---\n")).digest("hex");
