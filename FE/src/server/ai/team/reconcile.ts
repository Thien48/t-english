import "server-only";
import { checks, checksOf, levels, workerIds } from "./types";
import type { Claim, Decision, Judgment, Lookup, Packet, Review, Status, WorkerId, WorkerOutcome } from "./types";

const workerOrder = new Map<WorkerId, number>(workerIds.map((worker, index) => [worker, index]));

/** Normalize typography for comparison, but never accept a token-sized quotation. */
function fold(value: string): string {
  return value.normalize("NFKC").replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, " ").trim().toLocaleLowerCase("en");
}

function contained(needle: string, haystack: string): boolean {
  const quote = fold(needle);
  return quote.length >= 3 && fold(haystack).includes(quote);
}

function wholeWord(needle: string, haystack: string): boolean {
  const word = fold(needle);
  if (word.length < 3) return false;
  const text = fold(haystack);
  let start = text.indexOf(word);
  while (start !== -1) {
    const before = start === 0 ? "" : text[start - 1];
    const after = text[start + word.length] ?? "";
    if (!/[\p{L}\p{N}_]/u.test(before) && !/[\p{L}\p{N}_]/u.test(after)) return true;
    start = text.indexOf(word, start + 1);
  }
  return false;
}

export function proven(packet: Packet, judgment: Judgment, lookups: readonly Lookup[]): boolean {
  const item = packet.items.find(entry => entry.id === judgment.itemId);
  if (!item) return false;
  if (judgment.check === "key" || judgment.check === "evidence")
    return contained(judgment.evidence, packet.passage);
  if (judgment.check === "explanation")
    return [item.explanation, ...item.options.flatMap(option => option.note === undefined ? [] : [option.note])]
      .some(text => contained(judgment.evidence, text));
  if (judgment.verdict !== "defect" ||
    ![item.question, ...item.options.map(option => option.text)].some(text => wholeWord(judgment.evidence, text))) return false;
  const packetLevel = levels.indexOf(packet.level);
  return lookups.some(lookup => fold(lookup.word) === fold(judgment.evidence) &&
    lookup.level !== null && levels.indexOf(lookup.level) > packetLevel);
}

function compareClaims(a: Claim, b: Claim): number {
  return (workerOrder.get(a.worker) ?? Infinity) - (workerOrder.get(b.worker) ?? Infinity) ||
    a.verdict.localeCompare(b.verdict) || a.evidence.localeCompare(b.evidence) ||
    a.detail.localeCompare(b.detail) || Number(a.proven) - Number(b.proven);
}

function decide(claims: readonly Claim[]): Pick<Decision, "rule" | "status"> {
  if (!claims.length) return { rule: "worker_failed", status: "unreviewed" };
  const ok = claims.filter(claim => claim.verdict === "ok");
  const defect = claims.filter(claim => claim.verdict === "defect");
  if (!defect.length) return { rule: "agreed", status: "ok" };
  if (!ok.length) return defect.some(claim => claim.proven)
    ? { rule: "agreed", status: "defect" } : { rule: "no_evidence", status: "ok" };
  const provenOk = ok.some(claim => claim.proven);
  const provenDefect = defect.some(claim => claim.proven);
  if (provenOk && provenDefect) return { rule: "needs_person", status: "needs_person" };
  if (provenOk || provenDefect) return { rule: "proven_side_wins", status: provenDefect ? "defect" : "ok" };
  return { rule: "no_evidence", status: "ok" };
}

export function reconcile(packet: Packet, outcomes: readonly WorkerOutcome[]): Review {
  const byWorker = new Map<WorkerId, WorkerOutcome>();
  for (const outcome of outcomes) {
    if (byWorker.has(outcome.worker)) throw new Error(`Duplicate worker outcome: ${outcome.worker}`);
    byWorker.set(outcome.worker, outcome);
  }
  const workers = [...byWorker.keys()].sort((a, b) => (workerOrder.get(a) ?? 0) - (workerOrder.get(b) ?? 0));
  const failed = workers.flatMap(worker => {
    const outcome = byWorker.get(worker)!;
    return outcome.status === "failed" ? [{ worker, reason: outcome.reason, checks: [...checksOf[worker]] }] : [];
  });
  const decisions: Decision[] = [];
  for (const item of packet.items) for (const check of checks) {
    const assigned = workers.filter(worker => checksOf[worker].includes(check));
    if (!assigned.length) continue;
    const missing = assigned.filter(worker => byWorker.get(worker)?.status === "failed");
    const claims = assigned.flatMap(worker => {
      const outcome = byWorker.get(worker)!;
      if (outcome.status !== "ok") return [];
      return outcome.judgments.filter(judgment => judgment.itemId === item.id && judgment.check === check)
        .map(judgment => ({ worker, verdict: judgment.verdict, evidence: judgment.evidence,
          detail: judgment.detail, proven: proven(packet, judgment, outcome.lookups) }));
    }).sort(compareClaims);
    decisions.push({ packetId: packet.id, itemId: item.id, check, claims, missing, ...decide(claims) });
  }
  return { packetId: packet.id, decisions, failed };
}

/** Three independent `single` runs vote on whether an item/check needs attention. */
export function majority(reviews: readonly Review[]): Review {
  if (reviews.length !== 3) throw new Error("Majority requires exactly three reviews");
  const first = reviews[0];
  if (reviews.some(review => review.packetId !== first.packetId ||
    review.decisions.length !== first.decisions.length ||
    review.decisions.some((decision, index) => {
      const expected = first.decisions[index];
      return decision.packetId !== first.packetId || decision.itemId !== expected.itemId ||
        decision.check !== expected.check || decision.claims.some(claim => claim.worker !== "single") ||
        decision.missing.some(worker => worker !== "single");
    }) || review.failed.some(failure => failure.worker !== "single")))
    throw new Error("Majority reviews must cover the same packet and single-worker checks");
  const decisions = first.decisions.map((decision, index): Decision => {
    const votes = reviews.map(review => review.decisions[index]);
    const unreviewed = votes.filter(vote => vote.status === "unreviewed").length >= 2;
    const flagged = votes.filter(vote => vote.status === "defect" || vote.status === "needs_person").length >= 2;
    const status: Status = unreviewed ? "unreviewed" : !flagged ? "ok" :
      votes.filter(vote => vote.status === "defect").length >= 2 ? "defect" : "needs_person";
    return { packetId: first.packetId, itemId: decision.itemId, check: decision.check,
      claims: votes.flatMap(vote => vote.claims),
      missing: [...new Set(votes.flatMap(vote => vote.missing))],
      rule: unreviewed ? "worker_failed" : status === "needs_person" ? "needs_person" : "agreed", status };
  });
  return { packetId: first.packetId, decisions, failed: reviews.flatMap(review => review.failed) };
}

export function flagged(review: Review, itemId: string): boolean {
  return review.decisions.some(decision => decision.itemId === itemId &&
    (decision.status === "defect" || decision.status === "needs_person"));
}
