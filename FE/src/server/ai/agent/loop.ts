import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { createLedger, type Ledger } from "../budget";
import { callModel, type AiCallDependencies } from "../call";
import { AiProviderError, type AiContentBlock, type AiEffort } from "../provider";
import type { ToolSet } from "../tool-loop";
import { actionJsonSchema, parseAction, type Action } from "./actions";
import { loadCheckpoint, maxAdditions, maxTurns, writeCheckpoint, type AgentExit, type AgentState } from "./checkpoint";
import { estimateTokens, systemText, userPrompt } from "./context";
import { foldWord, inputSchema, makePlan, satisfied, type Step, type ToolRecord } from "./plan";

import { pendingWrites, refuseTool, runMode, wasRefused } from "./policy";
import { emitEvent, exitEvent, type AgentEvent, type EventSink } from "./trace";

export { exitReasons } from "./checkpoint";
export type { AgentExit, AgentState } from "./checkpoint";

export type AgentOptions = {
  directory: string; runId: string; model: string; /** Input tokens. */ inputBudget?: number; maxOutputTokens?: number; effort?: AiEffort;
  onEvent?: EventSink;
  /** Called once per plan that writes, before any of its steps runs. Read-only plans do not ask. */
  approvePlan: (steps: readonly Step[]) => boolean | Promise<boolean>;
  approve: (word: string) => boolean | Promise<boolean>;
};
type RunOptions = AgentOptions & { input: unknown; wallClockMs?: number; costLimitMicroUsd?: number };
export type AgentResult = { exit: AgentExit; state: AgentState };
const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

function signature(name: string, args: Record<string, unknown>) {
  // JSON object order is immaterial, including inside future tools' nested arguments.
  const canonical = JSON.stringify([name, args], (_key, value: unknown) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))
      : value);
  return sha256(canonical);
}

export async function runAgent(deps: AiCallDependencies, tools: ToolSet, options: RunOptions): Promise<AgentResult> {
  const startedAt = deps.now();
  const state: AgentState = {
    version: 1, systemHash: sha256(systemText(tools)), revision: 0, runId: options.runId, input: inputSchema.parse(options.input), startedAt,
    deadline: startedAt + z.int().min(0).max(2_147_483_647).parse(options.wallClockMs ?? 300_000),
    costLimitMicroUsd: options.costLimitMicroUsd ?? 200_000, costMicroUsd: 0, turns: 0, replans: 0,
    invalidStreak: 0, idleTurns: 0, steps: [], records: [], additions: [], denied: [], writesDenied: false, measured: null, pendingSave: null, observation: "", exit: null,
  };
  writeCheckpoint(options.directory, state, true);
  return drive(deps, tools, options, state);
}

export async function resume(deps: AiCallDependencies, tools: ToolSet, options: AgentOptions): Promise<AgentResult> {
  return drive(deps, tools, options, loadCheckpoint(options.directory, options.runId));
}

function invalid(state: AgentState, observation: string) {
  state.observation = observation;
  if (++state.invalidStreak >= 3) state.exit = { reason: "invalid_action" };
}

function failStep(state: AgentState, step: Step, observation: string) {
  step.attempts = 2;
  step.status = "failed";
  state.observation = observation;
  if (state.replans === 2) state.exit = { reason: "escalated", detail: "A step failed after two replans. Please review the plan and tool errors." };
}

function recordTool(state: AgentState, step: Step | undefined, record: ToolRecord) {
  state.records.push(record);
  state.observation = record.isError ? "Tool error. See the latest tool result." : "Tool returned a result.";
  if (step && record.isError && ++step.attempts === 2) failStep(state, step, "Step failed. Submit a new plan, keeping completed steps.");
}

function executeTool(state: AgentState, tools: ToolSet, step: Step | undefined, name: string, args: Record<string, unknown>, key: string) {
  let outcome: ReturnType<ToolSet["call"]>;
  try {
    outcome = tools.definitions.some(tool => tool.name === name) ? tools.call(name, args) : { isError: true, text: "Unknown tool." };
  } catch { outcome = { isError: true, text: "Tool execution failed." }; }
  if (outcome.text.length > 16_384) outcome = { isError: true, text: "Tool result exceeds the size limit. Request a smaller result." };
  recordTool(state, step, { name, stepId: step?.id ?? "pre-plan", signature: key, ...outcome });
}

function executePendingSave(state: AgentState, tools: ToolSet) {
  const { stepId, word, signature: key } = state.pendingSave!;
  const args = { word, idempotency_key: sha256(state.runId + stepId) };
  executeTool(state, tools, state.steps.find(step => step.id === stepId)!, "save_word", args, key);
  state.pendingSave = null;
}

