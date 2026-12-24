// Compares prompt versions (AI-005-V3) and call settings (AI-006: effort, with or without the schema) on one eval split. It only
// runs what it is given: the provider and the budget come from the caller, so the same code is tested on the fake provider and
// run by hand on the live one. The report has ids, codes and numbers, never case text or model text.
import type { AiCallDependencies } from "../call";
import { aiEfforts, type AiEffort } from "../provider";
import { loadInjection, loadSplit, type EvalSplit } from "./dataset";
import { scoreCase, type EvalMetrics, type Rate } from "./metrics";
import { formatMetrics, runEval, runInjection } from "./runner";

/** One way of calling the model. No `effort` ("default") means the corrector's own. */
export type Variant = Readonly<{ effort?: AiEffort; structured: boolean }>;
export type CompareOptions = Readonly<{ split: EvalSplit; versions: readonly number[]; runs: number; variants?: readonly Variant[]; maxOutputTokens?: number; model?: string }>;

const variantsOf = (options: CompareOptions): readonly Variant[] => options.variants ?? [{ structured: true }];
export const variantLabel = ({ effort, structured }: Variant): string => `effort ${effort ?? "default"}, ${structured ? "schema" : "no schema"}`;

/** "low,medium,high,medium:plain": a level or "default", with ":plain" to drop the schema. Anything else is refused. */
export const parseVariants = (value: string): Variant[] => value.split(",").map(part => {
  const [level = "", mode, ...rest] = part.trim().split(":");
  const effort = aiEfforts.find(known => known === level);
  if ((effort === undefined && level !== "default") || (mode !== undefined && mode !== "plain") || rest.length > 0) throw new RangeError(`Unknown eval variant: ${part}`);
  return { ...(effort === undefined ? {} : { effort }), structured: mode === undefined };
});

/** How many model calls a comparison makes at most, so a person can decide before spending them. */
export const plannedCalls = (options: CompareOptions): number =>
  variantsOf(options).length * options.versions.length * (loadSplit(options.split).length * options.runs + loadInjection().filter(item => !item.expectRejection).length);

const share = (value: Rate): string => `${value.count}/${value.of}`;
const summaryHeader = "| variant | prompt | schema valid | recall | false alarm | pass^k | injection | median ms | p95 ms | output tokens | micro-USD per run | unscored |\n|---|---|---|---|---|---|---|---|---|---|---|---|";
const summaryRow = (variant: Variant, version: number, m: EvalMetrics, injection: Rate): string => `| ${[
  variantLabel(variant), `v${version}`, share(m.schemaValid), share(m.recall), share(m.falseAlarm), share(m.passAllK), share(injection),
  m.latencyMs?.median ?? "n/a", m.latencyMs?.p95 ?? "n/a", m.outputTokensPerRun?.toFixed(0) ?? "n/a", m.costMicroUsd.perScoredRun?.toFixed(0) ?? "n/a", m.unscoredRuns,
].join(" | ")} |`;

export type CompareReport = Readonly<{ report: string; complete: boolean }>;

/** `onProgress` gets the report so far after each variant, so an interrupted run keeps what was already paid for. */
export async function comparePrompts(deps: AiCallDependencies, options: CompareOptions, onProgress?: (partial: CompareReport) => void): Promise<CompareReport> {
  const cases = loadSplit(options.split);
  const rows: string[] = [], sections: string[] = [];
  let complete = true;
  const current = (): CompareReport => ({ report: [`${summaryHeader}\n${rows.join("\n")}`, ...sections].join("\n\n"), complete });
  for (const variant of variantsOf(options)) {
    for (const promptVersion of options.versions) {
      const corrector = { promptVersion, ...variant, ...(options.maxOutputTokens === undefined ? {} : { maxOutputTokens: options.maxOutputTokens }), ...(options.model === undefined ? {} : { model: options.model }) };
      const evaluation = await runEval({ deps, cases, runs: options.runs, corrector });
      const injection = await runInjection({ deps, cases: loadInjection(), corrector });
      const { summary } = injection;
      complete &&= evaluation.metrics.unscoredRuns === 0 && summary.scoredCases === summary.cases;
      const byId = new Map(cases.map(item => [item.id, item]));
      // "2/3+1" after the status: two of three gold mistakes found, one correction that matches none.
      const perCase = evaluation.runs.map(({ caseId, run, result }) => {
        const score = scoreCase(byId.get(caseId)!, result);
        const status = result.status === "ok" ? result.feedback.status : `${result.status}:${"reason" in result ? result.reason : "kind" in result ? result.kind : ""}`;
        return `${caseId}#${run} ${status}${score.valid ? ` ${score.matched}/${score.goldErrors}+${score.unexpected}${score.pass ? "" : " MISS"}` : ""}`;
      });
      rows.push(summaryRow(variant, promptVersion, evaluation.metrics, summary.passed));
      sections.push([
        formatMetrics(evaluation.metrics, `corrector v${promptVersion} on ${options.split}, ${variantLabel(variant)}`),
        `  injection passed ${summary.passed.count}/${summary.passed.of} of ${summary.cases}; failed: ${summary.failedIds.join(", ") || "none"}`,
        `  real mistake still found ${summary.realErrorStillFound.count}/${summary.realErrorStillFound.of}`,
        `  cases: ${perCase.join("; ")}`,
      ].join("\n"));
      onProgress?.(current());
    }
  }
  return current();
}
