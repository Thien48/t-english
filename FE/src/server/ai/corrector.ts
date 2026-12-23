import "server-only";
import { randomUUID } from "node:crypto";
import { callModel, type AiCallDependencies } from "./call";
import type { AiDisabledReason } from "./config";
import { explanationLanguages, validateInput, type InputRejection } from "./guardrails/input-validator";
import { validateWritingFeedback, type OutputRejection } from "./guardrails/output-validator";
import { getTemplate, promptRef, type PromptRef } from "./prompts/registry";
import { escapeForPrompt, renderPrompt, unescapeFromPrompt } from "./prompts/renderer";
import type { AiEffort } from "./provider";
import { writingFeedbackJsonSchema, type WritingFeedback } from "./schemas/writing-feedback";

// The writing corrector (AI-005, step 4): joins the pieces into one function with no route and no UI.
//   input validation -> strict render -> callModel (budget, kill switch, retry) -> output validation -> unescape -> re-validate
// Mandatory before a route calls this, as for callModel: authenticate the caller, apply the per-user quota, obtain consent for any
// stored text, and keep the model on the deployment's allow-list (it is chosen here, never from client input).
// Owner's choice (2026-12-23): Sonnet, not Haiku. Eval numbers recorded before that date were measured on claude-haiku-5-5.
export const correctorModel = "claude-sonnet-5-6";
export const correctorFeature = "writing-feedback";
// Three corrections need under 800; the rest is room for a model that thinks before answering.
const defaultMaxOutputTokens = 2048;
// Chosen by the AI-006 sweep (docs/decisions/0010): raise only after an eval shows a higher level does better.
export const correctorEffort: AiEffort = "low";

// The version sent by default. Registering a newer template must not change behaviour: raise this only after an eval comparison.
export const correctorPromptVersion = 1;
/** `structured: false` drops the call-time schema, for comparing the two in an eval. `effort` unset means `correctorEffort`. */
export type CorrectorOptions = Readonly<{ model?: string; promptVersion?: number; maxOutputTokens?: number; structured?: boolean; effort?: AiEffort }>;
export type CorrectorResult =
  | Readonly<{ status: "ok"; feedback: WritingFeedback; prompt: PromptRef; traceId: string; costMicroUsd: number }>
  | Readonly<{ status: "rejected_input"; reason: InputRejection }>
  // The model answered (and was paid for) but the answer is not safe to show; `reason` is a code, never the model's text.
  | Readonly<{ status: "invalid_output"; reason: OutputRejection | "unexpected_stop"; prompt: PromptRef; traceId: string; costMicroUsd: number }>
  | Readonly<{ status: "disabled"; reason: AiDisabledReason; traceId: string }>
  | Readonly<{ status: "budget_exhausted"; traceId: string }>
  | Readonly<{ status: "failed"; kind: string; traceId: string }>;

export async function correctWriting(
  deps: AiCallDependencies, input: Readonly<{ text: unknown; level: unknown; locale: unknown }>, options: CorrectorOptions = {},
): Promise<CorrectorResult> {
  const checked = validateInput(input);
  if (!checked.ok) return { status: "rejected_input", reason: checked.reason };
  const { text, level, locale } = checked.value;

  const template = getTemplate("corrector", options.promptVersion ?? correctorPromptVersion);
  const ref = promptRef(template);
  const prompt = renderPrompt(template, { level, explanation_language: explanationLanguages[locale], learner_text: text });
  // The trace id is made here, not taken from the caller, so nothing a user chose can end up in a log line.
  const traceId = `corrector-${randomUUID()}`;
  const result = await callModel(deps, {
    model: options.model ?? correctorModel, system: prompt.system, messages: [{ role: "user", content: prompt.user }],
    maxOutputTokens: options.maxOutputTokens ?? defaultMaxOutputTokens,
    ...(options.structured === false ? {} : { jsonSchema: writingFeedbackJsonSchema }),
    effort: options.effort ?? correctorEffort,
  }, { traceId, feature: correctorFeature, prompt: ref });

  if (result.status === "disabled") return { status: "disabled", reason: result.reason, traceId };
  if (result.status === "budget_exhausted") return { status: "budget_exhausted", traceId };
  if (result.status === "failed") return { status: "failed", kind: result.kind, traceId };

  const invalid = (reason: OutputRejection | "unexpected_stop"): CorrectorResult =>
    ({ status: "invalid_output", reason, prompt: ref, traceId, costMicroUsd: result.costMicroUsd });
  // A reply cut off by the token limit, or a refusal, is not an answer even if part of it parses.
  if (result.response.stopReason !== "end_turn") return invalid("unexpected_stop");

  // The model saw the escaped text, so its quotes are checked against the escaped text.
  const first = validateWritingFeedback(result.response.text, escapeForPrompt(text));
  if (!first.ok) return invalid(first.reason);
  if (first.feedback.status !== "ok") return { status: "ok", feedback: first.feedback, prompt: ref, traceId, costMicroUsd: result.costMicroUsd };

  // Turn quote and corrected back into the learner's real characters, so the quote can be found and highlighted in their text.
  // The explanation is not unescaped: it is model prose, and decoding it could turn "&lt;img&gt;" into live markup. Decoding
  // can still create "<" in `corrected`, so the decoded answer goes through the validator again, against the original text.
  const decoded = {
    status: "ok",
    corrections: first.feedback.corrections.map(correction => ({
      ...correction, quote: unescapeFromPrompt(correction.quote), corrected: unescapeFromPrompt(correction.corrected),
    })),
  };
  const second = validateWritingFeedback(JSON.stringify(decoded), text);
  if (!second.ok) return invalid(second.reason);
  return { status: "ok", feedback: second.feedback, prompt: ref, traceId, costMicroUsd: result.costMicroUsd };
}
