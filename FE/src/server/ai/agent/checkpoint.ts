import "server-only";
import { closeSync, lstatSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { z } from "zod";
import { coversMistakes, idSchema, inputSchema, satisfied, stepSchema, text, toolRecordSchema } from "./plan";

const stops = ["step_cap", "cost_budget", "wall_clock", "no_progress", "max_tokens", "refusal",
  "schema_enforcement_failed", "stop_sequence", "context_window", "unexpected_stop", "invalid_action", "disabled", "budget_exhausted", "provider_failed"] as const;
export const exitReasons = ["completed", "escalated", ...stops] as const;
const exitSchema = z.union([
  z.strictObject({ reason: z.literal("completed"), summary: text(2400) }),
  z.strictObject({ reason: z.literal("escalated"), detail: text(600) }),
  z.strictObject({ reason: z.enum(stops) }),
]);
export type AgentExit = z.infer<typeof exitSchema>;
export const maxTurns = 12;
/** How often tool results may add steps to an accepted plan. */
export const maxAdditions = 3;
const count = z.int().nonnegative();
export const stateSchema = z.strictObject({
  version: z.literal(1), systemHash: z.string().regex(/^[a-f0-9]{64}$/), revision: count, runId: idSchema, input: inputSchema,
  startedAt: count, deadline: count, costLimitMicroUsd: count, costMicroUsd: count,
  turns: count.max(maxTurns), replans: count.max(2), invalidStreak: count.max(3), idleTurns: count.max(3),
  steps: z.array(stepSchema).max(8), records: z.array(toolRecordSchema).max(maxTurns),
  observation: z.string().max(1000), exit: exitSchema.nullable(),
  // The provider's input token count for the last prompt, with our estimate of that prompt. Null before the first answer.
  measured: z.strictObject({ inputTokens: count, promptEstimate: count }).nullable().default(null),
  // Number of tool results seen at each accepted addition to the plan.
  additions: z.array(count).max(maxAdditions).default([]),
  // Words the person refused to save. A refusal is final for the whole run.
  denied: z.array(text(80)).max(maxTurns).default([]),
  // The person refused a plan that writes. Only read-only plans are accepted afterwards.
  writesDenied: z.boolean().default(false),
  // Written only after approval, before the tool. A restart can finish this turn without another model call.
  pendingSave: z.strictObject({ stepId: idSchema, word: text(80), signature: toolRecordSchema.shape.signature }).nullable(),
}).refine(state => {
  const summary = state.exit?.reason === "completed" ? state.exit.summary : "";
  if (!state.steps.length) return !state.pendingSave && state.exit?.reason !== "completed" &&
    state.records.every(record => record.name === "memory_read");
  const known = new Set(state.input.mistakes.map(item => item.id));
  const covered = new Set(state.steps.flatMap(step => step.mistakeIds));
  return new Set(state.steps.map(step => step.id)).size === state.steps.length &&
    coversMistakes(state.input, state.steps) && [...covered].every(id => known.has(id)) &&
    state.steps.every(step => (step.status === "failed") === (step.attempts === 2) &&
      (step.status === "done") === satisfied(step.doneWhen, state.records, summary) &&
      (state.exit?.reason !== "completed" || step.status === "done"));
}, "Checkpoint plan or completion evidence is inconsistent").refine(state => {
  const write = state.pendingSave;
  if (!write) return true;
  const step = state.steps.find(item => item.status === "pending" && item.doneWhen.type !== "summary_mentions");
  return !state.exit && !state.steps.some(item => item.status === "failed") && step?.id === write.stepId &&
    step.doneWhen.type === "word_saved" && step.doneWhen.word === write.word;
}, "Pending save does not match the current step");
export type AgentState = z.infer<typeof stateSchema>;

function runDirectory(root: string, runId: string, create: boolean) {
  idSchema.parse(runId);
  const runs = path.join(root, "runs");
  if (create) mkdirSync(runs, { recursive: true, mode: 0o700 });
  if (!lstatSync(runs).isDirectory()) throw new Error("Invalid runs directory");
  const dir = path.join(runs, runId);
  if (create) mkdirSync(dir, { mode: 0o700 }); // An existing run, even a damaged one, requires explicit recovery.
  if (!lstatSync(dir).isDirectory()) throw new Error("Invalid run directory");
  return dir;
}

export function loadCheckpoint(root: string, runId: string): AgentState {
  const file = path.join(runDirectory(root, runId, false), "state.json");
  const stat = lstatSync(file);
  if (!stat.isFile() || stat.size > 2_000_000) throw new Error("Invalid checkpoint file");
  const state = stateSchema.parse(JSON.parse(readFileSync(file, "utf8")));
  if (state.runId !== runId) throw new Error("Checkpoint run ID mismatch");
  return state;
}

/** One coordinator owns a run. Refuse stale state and validate the existing file again before replacing it. */
export function writeCheckpoint(root: string, state: AgentState, create = false): void {
  stateSchema.parse(state);
  const dir = runDirectory(root, state.runId, create);
  if (!create && loadCheckpoint(root, state.runId).revision !== state.revision) throw new Error("Stale checkpoint");
  const next = { ...state, revision: state.revision + 1 };
  const temp = path.join(dir, `state-${randomUUID()}.tmp`);
  const fd = openSync(temp, "wx", 0o600);
  try {
    try { writeFileSync(fd, JSON.stringify(next)); } finally { closeSync(fd); }
    renameSync(temp, path.join(dir, "state.json"));
  } catch (error) {
    unlinkSync(temp);
    throw error;
  }
  state.revision = next.revision;
}
