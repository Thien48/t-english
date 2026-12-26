import "server-only";
import { callModel, type AiCallDependencies, type AiCallMeta, type AiCallResult } from "./call";
import type { AiContentBlock, AiEffort, AiMessage, AiToolDefinition } from "./provider";

// Bounded tool-calling loop (AI-010). Every turn goes through `callModel`, so the kill switch, budget, retry and trace apply per
// turn, and the same obligations (authentication, quota) stay with the caller. Tool names and inputs come from the model.
export const maxToolTurns = 4;

/** What `createStudyTools` returns. `call` reports failures as results instead of throwing. */
export type ToolSet = Readonly<{
  definitions: readonly AiToolDefinition[];
  call(name: string, input: unknown): Readonly<{ isError: boolean; text: string }>;
}>;
export type ToolLoopRequest = Readonly<{ model: string; system?: string; prompt: string; maxOutputTokens: number; effort?: AiEffort }>;
export type ToolCallRecord = Readonly<{ name: string; isError: boolean }>;
export type ToolLoopResult =
  | Readonly<{ status: "ok"; text: string; turns: number; toolCalls: readonly ToolCallRecord[]; costMicroUsd: number; messages: readonly AiMessage[] }>
  | Readonly<{ status: "stopped"; reason: "max_tokens" | "refusal" | "schema_enforcement_failed" | "stop_sequence" | "model_context_window_exceeded" | "turn_limit" | "invalid_response"; turns: number; toolCalls: readonly ToolCallRecord[]; costMicroUsd: number }>
  | Exclude<AiCallResult, Readonly<{ status: "ok" }>>;

// Strict tool use accepts only part of JSON Schema and refuses these limits. The tool still enforces every one of them itself.
const unsupportedInStrict: ReadonlySet<string> = new Set(["minLength", "maxLength", "pattern", "minimum", "maximum", "multipleOf"]);
/** Removes the limits from schema keywords only: a property that happens to be called `pattern` stays. */
export const strictSchema = (schema: unknown): Record<string, unknown> => {
  const clean = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(clean);
    if (typeof node !== "object" || node === null) return node;
    return Object.fromEntries(Object.entries(node).filter(([key]) => !unsupportedInStrict.has(key)).map(([key, value]) =>
      [key, key === "properties" ? Object.fromEntries(Object.entries(value as object).map(([name, property]) => [name, clean(property)])) : clean(value)]));
  };
  return clean(schema) as Record<string, unknown>;
};

const toolFailed = "The tool failed. Do not retry; tell the user.";

export async function runToolLoop(deps: AiCallDependencies, tools: ToolSet, request: ToolLoopRequest, meta: AiCallMeta): Promise<ToolLoopResult> {
  const definitions = tools.definitions.map(({ name, description, inputSchema }) => ({ name, description, inputSchema: strictSchema(inputSchema) }));
  const messages: AiMessage[] = [{ role: "user", content: request.prompt }];
  const toolCalls: ToolCallRecord[] = [];
  let costMicroUsd = 0;

  for (let turn = 1; turn <= maxToolTurns; turn += 1) {
    const result = await callModel(deps, {
      model: request.model, maxOutputTokens: request.maxOutputTokens, messages: [...messages], tools: definitions,
      // The last turn must answer in words: there is no turn left to read another result.
      toolChoice: turn === maxToolTurns ? "none" : "auto",
      ...(request.system === undefined ? {} : { system: request.system }),
      ...(request.effort === undefined ? {} : { effort: request.effort }),
    }, meta);
    if (result.status !== "ok") return result;
    costMicroUsd += result.costMicroUsd;
    const { response } = result;
    const stopped = (reason: Extract<ToolLoopResult, { status: "stopped" }>["reason"]): ToolLoopResult =>
      ({ status: "stopped", reason, turns: turn, toolCalls, costMicroUsd });

    const content: readonly AiContentBlock[] = response.content ?? [{ type: "text", text: response.text }];
    if (response.stopReason === "end_turn") {
      return { status: "ok", text: response.text, turns: turn, toolCalls, costMicroUsd, messages: [...messages, { role: "assistant", content }] };
    }
    if (response.stopReason === "pause_turn") {
      if (turn === maxToolTurns) return stopped("turn_limit");
      messages.push({ role: "assistant", content }); // sent back unchanged, with no new user message
      continue;
    }
    // Run tools only on `tool_use`: at any other stop a call may be cut off.
    if (response.stopReason !== "tool_use") return stopped(response.stopReason);
    if (turn === maxToolTurns) return stopped("turn_limit");

    const results: AiContentBlock[] = [];
    for (const block of content) {
      if (block.type !== "tool_use") continue;
      const { id, name, input } = block;
      if (typeof id !== "string" || typeof name !== "string") return stopped("invalid_response");
      let outcome: ReturnType<ToolSet["call"]>;
      try { outcome = tools.call(name, input); } catch { outcome = { isError: true, text: toolFailed }; }
      toolCalls.push({ name, isError: outcome.isError });
      results.push({ type: "tool_result", tool_use_id: id, content: outcome.text, ...(outcome.isError ? { is_error: true } : {}) });
    }
    if (results.length === 0) return stopped("invalid_response");
    // The assistant turn goes back unchanged, and every result goes in the one message that follows it.
    messages.push({ role: "assistant", content }, { role: "user", content: results });
  }
  throw new Error("unreachable"); // the last turn always returns
}
