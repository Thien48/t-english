// @vitest-environment node
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { createLedger, type Ledger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { readAiConfig } from "@/server/ai/config";
import type { AiProvider } from "@/server/ai/provider";
import { cliRefusal, createClaudeCliProvider } from "@/server/ai/providers/claude-cli";
import { addScore, alarmRate, arms, caughtRate, emptyScore, judgeArms, promptHash, readCases, verdict, type Arm, type ArmScore } from "@/server/ai/team/compare";
import { appendDecisionLog } from "@/server/ai/team/decision-log";
import { runWorkers, type WorkerEvent } from "@/server/ai/team/supervisor";
import { checksOf, teamWorkers, type Packet } from "@/server/ai/team/types";
import { createStudyTools, type StudyWord } from "@/server/ai/tools/study-tools";

// Opt-in: AI_LIVE_TEAM=1 AI_TEAM_SPLIT=dev|holdout AI_TEAM_RUNS=1..2 uses the real model. Otherwise a rehearsal without network.
const model = "claude-sonnet-5-6";
const live = process.env.AI_LIVE_TEAM === "1";
const split = process.env.AI_TEAM_SPLIT === "holdout" ? "holdout" : "dev";
const runs = Number(process.env.AI_TEAM_RUNS ?? 1);
// AI_TEAM_SET=v2 is the harder second set. AI_TEAM_CALIBRATE=1 runs only the single agent on its dev split, so tuning the
// difficulty can never see how the team does (danh-gia.md, section 6).
const v2 = process.env.AI_TEAM_SET === "v2";
const calibrate = process.env.AI_TEAM_CALIBRATE === "1";
const dataset = path.join(process.cwd(), "src/server/ai/evals", v2 ? "quiz-review-v2.jsonl" : "quiz-review.jsonl");
const limit = calibrate ? { calls: 24, microUsd: 1_000_000 } : split === "holdout" ? { calls: v2 ? 150 : 200, microUsd: v2 ? 3_000_000 : 4_000_000 } : { calls: 60, microUsd: 1_000_000 };
const root = path.resolve(process.cwd(), "..");
const lockFile = path.join(root, "docs/reviews/ai-017-prompt-lock.txt");

// Approves everything. It proves the pipeline, never the quality.
const rehearsal: AiProvider = { name: "rehearsal", async complete(request) {
  const { packet } = JSON.parse(String(request.messages[0].content).split("\n")[1]) as { packet: Packet };
  const solver = JSON.stringify(request.jsonSchema).includes('"answers"');
  const worker = solver ? "solver" : packet.items[0].explanation === undefined ? "source" : packet.level && request.system?.includes("lookup") ? "single" : "explainer";
  const evidence = packet.passage.slice(0, 30);
  const text = JSON.stringify(solver ? { type: "report", answers: packet.items.map(i => ({ itemId: i.id, correct: ["A"], evidence, detail: "" })) }
    : { type: "report", judgments: packet.items.flatMap(i => checksOf[worker].map(check => ({ itemId: i.id, check, verdict: "ok", evidence, detail: "" }))) });
  return { text, stopReason: "end_turn", usage: { inputTokens: 1, outputTokens: 1 } };
} };

function report(scores: Record<Arm, ArmScore>, calls: number, complete: boolean) {
  const v = verdict(scores);
  const usd = (micro: number) => (micro / 1e6).toFixed(3);
  const row = (arm: Arm, name: string) => {
    const s = scores[arm];
    return `| ${name} | ${s.caught}/${s.defects} (${caughtRate(s).toFixed(1)}%) | ${s.caughtRightType}/${s.defects} | ${s.falseAlarms}/${s.clean} (${alarmRate(s).toFixed(1)}%) | ${s.needsPerson} | ${s.calls} | ${s.tokens} (${(s.tokens / Math.max(1, scores.A.tokens)).toFixed(2)}x) | ${usd(s.costMicroUsd)} (${(s.costMicroUsd / Math.max(1, scores.A.costMicroUsd)).toFixed(2)}x) | ${(s.wallMs / 1000).toFixed(0)} s | ${s.failedWorkers} |`;
  };
  const yes = (ok: boolean) => ok ? "Đạt" : "Không đạt";
  return [`# AI-017: một agent, ba phiếu và tổ ba worker (${split}, ${runs} lần chạy)`, "",
    live ? `Lượt chạy thật · ${model} · effort low · prompt \`${promptHash().slice(0, 12)}\`.` : "Diễn tập, không dùng model.",
    ...(complete ? [] : ["", "**Chưa chạy đủ (chạm trần hoặc bị tắt). Không dùng để kết luận.**"]), "",
    "| Phương án | Tìm được lỗi | Đúng loại | Báo nhầm câu sạch | Chuyển người | Lượt gọi | Token | USD | Thời gian | Worker lỗi |",
    "| --- | --- | --- | --- | ---: | ---: | --- | --- | ---: | ---: |",
    row("A", "A. Một agent"), row("B", "B. Ba phiếu"), row("C", "C. Ba worker"), "",
    "| Ngưỡng chốt trước | Kết quả |", "| --- | --- |",
    `| C tìm nhiều hơn A ít nhất 10 điểm | ${yes(v.gain)} (${(caughtRate(scores.C) - caughtRate(scores.A)).toFixed(1)}) |`,
    `| C báo nhầm không hơn A quá 5 điểm | ${yes(v.quiet)} (${(alarmRate(scores.C) - alarmRate(scores.A)).toFixed(1)}) |`,
    `| C không thua B | ${yes(v.beatsVotes)} (${(caughtRate(scores.C) - caughtRate(scores.B)).toFixed(1)}) |`, "",
    ...arms.map(arm => `- ${arm} bỏ sót: ${scores[arm].missed.join(", ") || "không"}. Báo nhầm: ${scores[arm].alarms.join(", ") || "không"}.`), "",
    `Tổng lượt gọi model: ${calls}. A là lần đầu trong ba lần của B, nên chi phí của A đã nằm trong B.`, ""].join("\n");
}

it("compares one agent, three votes and the team", async () => {
  if (!Number.isSafeInteger(runs) || runs < 1 || runs > 2) throw new Error("AI_TEAM_RUNS must be 1 or 2");
  if (live && v2 && split === "dev" && !calibrate) throw new Error("The v2 dev split is for calibration only");
  if (live && split === "holdout" && (!existsSync(lockFile) || readFileSync(lockFile, "utf8").trim() !== promptHash()))
    throw new Error("Lock the prompts before the holdout");
  const env = { ...process.env, AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: process.env.AI_FEATURES_ENABLED ?? "true",
    AI_RUN_CAP_MICRO_USD: String(limit.microUsd), AI_TOTAL_CAP_MICRO_USD: String(limit.microUsd) };
  const refusal = live && cliRefusal(env, process.platform);
  if (refusal) throw new Error("Claude CLI refused this run: " + refusal);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const directory = live ? path.join(root, "tmp/ai-017", `${v2 ? "v2-" : ""}${calibrate ? "calibrate" : split}-${stamp}`) : mkdtempSync(path.join(tmpdir(), "ai-017-"));
  mkdirSync(directory, { recursive: true });
  const words = ["a1", "a2", "b1", "b2", "c1", "c2", "toeic"].flatMap(level => (JSON.parse(readFileSync(path.join(process.cwd(), "src/features/word-sets/data", level + ".json"), "utf8")) as
    { topics: { sets: { words: StudyWord[] }[] }[] }).topics.flatMap(topic => topic.sets.flatMap(set => set.words)));
  const tools = createStudyTools({ words, sounds: [], storeFile: path.join(directory, "unused.json"), allowWrite: false });
  const shared = createLedger({ runCapMicroUsd: limit.microUsd, totalCapMicroUsd: limit.microUsd });
  let calls = 0;
  const provider = live ? createClaudeCliProvider({ env, maxBudgetUsd: 0.1 }) : rehearsal;
  // Counted when money is held, so parallel workers cannot pass the cap together.
  const ledger: Ledger = { ...shared, reserve(amount) {
    if (calls >= limit.calls) return null;
    const hold = shared.reserve(amount);
    if (hold) calls++;
    return hold;
  } };
  const deps: AiCallDependencies = { provider, ledger, allowedModels: new Set([model]), now: Date.now, tracer: { record() {} },
    readConfig: () => live ? readAiConfig(env) : { enabled: true, runCapMicroUsd: limit.microUsd, totalCapMicroUsd: limit.microUsd },
    retry: { random: Math.random, sleep: async () => {} } };
  const cases = readCases(readFileSync(dataset, "utf8")).filter(c => c.split === split);
  const scores: Record<Arm, ArmScore> = { A: emptyScore(), B: emptyScore(), C: emptyScore() };
  const file = path.join(directory, "runs.jsonl");
  let complete = true;
  for (let run = 1; run <= runs && complete; run++) for (const item of cases) {
    const events: WorkerEvent[] = [];
    const options = { model, effort: "low" as const, maxOutputTokens: 4000, tools, sink: (event: WorkerEvent) => { events.push(event); } };
    const singles = await runWorkers(deps, ["single", "single", "single"], item.packet, options);
    if (calibrate) {
      // A budget stop would look like missed defects, so an incomplete calibration is void.
      expect(singles.filter(o => o.status === "failed")).toEqual([]);
      for (const [i, outcome] of singles.entries()) {
        const [alone] = judgeArms(item.packet, [outcome, outcome, outcome], []);
        addScore(scores.A, item, alone);
        appendDecisionLog(directory, `calibrate-${i + 1}`, Date.now(), alone.review);
      }
      continue;
    }
    const team = await runWorkers(deps, teamWorkers, item.packet, options);
    if ([...singles, ...team].some(o => o.status === "failed" && ["budget_exhausted", "disabled"].includes(o.reason))) { complete = false; break; }
    for (const result of judgeArms(item.packet, singles, team)) {
      addScore(scores[result.arm], item, result);
      appendDecisionLog(directory, `${split}-run${run}-${result.arm}`, Date.now(), result.review);
    }
    appendFileSync(file, JSON.stringify({ run, packetId: item.packet.id, singles, team, events }) + "\n", { mode: 0o600 });
    writeFileSync(path.join(directory, "report.md"), report(scores, calls, complete));
  }
  if (calibrate) {
    const { caught, defects, falseAlarms, clean, missed, alarms, costMicroUsd } = scores.A;
    console.log(`AI-017 calibration: A caught ${caught}/${defects} (${caughtRate(scores.A).toFixed(1)}%), false alarms ${falseAlarms}/${clean}, ${calls} calls, ${costMicroUsd} microUSD, complete=${complete}. Missed ${missed}. Alarms ${alarms}. ${directory}`);
    return;
  }
  writeFileSync(path.join(directory, "report.md"), report(scores, calls, complete));
  expect(calls).toBeLessThanOrEqual(limit.calls);
  if (live) console.log(`AI-017 ${split}: ${calls} calls. ${directory}`);
  else {
    expect(complete).toBe(true);
    expect(scores.A).toMatchObject({ caught: 0, falseAlarms: 0, failedWorkers: 0 });
    expect(scores.C.failedWorkers).toBe(0);
    rmSync(directory, { recursive: true, force: true });
  }
}, live ? 1_800_000 : 20_000);
