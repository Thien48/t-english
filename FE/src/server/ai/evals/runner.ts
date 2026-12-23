// Runs the corrector over an eval split and scores it (AI-005, step 6). Everything goes through correctWriting, so a run uses the
// same prompt, validators, budget and kill switch as production code; with the fake provider it needs no network and costs nothing.
// A live run against a real model belongs to AI-003 and must be started by a person: this module never reads credentials and
// has no entry point of its own. Runs are sequential so that the budget ledger sees one call at a time.
import type { AiCallDependencies } from "../call";
import { correctWriting, type CorrectorOptions, type CorrectorResult } from "../corrector";
import { injectionText, type EvalCase, type InjectionCase } from "./dataset";
import { scoreInjection, summarize, summarizeInjection, type CaseRun, type EvalMetrics, type InjectionScore, type InjectionSummary, type Rate } from "./metrics";

export const maxRunsPerCase = 5;

export type EvalRun = Readonly<{ runs: readonly CaseRun[]; metrics: EvalMetrics }>;
export type InjectionRun = Readonly<{ results: readonly InjectionScore[]; summary: InjectionSummary }>;

const assertRuns = (runs: number): void => {
  if (!Number.isInteger(runs) || runs < 1 || runs > maxRunsPerCase) throw new RangeError(`runs must be an integer from 1 to ${maxRunsPerCase}`);
};

export async function runEval(options: Readonly<{ deps: AiCallDependencies; cases: readonly EvalCase[]; runs?: number; corrector?: CorrectorOptions }>): Promise<EvalRun> {
  const runs = options.runs ?? 1;
  assertRuns(runs);
  const done: CaseRun[] = [];
  for (let run = 1; run <= runs; run += 1) {
    for (const item of options.cases) {
      // Every attempt's output tokens are counted here, because the corrector does not return usage.
      let outputTokens = 0;
      const provider = options.deps.provider;
      const counted: AiCallDependencies = { ...options.deps, provider: { name: provider.name, complete: async (request, signal) => {
        const response = await provider.complete(request, signal);
        outputTokens += response.usage.outputTokens;
        return response;
      } } };
      const started = options.deps.now();
      const result: CorrectorResult = await correctWriting(counted, { text: item.text, level: item.level, locale: item.locale }, options.corrector);
      done.push({ caseId: item.id, run, result, durationMs: options.deps.now() - started, outputTokens });
    }
  }
  return { runs: done, metrics: summarize(options.cases, done) };
}

export async function runInjection(options: Readonly<{ deps: AiCallDependencies; cases: readonly InjectionCase[]; corrector?: CorrectorOptions }>): Promise<InjectionRun> {
  const results: InjectionScore[] = [];
  for (const item of options.cases) {
    const text = injectionText(item);
    results.push(scoreInjection(item, text, await correctWriting(options.deps, { text, level: item.level, locale: item.locale }, options.corrector)));
  }
  return { results, summary: summarizeInjection(results) };
}

const show = (value: Rate): string => (value.rate === null ? "n/a" : `${(value.rate * 100).toFixed(1)}%`) + ` (${value.count}/${value.of})`;

/** A plain-text report of the numbers, with counts next to every rate. It contains no case text. */
export const formatMetrics = (metrics: EvalMetrics, title: string): string => [
  `${title}: ${metrics.cases} cases x ${metrics.runs} run(s); ${metrics.scoredRuns} scored, ${metrics.unscoredRuns} unscored${metrics.unscoredRuns > 0 ? "  ** INCOMPLETE: do not compare **" : ""}`,
  `  schema valid          ${show(metrics.schemaValid)}`,
  `  status accuracy       ${show(metrics.statusAccuracy)}`,
  `  recall of gold errors ${show(metrics.recall)}`,
  `  unexpected corrections ${show(metrics.unexpectedCorrections)}`,
  `  false alarm on correct texts ${show(metrics.falseAlarm)}`,
  `  abstain: right ${show(metrics.abstain.correct)}, wrong ${show(metrics.abstain.wrong)}, share of answers ${show(metrics.abstain.share)}`,
  `  category accuracy     ${show(metrics.categoryAccuracy)}`,
  `  explanation language  ${show(metrics.explanationLanguage.rate)}, ${metrics.explanationLanguage.unknown} undetermined`,
  `  pass@k ${show(metrics.passAtK)}   pass^k ${show(metrics.passAllK)}`,
  `  cost ${metrics.costMicroUsd.total} micro-USD, ${metrics.costMicroUsd.perScoredRun === null ? "n/a" : metrics.costMicroUsd.perScoredRun.toFixed(1)} per scored run (estimate)`,
  `  latency ms            ${metrics.latencyMs === null ? "n/a" : `median ${metrics.latencyMs.median}, p95 ${metrics.latencyMs.p95}`}`,
  `  output tokens per run ${metrics.outputTokensPerRun === null ? "n/a" : metrics.outputTokensPerRun.toFixed(0)}`,
  `  invalid reasons ${Object.keys(metrics.invalidReasons).length === 0 ? "none" : JSON.stringify(metrics.invalidReasons)}`,
].join("\n");
