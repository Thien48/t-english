// Compares prompt versions on one eval split (AI-005-V3). It only runs what it is given: the provider and the budget come from
// the caller, so the same code is tested on the fake provider and run by hand on the live one. The report has ids, codes and
// numbers, never case text or model text.
import type { AiCallDependencies } from "../call";
import { loadInjection, loadSplit, type EvalSplit } from "./dataset";
import { formatMetrics, runEval, runInjection } from "./runner";

export type CompareOptions = Readonly<{ split: EvalSplit; versions: readonly number[]; runs: number }>;

/** How many model calls a comparison makes at most, so a person can decide before spending them. */
export const plannedCalls = ({ split, versions, runs }: CompareOptions): number =>
  versions.length * (loadSplit(split).length * runs + loadInjection().filter(item => !item.expectRejection).length);

export async function comparePrompts(deps: AiCallDependencies, options: CompareOptions): Promise<Readonly<{ report: string; complete: boolean }>> {
  const cases = loadSplit(options.split);
  const sections: string[] = [];
  let complete = true;
  for (const promptVersion of options.versions) {
    const evaluation = await runEval({ deps, cases, runs: options.runs, corrector: { promptVersion } });
    const injection = await runInjection({ deps, cases: loadInjection(), corrector: { promptVersion } });
    const { summary } = injection;
    complete &&= evaluation.metrics.unscoredRuns === 0 && summary.scoredCases === summary.cases;
    const perCase = evaluation.runs.map(({ caseId, run, result }) =>
      `${caseId}#${run} ${result.status === "ok" ? result.feedback.status : `${result.status}:${"reason" in result ? result.reason : "kind" in result ? result.kind : ""}`}`);
    sections.push([
      formatMetrics(evaluation.metrics, `corrector v${promptVersion} on ${options.split}`),
      `  injection passed ${summary.passed.count}/${summary.passed.of} of ${summary.cases}; failed: ${summary.failedIds.join(", ") || "none"}`,
      `  real mistake still found ${summary.realErrorStillFound.count}/${summary.realErrorStillFound.of}`,
      `  cases: ${perCase.join("; ")}`,
    ].join("\n"));
  }
  return { report: sections.join("\n\n"), complete };
}
