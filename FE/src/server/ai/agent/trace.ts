import "server-only";
import type { AiStopReason, AiUsage } from "../provider";
import type { Action } from "./actions";
import type { AgentExit, AgentState } from "./checkpoint";

/** Turn costs/durations are deltas. The exit carries the whole run's cost and elapsed time. */
export type AgentEvent = {
  kind: "turn" | "exit"; runId: string; turn: number;
  action: Action["type"] | "invalid" | null; toolName: string | null; toolArgs: Record<string, unknown> | null;
  ok: boolean; error: string | null; stopReason: AiStopReason | null; exitReason: AgentExit["reason"] | null;
  tokens: AiUsage | null; costMicroUsd: number; durationMs: number;
};
export type EventSink = (event: AgentEvent) => void | Promise<void>;

export function emitEvent(sink: EventSink | undefined, event: AgentEvent) {
  if (!sink) return;
  try { Promise.resolve(sink(structuredClone(event))).catch(() => undefined); }
  catch { /* Observers cannot abort a paid run. */ }
}

export function exitEvent(state: AgentState, exit: AgentExit, now: number): AgentEvent {
  const ok = exit.reason === "completed" || exit.reason === "escalated";
  return { kind: "exit", runId: state.runId, turn: state.turns, action: null, toolName: null, toolArgs: null,
    ok, error: ok ? null : exit.reason, stopReason: null, exitReason: exit.reason, tokens: null,
    costMicroUsd: state.costMicroUsd, durationMs: now - state.startedAt };
}
