import "server-only";
import { maxFindings, type Bundle, type Located, type Merged, type ReviewOutcome } from "./types";

const fold = (value: string) => value.replace(/^\s*\d+\|\s*/, "").replace(/\s+/g, " ").trim();
const rank = { high: 0, medium: 1, low: 2 } as const;

/** Accept only quotes present in the named file, then correct the claimed line. */
export function locate(bundle: Bundle, outcome: ReviewOutcome): { located: Located[]; rejected: number } {
  const located: Located[] = [];
  let rejected = 0;
  if (outcome.status !== "ok") return { located, rejected };
  const files = new Map(bundle.files.map(file => [file.path, file.text.split("\n").map(fold)]));
  for (const finding of outcome.findings) {
    const lines = files.get(finding.file);
    const quotes = finding.quote.split("\n").map(fold).filter(quote => quote.length >= 6);
    if (!lines || quotes.length === 0) { rejected++; continue; }
    let chosen: number | undefined;
    for (const quote of quotes) {
      const matches = lines.flatMap((line, index) => line.includes(quote) ? [index + 1] : []);
      if (matches.length) {
        chosen = matches.sort((a, b) => Math.abs(a - finding.line) - Math.abs(b - finding.line) || a - b)[0];
        break;
      }
    }
    if (chosen === undefined) { rejected++; continue; }
    located.push({ ...finding, line: chosen, reviewer: outcome.reviewer });
  }
  return { located, rejected };
}

/** Each inner list is one independent reviewer run, even when IDs repeat. */
export function merge(runs: readonly (readonly Located[])[]): Merged[] {
  const sorted = runs.flatMap((claims, run) => claims.map(claim => ({ claim, run })))
    .sort((a, b) => a.claim.file.localeCompare(b.claim.file) || a.claim.line - b.claim.line || a.run - b.run);
  const groups: typeof sorted[] = [];
  for (const item of sorted) {
    const group = groups.at(-1);
    if (group?.[0].claim.file === item.claim.file && item.claim.line - group[0].claim.line <= 5) group.push(item);
    else groups.push([item]);
  }
  return groups.map(group => {
    const lineVotes = new Map<number, Set<number>>();
    for (const { claim, run } of group) {
      if (!lineVotes.has(claim.line)) lineVotes.set(claim.line, new Set());
      lineVotes.get(claim.line)!.add(run);
    }
    const line = [...lineVotes].sort((a, b) => b[1].size - a[1].size || a[0] - b[0])[0][0];
    return { file: group[0].claim.file, line,
      severity: group.map(item => item.claim.severity).sort((a, b) => rank[a] - rank[b])[0],
      votes: new Set(group.map(item => item.run)).size, claims: group.map(item => item.claim) };
  }).sort((a, b) => rank[a.severity] - rank[b.severity] || b.votes - a.votes || a.file.localeCompare(b.file) || a.line - b.line)
    .slice(0, maxFindings);
}