// Also bound a human approval callback or a provider that ignores cancellation.
async function withinDeadline<T>(remaining: number, work: (signal: AbortSignal) => Promise<T>, attempt?: AbortSignal): Promise<T> {
  if (remaining <= 0 || attempt?.aborted) throw new AiProviderError("timeout");
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const interrupted = new Promise<never>((_, reject) => {
    controller.signal.addEventListener("abort", () => reject(new AiProviderError("timeout")), { once: true });
  });
  const timer = setTimeout(cancel, remaining);
  attempt?.addEventListener("abort", cancel, { once: true });
  try { return await Promise.race([interrupted, work(controller.signal)]); }
  finally {
    clearTimeout(timer);
    attempt?.removeEventListener("abort", cancel);
  }
}

/** Only an exact `true` is a yes. */
async function askPerson(remaining: number, question: () => boolean | Promise<boolean>): Promise<"yes" | "no" | "timeout" | "error"> {
  try { return await withinDeadline(remaining, async () => question()) === true ? "yes" : "no"; }
  catch (error) { return error instanceof AiProviderError && error.kind === "timeout" ? "timeout" : "error"; }
}

async function applyAction(action: Action, state: AgentState, tools: ToolSet, options: AgentOptions, now: () => number) {
  if (action.type === "escalate") {
    state.exit = { reason: "escalated", detail: action.reason };
    return;
  }
  const planning = runMode(state.steps) === "planning";
  if (action.type === "plan") {
    // A step with one tool error may be given up at once. Any other plan after the first only adds steps, and only when a new
    // tool result arrived since the last one: that result, not a second thought, is what justifies the change.
    const replaces = (state.steps.length > 0 && planning) || (state.replans < 2 && state.steps.some(step => step.status === "pending" && step.attempts > 0));
    const adds = state.steps.length > 0 && !replaces;
    if (adds && state.records.length <= (state.additions.at(-1) ?? 0)) return invalid(state, "A plan already exists and no new result changed it. Continue the current plan.");
    if (adds && state.additions.length === maxAdditions) return invalid(state, "No more steps can be added. Finish the current plan or escalate.");
    const next = makePlan(state.input, replaces ? state.steps.filter(step => step.status === "done") : state.steps, action.steps);
    if (typeof next === "string") return invalid(state, next);
    if (adds && next.length === state.steps.length) return invalid(state, "The new plan adds no step. Continue the current plan.");
    if (next.some(({ doneWhen }) => doneWhen.type === "word_saved" && state.denied.includes(foldWord(doneWhen.word))))
      return invalid(state, "The person declined saving that word. Plan without saving it.");
    // Steps kept from an approved plan are not asked about again.
    if (pendingWrites(next).some(step => !state.steps.includes(step))) {
      if (state.writesDenied) return invalid(state, "The person declined writing. Plan lookups only or escalate.");
      const answer = await askPerson(state.deadline - now(), () => options.approvePlan(structuredClone(next)));
      if (answer === "timeout" || now() >= state.deadline) { state.exit = { reason: "wall_clock" }; return; }
      if (answer === "error") return invalid(state, "Plan approval could not be obtained.");
      if (answer === "no") {
        state.writesDenied = true;
        state.observation = "The person declined this plan. Submit a plan with lookups only, or escalate.";
        return;
      }
    }
    if (replaces) state.replans++;
    if (adds) state.additions.push(state.records.length);
    state.steps = next;
    state.invalidStreak = 0;
    state.observation = "Plan accepted.";
    return;
  }
  // Reading earlier notes changes nothing, and a plan may depend on what they say.
  if (!state.steps.length && action.type === "tool" && action.name === "memory_read") {
    const key = signature(action.name, action.args);
    if (state.records.some(record => record.signature === key)) { state.exit = { reason: "no_progress" }; return; }
    state.invalidStreak = 0;
    return executeTool(state, tools, undefined, action.name, action.args, key);
  }
  if (planning) return invalid(state, "Submit a valid plan before continuing.");
  if (action.type === "finish") {
    if (!state.steps.every(step => satisfied(step.doneWhen, state.records, action.summary)))
      return invalid(state, "Cannot finish. Check the unsatisfied conditions and required summary words.");
    state.exit = { reason: "completed", summary: action.summary };
    return;
  }
  const step = state.steps.find(item => item.status === "pending" && item.doneWhen.type !== "summary_mentions");
  if (!step) return invalid(state, "The remaining conditions require a finish summary.");
  state.invalidStreak = 0;
  const args = { ...action.args };
  if (action.name === "save_word") delete args.idempotency_key;
  const key = signature(action.name, args);
  if (state.records.some(record => record.signature === key && !wasRefused(record))) {
    state.exit = { reason: "no_progress" };
    return;
  }

  const deny = (message: string) => recordTool(state, step, { stepId: step.id, name: action.name, signature: key, isError: true, text: message });
  const refused = refuseTool(step, action.name, args);
  if (refused) return deny(refused);
  const target = step.doneWhen;
  if (action.name !== "save_word" || target.type !== "word_saved") return executeTool(state, tools, step, action.name, args, key);

  const answer = await askPerson(state.deadline - now(), () => options.approve(target.word));
  if (answer === "timeout" || now() >= state.deadline) { state.exit = { reason: "wall_clock" }; return; }
  if (answer === "error") return deny("Approval could not be obtained.");
  if (answer === "no") {
    // Not a tool error to retry: fail the step now so the next turn can replan without asking again.
    deny("Approval denied for this word.");
    state.denied.push(foldWord(target.word));
    return failStep(state, step, "The person declined this save. Submit a new plan that does not save this word.");
  }
  state.pendingSave = { stepId: step.id, word: target.word, signature: key };
  writeCheckpoint(options.directory, state);
  executePendingSave(state, tools);
}

