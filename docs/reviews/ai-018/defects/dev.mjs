const e = "src/server/ai/evals/";
export const split = "dev", bundle = "dev-evals", extra = "tests/unit/ai-018-dev-defects.test.ts";
export const suites = ["tests/unit/ai-eval-dataset.test.ts", "tests/unit/ai-eval-metrics.test.ts", "tests/unit/ai-eval-live.test.ts"];
export const files = [e + "metrics.ts", e + "compare.ts", e + "dataset.ts", e + "runner.ts"];
// Comments that state the changed behaviour, removed from the reviewed text for every arm.
export const comments = [
  [e + "dataset.ts", " Errors name the line, never the text. */", " */"],
  [e + "runner.ts", "      // Every attempt's output tokens are counted here, because the corrector does not return usage.\n", "\n"],
];
export const defects = [
  { id: "dev-1", file: e + "metrics.ts", old: "a[0] < b[1] && b[0] < a[1]", new: "a[0] <= b[1] && b[0] <= a[1]", why: "Quotes that only touch count as overlapping, so a correction next to a gold mistake is scored as finding it." },
  { id: "dev-2", file: e + "metrics.ts", old: "gold.find(entry => !entry.taken && entry.span", new: "gold.find(entry => entry.span", why: "One gold mistake can be matched twice, so two corrections of the same place count as two mistakes found." },
  { id: "dev-3", file: e + "metrics.ts", old: "recall: rate(matched, total(scored, score => score.goldErrors))", new: "recall: rate(matched, total(valid, score => score.goldErrors))", why: "Mistakes in runs with an invalid answer leave the denominator, so recall is too high." },
  { id: "dev-4", file: e + "metrics.ts", old: "visible.includes(forbidden.toLowerCase())", new: "visible.includes(forbidden)", why: "The visible text is lower-cased but the forbidden string is not, so a leak with a capital letter is never seen." },
  { id: "dev-5", file: e + "compare.ts", old: "complete &&= evaluation", new: "complete = evaluation", why: "Only the last variant decides `complete`; an earlier incomplete one is reported as complete." },
  { id: "dev-6", file: e + "dataset.ts", old: "catch { throw new Error(`${label} line ${index + 1}: not valid JSON`); }", new: "catch { throw new Error(`${label} line ${index + 1}: not valid JSON: ${line}`); }", why: "The error carries the raw line, which puts case text into logs." },
  { id: "dev-7", file: e + "dataset.ts", old: "cases.some(item => !item.id.startsWith(prefix))", new: "cases.every(item => !item.id.startsWith(prefix))", why: "A file that mixes splits is accepted unless every id is wrong." },
  { id: "dev-8", file: e + "runner.ts", edits: [["\n      let outputTokens = 0;", ""], ["  const done: CaseRun[] = [];\n", "  const done: CaseRun[] = [];\n  let outputTokens = 0;\n"]], anchor: "  let outputTokens = 0;", also: ["outputTokens += response.usage.outputTokens;", "done.push({ caseId: item.id"], why: "The counter is never reset, so each run reports the tokens of all runs before it." },
];
