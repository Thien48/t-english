import { criteria, passes, type Criterion, type Ratings } from "./evaluator";

export type CalibrationSample = Readonly<{ owner: Ratings; evaluator: Ratings }>;
export type Calibration = Readonly<{ count: number; agreement: number; kappa: number; falsePasses: number;
  meanAbsoluteDifference: Readonly<Record<Criterion, number>>; thresholdsMet: boolean }>;

/** Kappa is 1 for perfect agreement even when both raters use only one class; otherwise the zero-denominator case is 0. */
export function calibrate(samples: readonly CalibrationSample[]): Calibration {
  const count = samples.length;
  if (!count) return { count: 0, agreement: 0, kappa: 0, falsePasses: 0,
    meanAbsoluteDifference: Object.fromEntries(criteria.map(criterion => [criterion, 0])) as Record<Criterion, number>, thresholdsMet: false };
  let agreed = 0; let falsePasses = 0; let ownerPasses = 0; let evaluatorPasses = 0;
  const differences = Object.fromEntries(criteria.map(criterion => [criterion, 0])) as Record<Criterion, number>;
  for (const sample of samples) {
    const owner = passes(sample.owner); const evaluator = passes(sample.evaluator);
    if (owner === evaluator) agreed += 1;
    if (!owner && evaluator) falsePasses += 1;
    if (owner) ownerPasses += 1;
    if (evaluator) evaluatorPasses += 1;
    for (const criterion of criteria) differences[criterion] += Math.abs(sample.owner[criterion] - sample.evaluator[criterion]);
  }
  const agreement = agreed / count;
  const expected = (ownerPasses * evaluatorPasses + (count - ownerPasses) * (count - evaluatorPasses)) / (count * count);
  const kappa = expected === 1 ? (agreement === 1 ? 1 : 0) : (agreement - expected) / (1 - expected);
  const meanAbsoluteDifference = Object.fromEntries(criteria.map(criterion => [criterion, differences[criterion] / count])) as Record<Criterion, number>;
  return { count, agreement, kappa, falsePasses, meanAbsoluteDifference,
    thresholdsMet: agreement >= 0.8 && kappa >= 0.6 && falsePasses <= 2 };
}
