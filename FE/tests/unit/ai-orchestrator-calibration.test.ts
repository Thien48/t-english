import { expect, it } from "vitest";
import { calibrate } from "@/server/ai/orchestrator/calibration";
import { passes, weightedScore, type Ratings } from "@/server/ai/orchestrator/evaluator";

const all = (value: number): Ratings => ({ explanationCorrectness: value, meaningPreservation: value, oneLevelUpgrade: value, learnerClarity: value });
const pass = all(4); const fail = all(2);

it("uses weighted pass/fail including the criterion floor", () => {
  expect(weightedScore({ ...all(5), learnerClarity: 1 })).toBeCloseTo(4.4);
  expect(passes({ ...all(5), learnerClarity: 1 })).toBe(false);
  expect(passes(all(4))).toBe(true);
});

it("computes hand-checked agreement, kappa, false passes and differences", () => {
  // 8 agreements in 10, balanced marginals: expected agreement .5, kappa .6.
  const samples = [
    ...Array.from({ length: 4 }, () => ({ owner: pass, evaluator: pass })),
    ...Array.from({ length: 4 }, () => ({ owner: fail, evaluator: fail })),
    { owner: fail, evaluator: pass }, { owner: pass, evaluator: fail },
  ];
  const result = calibrate(samples);
  expect(result).toMatchObject({ count: 10, agreement: 0.8, falsePasses: 1, thresholdsMet: true });
  expect(result.kappa).toBeCloseTo(0.6);
  expect(result.meanAbsoluteDifference.explanationCorrectness).toBe(0.4);
});

it("defines one-class and empty cases and enforces each threshold", () => {
  expect(calibrate([{ owner: pass, evaluator: pass }])).toMatchObject({ agreement: 1, kappa: 1 });
  expect(calibrate([{ owner: pass, evaluator: fail }])).toMatchObject({ agreement: 0, kappa: 0 });
  expect(calibrate([]).thresholdsMet).toBe(false);
  expect(calibrate(Array.from({ length: 10 }, () => ({ owner: fail, evaluator: pass }))).thresholdsMet).toBe(false);
});
