// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { addScore, emptyScore, judgeArms, readCases, verdict, type ArmScore } from "@/server/ai/team/compare";
import { checks, checksOf, teamWorkers, type Judgment, type WorkerId, type WorkerOutcome } from "@/server/ai/team/types";

const cases = readCases(readFileSync(path.join(process.cwd(), "src/server/ai/evals/quiz-review.jsonl"), "utf8"));
const spent = { attempts: 1, turns: 1, usage: { inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4 }, costMicroUsd: 5, startedAt: 0, endedAt: 10 };

// Answers from the labels, so a perfect reviewer must score perfectly and a silent one must score zero.
function oracle(worker: WorkerId, item: typeof cases[number], find: boolean): WorkerOutcome {
  const level = item.labels.find(l => l.defect === "level");
  const word = level?.why.match(/'(\w+)'/)?.[1] ?? "";
  const judgments = item.packet.items.flatMap((entry, i) => checksOf[worker].map((check): Judgment => {
    const defect = find && item.labels[i].defect === check;
    return { itemId: entry.id, check, verdict: defect ? "defect" : "ok", detail: "",
      evidence: check === "level" ? word : check === "explanation" ? entry.explanation : entry.quote };
  }));
  return { ...spent, worker, status: "ok", judgments, lookups: word ? [{ word, level: "C2" }] : [] };
}

it("holds the dataset fixed in the plan: one defect at most, balanced, quotes verbatim", () => {
  for (const [split, items, perType, clean] of [["dev", 12, 2, 4], ["holdout", 36, 6, 12]] as const) {
    const labels = cases.filter(c => c.split === split).flatMap(c => c.labels);
    expect(labels).toHaveLength(items);
    for (const check of checks) expect(labels.filter(l => l.defect === check)).toHaveLength(perType);
    expect(labels.filter(l => l.defect === null)).toHaveLength(clean);
  }
  const v2 = readCases(readFileSync(path.join(process.cwd(), "src/server/ai/evals/quiz-review-v2.jsonl"), "utf8"));
  expect(v2.every(c => c.split === "dev")).toBe(true); // calibration stopped, so no v2 holdout exists
  for (const check of checks) expect(v2.flatMap(c => c.labels).filter(l => l.defect === check)).toHaveLength(3);
  for (const { packet } of [...cases, ...v2]) for (const item of packet.items) expect(packet.passage).toContain(item.quote);
});

it("scores a perfect team, a silent agent and their spending", () => {
  const scores = { A: emptyScore(), B: emptyScore(), C: emptyScore() };
  for (const item of cases) {
    const singles = [false, true, false].map(find => oracle("single", item, find));
    for (const result of judgeArms(item.packet, singles, teamWorkers.map(w => oracle(w, item, true)))) addScore(scores[result.arm], item, result);
  }
  // One vote of three is not a majority. The explainer calls every key fine, so a wrong key ends with a person, still flagged.
  expect(scores.A).toMatchObject({ defects: 32, caught: 0, clean: 16, falseAlarms: 0, calls: 12, tokens: 120, costMicroUsd: 60, wallMs: 120 });
  expect(scores.B).toMatchObject({ caught: 0, calls: 36, tokens: 360 });
  expect(scores.C).toMatchObject({ caught: 32, caughtRightType: 32, falseAlarms: 0, missed: [], calls: 36 });
  expect(verdict(scores)).toEqual({ gain: true, quiet: true, beatsVotes: true, worthIt: true });
});

it("applies each threshold at its exact boundary", () => {
  const make = (caught: number, falseAlarms: number): ArmScore => ({ ...emptyScore(), defects: 100, caught, clean: 100, falseAlarms });
  expect(verdict({ A: make(50, 0), B: make(60, 0), C: make(60, 5) }).worthIt).toBe(true);
  expect(verdict({ A: make(51, 0), B: make(60, 0), C: make(60, 5) })).toMatchObject({ gain: false, worthIt: false });
  expect(verdict({ A: make(50, 0), B: make(60, 0), C: make(60, 6) })).toMatchObject({ quiet: false, worthIt: false });
  expect(verdict({ A: make(50, 0), B: make(61, 0), C: make(60, 0) })).toMatchObject({ beatsVotes: false, worthIt: false });
});
