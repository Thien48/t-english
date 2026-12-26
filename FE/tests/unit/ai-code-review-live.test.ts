// @vitest-environment node
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { createLedger, type Ledger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { readAiConfig } from "@/server/ai/config";
import type { AiProvider } from "@/server/ai/provider";
import { cliRefusal, createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { runReviewers } from "@/server/ai/code-review/reviewer";
import { addScore, arms, emptyScore, foundRate, judgeArms, promptHash, scoreArm, verdict, type Arm, type ArmScore, type Pair } from "@/server/ai/code-review/score";
import { reviewCaseSchema, type ReviewCase, type ReviewOutcome } from "@/server/ai/code-review/types";

let live = process.env.AI_LIVE_REVIEW === "1";
const rescoreDirectory = process.env.AI_REVIEW_RESCORE;
let mode: "holdout" | "calibrate" = process.env.AI_REVIEW_MODE === "holdout" ? "holdout" : "calibrate";
const model = "claude-sonnet-5-6";
const root = path.resolve(process.cwd(), "..");
const limit = mode === "calibrate" ? { calls: 6, microUsd: 1_500_000 } : { calls: 42, microUsd: 5_000_000 };
const inline: ReviewCase = { split: "dev", bundle: { id: "rehearsal", files: [{ path: "sample.ts", text: "export const answer = 42;" }] }, labels: [] };
type Saved = { run: number; item: ReviewCase; singles: ReviewOutcome[]; team?: ReviewOutcome[]; calls: number; complete: boolean; live: boolean };

const rehearsal: AiProvider = { name: "rehearsal", async complete() {
  return { text: JSON.stringify({ type: "report", findings: [] }), stopReason: "end_turn", usage: { inputTokens: 1, outputTokens: 1 } };
} };
const readCases = (file: string): ReviewCase[] => readFileSync(file, "utf8").split("\n").filter(Boolean).map(line => reviewCaseSchema.parse(JSON.parse(line)));
const readRuns = (directory: string): Saved[] => readFileSync(path.join(directory, "runs.jsonl"), "utf8").split("\n").filter(Boolean).map(line => JSON.parse(line) as Saved);
const usd = (micro: number) => (micro / 1_000_000).toFixed(3);

function report(scores: Record<Arm, ArmScore>, calls: number, complete: boolean): string {
  const verdicts = verdict(scores);
  const row = (arm: Arm) => {
    const s = scores[arm];
    return `| ${arm} | ${s.found}/${s.labels} (${foundRate(s).toFixed(1)}%) | ${s.extras} | ${s.turns} | ${s.tokens} | ${usd(s.costMicroUsd)} | ${(s.wallMs / 1000).toFixed(1)} s | ${s.failedReviewers} |`;
  };
  return [`# AI-018: so sánh review code (${mode})`, "", `Model: ${live ? model : "diễn tập"}; prompt: ${promptHash()}; lượt gọi: ${calls}.`,
    ...(complete ? [] : ["", "**Chưa hoàn tất; không dùng để kết luận.**"]), "",
    "| Phương án | Tìm được | Phát hiện thừa | Lượt model | Token | USD | Thời gian | Reviewer lỗi |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |", ...arms.map(row), "",
    "| Ngưỡng | Kết quả |", "| --- | --- |",
    `| C hơn A ít nhất 10 điểm | ${verdicts.gain ? "Đạt" : "Không đạt"} |`,
    `| C thừa không quá 1,5 lần A | ${verdicts.quiet ? "Đạt" : "Không đạt"} |`,
    `| C không dưới B | ${verdicts.beatsPooled ? "Đạt" : "Không đạt"} |`, "",
    `Kết luận: ${complete && verdicts.worthIt ? "Đạt" : complete ? "Không đạt" : "Chưa đủ dữ liệu"}.`, ""].join("\n");
}

function rescore(directory: string, saved: Saved[], rejected: ReadonlySet<string>, calls: number, complete: boolean, writePairs = true): Record<Arm, ArmScore> {
  const scores: Record<Arm, ArmScore> = { A: emptyScore(), B: emptyScore(), C: emptyScore() };
  const pairs = new Map<string, Pair>();
  for (const entry of saved) {
    if (mode === "calibrate") {
      for (const outcome of entry.singles) {
        const [arm] = judgeArms(entry.item.bundle, [outcome, outcome, outcome], [outcome, outcome, outcome]);
        const judged = addScore(scores.A, entry.item, arm, rejected);
        for (const pair of judged.candidates) pairs.set(pair.key, pair);
      }
    } else if (entry.team) {
      for (const arm of judgeArms(entry.item.bundle, entry.singles, entry.team)) {
        const judged = addScore(scores[arm.arm], entry.item, arm, rejected);
        for (const pair of judged.candidates) pairs.set(pair.key, pair);
      }
    }
  }
  // Every candidate, not only the chosen ones: a rejection can never promote a pair nobody has read. No arm is named.
  if (writePairs) writeFileSync(path.join(directory, "pairs.json"), JSON.stringify([...pairs.values()].sort((a, b) => a.key.localeCompare(b.key)), null, 2) + "\n");
  writeFileSync(path.join(directory, "report.md"), report(scores, calls, complete));
  return scores;
}

it("runs calibration or locked holdout, or rehearses offline", async () => {
  if (rescoreDirectory) {
    const rejectedFile = path.join(rescoreDirectory, "rejected.json");
    const rejected = JSON.parse(readFileSync(rejectedFile, "utf8")) as unknown;
    if (!Array.isArray(rejected) || !rejected.every(key => typeof key === "string")) throw new Error("rejected.json must be an array of pair keys");
    const saved = readRuns(rescoreDirectory);
    mode = saved.some(entry => entry.team) ? "holdout" : "calibrate";
    live = saved[0]?.live ?? false;
    const calls = saved.at(-1)?.calls ?? 0;
    const complete = saved.at(-1)?.complete ?? false;
    rescore(rescoreDirectory, saved, new Set(rejected), calls, complete, false);
    return;
  }
  const runs = Number(process.env.AI_REVIEW_RUNS ?? 1);
  if (!Number.isSafeInteger(runs) || runs < 1 || runs > 2) throw new Error("AI_REVIEW_RUNS must be 1 or 2");
  if (live && mode === "holdout") {
    const lock = path.join(root, "docs/reviews/ai-018-prompt-lock.txt");
    if (!existsSync(lock) || readFileSync(lock, "utf8").trim() !== promptHash()) throw new Error("Holdout requires the matching prompt lock");
  }
  if (live && !process.env.AI_REVIEW_CASES) throw new Error("AI_REVIEW_CASES is required");
  const cases = live ? readCases(process.env.AI_REVIEW_CASES!).filter(item => item.split === (mode === "holdout" ? "holdout" : "dev")) : [inline];
  if (!cases.length) throw new Error("No cases for this mode");
  const env = { ...process.env, AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: process.env.AI_FEATURES_ENABLED ?? "true",
    AI_RUN_CAP_MICRO_USD: String(limit.microUsd), AI_TOTAL_CAP_MICRO_USD: String(limit.microUsd) };
  const refusal = live && cliRefusal(env, process.platform);
  if (refusal) throw new Error("Claude CLI refused this run: " + refusal);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const directory = live ? path.join(root, "tmp/ai-018", `${mode}-${stamp}`) : mkdtempSync(path.join(tmpdir(), "ai-018-"));
  mkdirSync(directory, { recursive: true });
  const shared = createLedger({ runCapMicroUsd: limit.microUsd, totalCapMicroUsd: limit.microUsd });
  let calls = 0;
  const ledger: Ledger = { ...shared, reserve(amount) {
    if (calls >= limit.calls) return null;
    const reservation = shared.reserve(amount);
    if (reservation) calls++;
    return reservation;
  } };
  const provider = live ? createClaudeCliProvider({ env, maxBudgetUsd: 0.4, timeoutMs: 175_000 }) : rehearsal;
  const deps: AiCallDependencies = { provider, ledger, allowedModels: new Set([model]), now: Date.now, tracer: { record() {} },
    readConfig: () => live ? readAiConfig(env) : { enabled: true, runCapMicroUsd: limit.microUsd, totalCapMicroUsd: limit.microUsd },
    retry: { random: Math.random, sleep: async () => {} } };
  const saved: Saved[] = [];
  let complete = true;
  for (let run = 1; run <= (mode === "holdout" ? runs : 1) && complete; run++) for (const item of cases) {
    // Calibration runs one at a time: each call holds its worst case, and three holds on a large bundle pass the cap together.
    const options = { model, effort: "low" as const, maxConcurrency: mode === "calibrate" ? 1 : 3 };
    const singles = await runReviewers(deps, ["single", "single", "single"], item.bundle, options);
    if (mode === "calibrate" && singles.some(outcome => outcome.status === "failed")) {
      writeFileSync(path.join(directory, "void.json"), JSON.stringify({ calls, spentMicroUsd: ledger.snapshot().runSpentMicroUsd, singles }, null, 2) + "\n");
      throw new Error("Calibration is void: a reviewer failed");
    }
    const team = mode === "holdout" ? await runReviewers(deps, ["correctness", "safety", "lifecycle"], item.bundle, options) : undefined;
    if (team && [...singles, ...team].some(outcome => outcome.status === "failed" && ["budget_exhausted", "disabled"].includes(outcome.reason))) complete = false;
    const entry: Saved = { run, item, singles, ...(team ? { team } : {}), calls, complete, live };
    saved.push(entry);
    appendFileSync(path.join(directory, "runs.jsonl"), JSON.stringify(entry) + "\n", { mode: 0o600 });
    rescore(directory, saved, new Set(), calls, complete);
  }
  const scores = rescore(directory, saved, new Set(), calls, complete);
  if (mode === "calibrate") {
    const s = scores.A;
    writeFileSync(path.join(directory, "calibration.json"), JSON.stringify({ found: s.found, labels: s.labels, percent: foundRate(s),
      missedPerRun: saved.flatMap(entry => entry.singles.map(outcome => scoreArm(entry.item, judgeArms(entry.item.bundle, [outcome, outcome, outcome], [outcome, outcome, outcome])[0].merged).missed)),
      extrasPerRun: saved.flatMap(entry => entry.singles.map(outcome => scoreArm(entry.item, judgeArms(entry.item.bundle, [outcome, outcome, outcome], [outcome, outcome, outcome])[0].merged).extras.length)),
      calls, costMicroUsd: s.costMicroUsd }, null, 2) + "\n");
  }
  expect(calls).toBeLessThanOrEqual(limit.calls);
  if (live) console.log(`AI-018 ${mode}: ${calls} calls. ${directory}`);
  else expect(scores.A).toMatchObject({ labels: 0, found: 0, failedReviewers: 0 });
}, live ? 1_800_000 : 20_000);
