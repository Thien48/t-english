import "server-only";
import { z } from "zod";
import { callModel, type AiCallDependencies } from "../call";
import type { Ledger } from "../budget";
import type { AiEffort } from "../provider";
import { strictSchema, type ToolSet } from "../tool-loop";
import { systemText, packetView } from "./brief";
import { checksOf, judgmentSchema, levels, optionIds, type Brief, type FailureReason, type Judgment, type Lookup, type Packet, type WorkerOutcome } from "./types";

const answerSchema = z.strictObject({
  itemId: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
  correct: z.array(z.enum(optionIds)).max(4).refine(value => new Set(value).size === value.length),
  evidence: z.string().trim().max(400), detail: z.string().trim().max(400),
});
const lookupSchema = z.strictObject({ type: z.literal("lookup"), words: z.array(z.string().trim().min(1).max(80)).min(1).max(12) });
const reportSchema = z.strictObject({ type: z.literal("report"), answers: z.array(answerSchema).optional(), judgments: z.array(judgmentSchema).optional() });
type Action = z.infer<typeof lookupSchema> | z.infer<typeof reportSchema>;

/** Only the fields this worker may use, so the model is never offered an action it does not have. */
function jsonSchemaFor(brief: Brief) {
  const report = brief.worker === "solver" ? { answers: z.array(answerSchema) } : { judgments: z.array(judgmentSchema) };
  const schema = z.toJSONSchema(brief.tools.length
    ? z.strictObject({ type: z.enum(["lookup", "report"]), words: lookupSchema.shape.words.optional(), judgments: z.array(judgmentSchema).optional() })
    : z.strictObject({ type: z.literal("report"), ...report }));
  delete schema.$schema;
  return strictSchema(schema);
}

function parseAction(raw: unknown): Action | undefined {
  if (typeof raw !== "string" || raw.length > 24_000) return undefined;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
    // The model sometimes fills a field it does not use with an empty value.
    const fields = Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== null && !(Array.isArray(entry) && entry.length === 0)));
    if (fields.type === "lookup") {
      delete fields.answers;
      delete fields.judgments;
      return lookupSchema.safeParse(fields).data;
    }
    if (fields.type === "report") {
      delete fields.words;
      return reportSchema.safeParse(fields).data;
    }
    return undefined;
  } catch { return undefined; }
}

export type WorkerOptions = Readonly<{
  model: string; tools?: ToolSet; maxOutputTokens?: number; effort?: AiEffort; traceId?: string;
}>;

const emptyUsage = () => ({ inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 });

/** Account for a worker's own reservations while retaining the shared ledger's atomic cap. */
export function measuredLedger(inner: Ledger, addCost: (cost: number) => void): Ledger {
  return {
    prices: inner.prices,
    snapshot: () => inner.snapshot(),
    reserve(amount) {
      const held = inner.reserve(amount);
      if (!held) return null;
      let settled = false;
      const once = (cost: number) => { if (!settled) { settled = true; addCost(cost); } };
      return {
        settle(model, usage, reported) {
          const result = held.settle(model, usage, reported);
          once(result.costMicroUsd);
          return result;
        },
        settleWorstCase(reported) {
          held.settleWorstCase(reported);
          once(Math.max(amount, Number.isSafeInteger(reported) && (reported ?? 0) > 0 ? reported! : 0));
        },
        release(reported) {
          held.release(reported);
          once(Number.isSafeInteger(reported) && (reported ?? 0) > 0 ? reported! : 0);
        },
      };
    },
  };
}

function validateReport(worker: Brief["worker"], packet: Packet, action: z.infer<typeof reportSchema>): Judgment[] | undefined {
  const judgments: Judgment[] = worker === "solver" ? (() => {
    if (!action.answers || action.judgments !== undefined) return [];
    return action.answers.map(answer => {
      const item = packet.items.find(entry => entry.id === answer.itemId);
      return { itemId: answer.itemId, check: "key", verdict: item && answer.correct.length === 1 && answer.correct[0] === item.key ? "ok" : "defect", evidence: answer.evidence, detail: answer.detail };
    });
  })() : action.judgments && action.answers === undefined ? action.judgments : [];
  const expected = new Set(packet.items.flatMap(item => checksOf[worker].map(check => `${item.id}:${check}`)));
  if (judgments.length !== expected.size) return undefined;
  const seen = new Set<string>();
  for (const judgment of judgments) {
    const key = `${judgment.itemId}:${judgment.check}`;
    if (!expected.has(key) || seen.has(key)) return undefined;
    if (judgment.check === "key" && !judgment.evidence) return undefined;
    seen.add(key);
  }
  return judgments;
}