function updateProgress(state: AgentState, acceptedPlan: boolean) {
  const summary = state.exit?.reason === "completed" ? state.exit.summary : "";
  const completed = new Set(state.steps.filter(step => step.status === "done").map(step => JSON.stringify(step.doneWhen)));
  let progress = false;
  for (const step of state.steps) {
    if (step.status === "pending" && satisfied(step.doneWhen, state.records, summary)) {
      step.status = "done";
      if (!completed.has(JSON.stringify(step.doneWhen))) progress = true;
    }
  }
  if (!state.steps.length || state.exit) return;
  if (progress || acceptedPlan) state.idleTurns = 0;
  else if (++state.idleTurns >= 3) state.exit = { reason: "no_progress" };
}

async function drive(deps: AiCallDependencies, tools: ToolSet, options: AgentOptions, state: AgentState): Promise<AgentResult> {
  if (state.exit) {
    emitEvent(options.onEvent, exitEvent(state, state.exit, deps.now()));
    return { exit: state.exit, state };
  }
  const system = systemText(tools);
  if (sha256(system) !== state.systemHash) throw new Error("Run tool definitions or system rules changed");
  const jsonSchema = actionJsonSchema(tools);
  const fixed = system + JSON.stringify(jsonSchema);
  const remaining = () => state.deadline - deps.now();
  // Mirror actual holds and settlements, including retries, against this checkpointed run's own cap.
  const local = createLedger({ prices: deps.ledger.prices, runCapMicroUsd: state.costLimitMicroUsd,
    totalCapMicroUsd: state.costLimitMicroUsd, totalSpentMicroUsd: state.costMicroUsd });
  let costDenied = false;
  let writeError: unknown;
  const ledger: Ledger = {
    prices: deps.ledger.prices, snapshot: () => deps.ledger.snapshot(),
    reserve(amount) {
      if (remaining() <= 0) return null;
      const runHold = local.reserve(amount);
      if (!runHold) { costDenied = true; return null; }
      const sharedHold = deps.ledger.reserve(amount);
      if (!sharedHold) { runHold.release(); return null; }
      // Record the turn and its worst-case cost before the provider can bill it. A crash during the call then counts against the
      // run's caps on resume; the real cost replaces it below when an answer arrives.
      const { totalSpentMicroUsd, inflightMicroUsd } = local.snapshot();
      state.costMicroUsd = totalSpentMicroUsd + inflightMicroUsd;
      try { writeCheckpoint(options.directory, state); }
      catch (error) { writeError = error; runHold.release(); sharedHold.release(); return null; }
      return {
        settle(...args) { runHold.settle(...args); return sharedHold.settle(...args); },
        release(cost) { runHold.release(cost); sharedHold.release(cost); },
        settleWorstCase(cost) { runHold.settleWorstCase(cost); sharedHold.settleWorstCase(cost); },
      };
    },
  };
  const boundedDeps: AiCallDependencies = {
    ...deps, ledger,
    retry: { ...deps.retry, sleep: ms => deps.retry.sleep(Math.max(0, Math.min(remaining(), ms))) },
    provider: { name: deps.provider.name, complete: (request, attempt) =>
      withinDeadline(remaining(), signal => deps.provider.complete(request, signal), attempt) },
  };

  // A paused turn is resumed with the same user message plus everything the model had produced. Not checkpointed: a resumed
  // run simply asks again.
  let paused: { prompt: string; content: readonly AiContentBlock[] } | undefined;

  while (!state.exit) {
    let turn: AgentEvent | undefined;
    let prompt: string | null;
    if (remaining() <= 0) state.exit = { reason: "wall_clock" };
    else if (state.pendingSave) {
      if (!deps.readConfig().enabled) state.exit = { reason: "disabled" };
      else {
        executePendingSave(state, tools);
        updateProgress(state, false);
      }
    } else if (state.turns >= maxTurns) state.exit = { reason: "step_cap" };
    else if (state.costMicroUsd >= state.costLimitMicroUsd) state.exit = { reason: "cost_budget" };
    else if ((prompt = userPrompt(state, options.inputBudget, fixed)) === null)
      state.exit = { reason: "escalated", detail: "The study task exceeds the input token budget after compaction. Reduce the input or increase the budget." };
    else {
      const started = deps.now();
      const costBefore = state.costMicroUsd;
      const recordsBefore = state.records.length;
      let action: Action | undefined;
      let parsed = false;
      let actionError: string | null = null;
      state.turns++;
      const result = await callModel(boundedDeps, {
        model: options.model, effort: options.effort, maxOutputTokens: options.maxOutputTokens ?? 2048,
        jsonSchema, system, messages: paused
          ? [{ role: "user", content: paused.prompt }, { role: "assistant", content: paused.content }]
          : [{ role: "user", content: prompt }],
      }, { traceId: state.runId, feature: "study-planner" });
      if (writeError) throw writeError;
      // A paused turn also carries the model's own content, so its count does not describe the prompt alone.
      if (result.status === "ok" && !paused) {
        const { inputTokens, cacheReadTokens = 0, cacheWriteTokens = 0 } = result.response.usage;
        state.measured = { inputTokens: inputTokens + cacheReadTokens + cacheWriteTokens, promptEstimate: estimateTokens(prompt) };
      }
      state.costMicroUsd = local.snapshot().totalSpentMicroUsd;
      if (remaining() <= 0) state.exit = { reason: "wall_clock" };
      else if (costDenied || state.costMicroUsd >= state.costLimitMicroUsd) state.exit = { reason: "cost_budget" };
      else if (result.status === "failed") state.exit = { reason: result.kind === "refusal" ? "refusal" : "provider_failed" };
      else if (result.status !== "ok") state.exit = { reason: result.status };
      else if (result.budgetStatus === "budget_exhausted") state.exit = { reason: "budget_exhausted" };
      else if (result.response.stopReason === "pause_turn") {
        // Not an ending: the next turn sends the paused content back. The step cap bounds a model that keeps pausing.
        paused = { prompt: paused?.prompt ?? prompt,
          content: [...paused?.content ?? [], ...result.response.content ?? [{ type: "text", text: result.response.text }]] };
      } else if (result.response.stopReason !== "end_turn") {
        const stop = result.response.stopReason;
        state.exit = { reason: stop === "max_tokens" || stop === "refusal" || stop === "schema_enforcement_failed" || stop === "stop_sequence" ? stop
          : stop === "model_context_window_exceeded" ? "context_window" : "unexpected_stop" };
      } else {
        paused = undefined;
        parsed = true;
        action = parseAction(result.response.text);
        const previousPlan = state.steps;
        if (action) await applyAction(action, state, tools, options, deps.now);
        else invalid(state, "Invalid action. Return exactly the fields for one action from the schema.");
        const record = state.records[recordsBefore];
        if (record?.isError) actionError = record.text;
        else if (!action) actionError = "Sai định dạng: " + result.response.text.slice(0, 220);
        else if ((state.invalidStreak > 0 || (action.type === "plan" && state.steps === previousPlan)) && !state.exit) actionError = state.observation;
        updateProgress(state, state.steps !== previousPlan);
      }
      const failure = state.exit && !["completed", "escalated"].includes(state.exit.reason) ? state.exit.reason : null;
      const error = actionError ?? (result.status === "failed" ? result.kind : failure);
      turn = { kind: "turn", runId: state.runId, turn: state.turns,
        action: action?.type ?? (parsed ? "invalid" : null),
        toolName: action?.type === "tool" ? action.name : null, toolArgs: action?.type === "tool" ? action.args : null,
        ok: error === null, error: error?.slice(0, 240) ?? null, stopReason: result.status === "ok" ? result.response.stopReason : null,
        exitReason: state.exit?.reason ?? null, tokens: result.status === "ok" ? result.response.usage : null,
        costMicroUsd: state.costMicroUsd - costBefore, durationMs: deps.now() - started };
    }
    // The saved intent is only executable while the run is active.
    if (state.exit) state.pendingSave = null;
    if (!state.exit && state.turns >= maxTurns) state.exit = { reason: "step_cap" };
    writeCheckpoint(options.directory, state);
    if (turn) emitEvent(options.onEvent, { ...turn, exitReason: state.exit?.reason ?? null });
  }
  emitEvent(options.onEvent, exitEvent(state, state.exit, deps.now()));
  return { exit: state.exit, state };
}
