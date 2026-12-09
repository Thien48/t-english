#!/usr/bin/env node
// Read-only delivery metrics from harness/feature_list.json. Dates come from evidence records, so they measure
// verification activity, not calendar effort. Usage: node harness/metrics.mjs [--json]
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { reviewQueue, REVIEW_QUEUE_LIMIT } from "./verify.mjs";

const DAY = 86_400_000;
const median = values => {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b), mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const round = value => (value === null ? null : Math.round(value * 10) / 10);
const times = f => (f.verification_evidence ?? []).map(e => Date.parse(e.checked_at)).filter(Number.isFinite);

export function computeMetrics(backlog, now = Date.now()) {
  const features = backlog.features ?? [];
  const status = {};
  for (const f of features) status[f.status] = (status[f.status] ?? 0) + 1;

  // Review wait: from the latest evidence (usually the V1 pass) of a feature blocked on review until now.
  const queue = reviewQueue(backlog).map(f => ({ id: f.id, waitingDays: times(f).length ? round((now - Math.max(...times(f))) / DAY) : null }));
  const waits = queue.map(q => q.waitingDays).filter(w => w !== null);

  // Cycle time: first to last evidence of a completed feature (verification span, a lower bound on effort).
  const completed = features.filter(f => f.status === "completed" && times(f).length);
  const cycles = completed.map(f => (Math.max(...times(f)) - Math.min(...times(f))) / DAY);
  const completedByMonth = {};
  for (const f of completed) {
    const month = new Date(Math.max(...times(f))).toISOString().slice(0, 7);
    completedByMonth[month] = (completedByMonth[month] ?? 0) + 1;
  }

  // Evidence quality: outcomes, how often a requirement passed on its first recorded attempt, dirty-tree share.
  const evidence = features.flatMap(f => f.verification_evidence ?? []);
  const outcomes = { pass: 0, fail: 0, skipped: 0 };
  for (const e of evidence) outcomes[e.outcome] = (outcomes[e.outcome] ?? 0) + 1;
  const firstAttempts = new Map();
  for (const f of features) for (const e of [...(f.verification_evidence ?? [])].sort((a, b) => Date.parse(a.checked_at) - Date.parse(b.checked_at))) {
    if (!firstAttempts.has(e.requirement_id)) firstAttempts.set(e.requirement_id, e.outcome);
  }
  const firsts = [...firstAttempts.values()];

  return {
    features: features.length,
    status,
    reviewQueue: { size: queue.length, limit: REVIEW_QUEUE_LIMIT, medianWaitDays: round(median(waits)), maxWaitDays: waits.length ? Math.max(...waits) : null, oldest: [...queue].sort((a, b) => b.waitingDays - a.waitingDays).slice(0, 5) },
    completed: { count: completed.length, medianCycleDays: round(median(cycles)), byMonth: Object.fromEntries(Object.entries(completedByMonth).sort()) },
    evidence: {
      records: evidence.length,
      outcomes,
      firstAttemptPassRate: firsts.length ? round((100 * firsts.filter(o => o === "pass").length) / firsts.length) : null,
      dirtyTreeShare: evidence.length ? round((100 * evidence.filter(e => e.working_tree === "dirty").length) / evidence.length) : null,
    },
  };
}

function main(args) {
  const backlog = JSON.parse(readFileSync(fileURLToPath(new URL("./feature_list.json", import.meta.url)), "utf8"));
  const m = computeMetrics(backlog);
  if (args.includes("--json")) { console.log(JSON.stringify(m, null, 2)); return 0; }
  console.log(`Features: ${m.features} (${Object.entries(m.status).map(([k, v]) => `${k} ${v}`).join(", ")})`);
  console.log(`Review queue: ${m.reviewQueue.size} (limit ${m.reviewQueue.limit}); median wait ${m.reviewQueue.medianWaitDays ?? "-"} d, max ${m.reviewQueue.maxWaitDays ?? "-"} d; oldest ${m.reviewQueue.oldest.map(q => `${q.id} ${q.waitingDays} d`).join(", ") || "-"}`);
  console.log(`Completed: ${m.completed.count}; median verification span ${m.completed.medianCycleDays ?? "-"} d; by month ${Object.entries(m.completed.byMonth).map(([k, v]) => `${k} ${v}`).join(", ")}`);
  console.log(`Evidence: ${m.evidence.records} records (pass ${m.evidence.outcomes.pass}, fail ${m.evidence.outcomes.fail}, skipped ${m.evidence.outcomes.skipped}); first-attempt pass ${m.evidence.firstAttemptPassRate}%; dirty tree ${m.evidence.dirtyTreeShare}%`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