function findLevel(word: string, tools: ToolSet): Lookup {
  const wanted = word.trim().toLowerCase();
  let cursor: string | undefined;
  const found: number[] = [];
  const visited = new Set<string>();
  for (let page = 0; page < 20; page += 1) {
    const result = tools.call("find_word", { query: word, limit: 10, ...(cursor ? { cursor } : {}) });
    if (result.isError) break;
    let data: unknown;
    try { data = JSON.parse(result.text); } catch { break; }
    if (!data || typeof data !== "object") break;
    const pageData = data as { words?: unknown; next_cursor?: unknown };
    if (Array.isArray(pageData.words)) for (const entry of pageData.words) {
      if (!entry || typeof entry !== "object") continue;
      const value = entry as { word?: unknown; cefr?: unknown };
      if (typeof value.word !== "string" || value.word.trim().toLowerCase() !== wanted) continue;
      const index = levels.findIndex(level => level === value.cefr);
      if (index >= 0) found.push(index);
    }
    if (typeof pageData.next_cursor !== "string" || visited.has(pageData.next_cursor)) break;
    cursor = pageData.next_cursor;
    visited.add(cursor);
  }
  return { word, level: found.length ? levels[Math.min(...found)] : null };
}

const fixedObservation = "Invalid action or incomplete coverage. Return one valid action for every assigned item and check.";

export async function runWorker(deps: AiCallDependencies, brief: Brief, packet: Packet, options: WorkerOptions): Promise<WorkerOutcome> {
  const startedAt = deps.now();
  const deadline = Date.now() + brief.timeoutMs;
  const usage = emptyUsage();
  const lookups: Lookup[] = [];
  let turns = 0;
  let costMicroUsd = 0;
  const ledger = measuredLedger(deps.ledger, cost => { costMicroUsd += cost; });
  const failed = (reason: FailureReason): WorkerOutcome => ({ worker: brief.worker, attempts: 1, turns, usage, costMicroUsd, startedAt, endedAt: deps.now(), status: "failed", reason });
  let observation = "Return one action. Cover every assigned item and check exactly once.";
  for (let turn = 1; turn <= brief.maxTurns; turn += 1) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return failed("timeout");
    turns += 1;
    const data = JSON.stringify({ packet: packetView(brief.worker, packet), lookups, observation: turn === brief.maxTurns ? `${observation} This is the last turn; report now.` : observation })
      .replaceAll("&", "\\u0026").replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
    let result: Awaited<ReturnType<typeof callModel>>;
    try {
      result = await callModel({ ...deps, ledger, attemptTimeoutMs: remaining, deadlineMs: remaining, retry: { ...deps.retry, policy: { maxRetries: 0, baseDelayMs: 0, maxDelayMs: 0, maxRetryAfterMs: 0 } } }, {
        model: options.model, maxOutputTokens: options.maxOutputTokens ?? 2048, ...(options.effort ? { effort: options.effort } : {}),
        system: systemText(brief), messages: [{ role: "user", content: `<quiz_data>\n${data}\n</quiz_data>` }], jsonSchema: jsonSchemaFor(brief),
      }, { traceId: options.traceId ?? `ai-017-${brief.worker}-${startedAt}-${turn}`, feature: "ai-017" });
    } catch { return failed("provider_failed"); }
    if (result.status === "budget_exhausted") return failed("budget_exhausted");
    if (result.status === "disabled") return failed("disabled");
    if (result.status === "failed") return failed(result.kind === "timeout" || result.kind === "deadline_exceeded" ? "timeout" : result.kind === "refusal" ? "refusal" : "provider_failed");
    usage.inputTokens += result.response.usage.inputTokens;
    usage.outputTokens += result.response.usage.outputTokens;
    usage.cacheReadTokens += result.response.usage.cacheReadTokens ?? 0;
    usage.cacheWriteTokens += result.response.usage.cacheWriteTokens ?? 0;
    if (result.response.stopReason !== "end_turn") return failed(result.response.stopReason === "refusal" ? "refusal" : result.response.stopReason === "pause_turn" || result.response.stopReason === "tool_use" ? "turn_limit" : "invalid_output");
    const action = parseAction(result.response.text);
    if (!action) { observation = fixedObservation; if (turn === brief.maxTurns) return failed("invalid_output"); continue; }
    if (action.type === "lookup") {
      if (!brief.tools.includes("find_word") || !options.tools || turn === brief.maxTurns) {
        observation = fixedObservation;
        if (turn === brief.maxTurns) return failed("turn_limit");
        continue;
      }
      for (const word of action.words) if (!lookups.some(entry => entry.word.toLowerCase() === word.toLowerCase())) {
        try { lookups.push(findLevel(word, options.tools)); } catch { lookups.push({ word, level: null }); }
      }
      observation = "Use the lookup levels and report every assigned check now.";
      continue;
    }
    const judgments = validateReport(brief.worker, packet, action);
    if (!judgments) { observation = fixedObservation; if (turn === brief.maxTurns) return failed("invalid_output"); continue; }
    return { worker: brief.worker, attempts: 1, turns, usage, costMicroUsd, startedAt, endedAt: deps.now(), status: "ok", judgments, lookups };
  }
  return failed("turn_limit");
}
