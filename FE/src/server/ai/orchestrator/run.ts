import "server-only";
import { randomUUID } from "node:crypto";
import type { FeedbackRequest, FeedbackResponse } from "@/features/writing/feedback-contract";
import { correctWriting } from "../corrector";
import { checkCoachFeedback, parseCoachAnswer } from "../evals/coach";
import { hasHiddenCharacters } from "../guardrails/characters";
import { validateInput } from "../guardrails/input-validator";
import { hasLinkOrMarkup } from "../guardrails/links";
import { validateWritingFeedback } from "../guardrails/output-validator";
import { getTemplate } from "../prompts/registry";
import { renderPrompt, unescapeFromPrompt } from "../prompts/renderer";
import type { Correction } from "../schemas/writing-feedback";
import { aggregate } from "./aggregate";
import { locateCorrections } from "./locate";
import { improve } from "./optimize";
import { makePlan, type Task } from "./planner";
import { routeGoal } from "./router";
import { RunBudget } from "./run-budget";
import { orchestratorLimits, type OrchestratorDependencies, type OrchestratorEvent, type OrchestratorResult, type RunWritingFeedback, type StopReason } from "./types";
import { runWorker, type WorkerResult } from "./workers";

const safe = (value: string) => !hasHiddenCharacters(value) && !hasLinkOrMarkup(value);

async function fallback(budget: RunBudget, model: string, text: string, locale: "en" | "vi" | "es", tasks: readonly Task[]): Promise<FeedbackResponse | null> {
  const prompt = renderPrompt(getTemplate("coach", 4), { explanation_language: { en: "English", vi: "Vietnamese", es: "Spanish" }[locale], learner_text: text });
  const result = await budget.call({ model, maxOutputTokens: 4096, system: prompt.system, messages: [{ role: "user", content: prompt.user }] }, "fallback");
  if (result.status !== "ok" || result.response.stopReason !== "end_turn" || result.response.text.length > 12_000) return null;
  const parsed = parseCoachAnswer(result.response.text).feedback;
  if (!parsed) return null;
  const decoded = { ...parsed, level_reason: unescapeFromPrompt(parsed.level_reason), corrected_text: unescapeFromPrompt(parsed.corrected_text),
    errors: parsed.errors.map(error => ({ ...error, quote: unescapeFromPrompt(error.quote), corrected: unescapeFromPrompt(error.corrected), explanation: unescapeFromPrompt(error.explanation) })),
    upgrade: { ...parsed.upgrade, text: unescapeFromPrompt(parsed.upgrade.text), lessons: parsed.upgrade.lessons.map(item => ({ phrase: unescapeFromPrompt(item.phrase), why: unescapeFromPrompt(item.why) })) } };
  const checked = checkCoachFeedback(decoded, text);
  if (!Object.values(checked).every(Boolean) || !safe(decoded.level_reason) || !safe(decoded.upgrade.text)
    || !decoded.upgrade.lessons.every(item => safe(item.phrase) && safe(item.why))) return null;
  const corrections: Correction[] = [];
  for (const error of decoded.errors) {
    const item = { quote: error.quote, corrected: error.corrected, explanation: error.explanation, category: "other" as const };
    if (!validateWritingFeedback(JSON.stringify({ status: "ok", corrections: [item] }), text).ok) return null;
    corrections.push(item);
  }
  const upgrade = { targetLevel: decoded.upgrade.target_level, text: decoded.upgrade.text,
    lessons: decoded.upgrade.lessons };
  const whole = { index: 1, start: 0, end: text.length, text };
  const reviewed = { reviewedText: text, corrections: locateCorrections(text, corrections, corrections.map(() => whole)),
    level: { estimate: decoded.level, reason: decoded.level_reason }, upgrade, vocabulary: [] };
  // The one-call coach answer has no vocabulary notes, so a planned vocabulary part is named, not hidden.
  if (tasks.some(task => task.part === "vocabulary")) return { ...reviewed, status: "partial", missing: [{ part: "vocabulary" }] };
  return { ...reviewed, status: corrections.length ? "ok" : "no_errors" };
}

/** All event fields are fixed metadata. A sink failure cannot change learner feedback. */
function emitter(deps: OrchestratorDependencies, runId: string) {
  return (step: OrchestratorEvent["step"], phase: OrchestratorEvent["phase"], extra: Partial<OrchestratorEvent> = {}) => {
    try { deps.sink?.({ runId, at: deps.ai.now(), step, phase, ...extra }); } catch { /* telemetry is optional */ }
  };
}

export const runWritingFeedback = (async (deps: OrchestratorDependencies, request: Omit<FeedbackRequest, "consent">): Promise<OrchestratorResult> => {
  let budget: RunBudget | undefined;
  const runId = randomUUID();
  const emit = emitter(deps, runId);
  // The frozen event type has no calls field; end.attempt carries the physical call count.
  const failed = (reason: StopReason): OrchestratorResult => {
    emit("end", "end", { reason, costMicroUsd: budget?.spent ?? 0, attempt: budget?.calls ?? 0, status: "failed" });
    return { ok: false, reason, costMicroUsd: budget?.spent ?? 0, calls: budget?.calls ?? 0 };
  };
  const done = (response: FeedbackResponse): OrchestratorResult => {
    emit("end", "end", { status: response.status, costMicroUsd: budget?.spent ?? 0, attempt: budget?.calls ?? 0 });
    return { ok: true, response, costMicroUsd: budget?.spent ?? 0, calls: budget?.calls ?? 0 };
  };
  try {
    if (deps.signal?.aborted) return failed("cancelled");
    const checked = validateInput(request);
    if (!checked.ok) return done({ status: "cannot_assess", reason: checked.reason === "empty_text" ? "too_short" : "unreadable" });
    const text = checked.value.text;
    if (text.trim().split(/\s+/).length < 3) return done({ status: "cannot_assess", reason: "too_short" });
    const limits = Object.fromEntries(Object.entries(orchestratorLimits).map(([key, ceiling]) => {
      const offered = deps.limits?.[key as keyof typeof orchestratorLimits];
      return [key, typeof offered === "number" && Number.isFinite(offered) && offered >= 0 ? Math.min(ceiling, Math.floor(offered)) : ceiling];
    })) as unknown as typeof orchestratorLimits;
    budget = new RunBudget(deps.ai, limits, deps.signal);
    if (deps.signal?.aborted) return failed("cancelled");
    emit("route", "start");
    const route = await routeGoal(budget, deps.model, request.goal, request.request);
    emit("route", "end", { status: route });
    if (budget.stopped) return failed(budget.stopped);
    if (route === "unsure") return done({ status: "unsure" });
    if (route === "correct") {
      const answer = await correctWriting(budget.ai, { text, level: request.level, locale: request.locale }, { model: deps.model });
      if (budget.stopped) return failed(budget.stopped);
      if (answer.status === "disabled") return failed("disabled");
      if (answer.status === "budget_exhausted") return failed("cost_limit");
      if (answer.status === "failed") return failed("provider_failed");
      if (answer.status === "invalid_output" || answer.status === "rejected_input") return failed("invalid_output");
      if (answer.feedback.status === "cannot_assess") return done({ status: "cannot_assess", reason: answer.feedback.reason });
      const corrections = answer.feedback.status === "ok" ? locateCorrections(text, answer.feedback.corrections, answer.feedback.corrections.map(() => ({ index: 1, start: 0, end: text.length, text }))) : [];
      return done({ status: corrections.length ? "ok" : "no_errors", reviewedText: text, corrections, level: null, upgrade: null, vocabulary: [] });
    }
    emit("plan", "start");
    const plan = await makePlan(budget, deps.model, text);
    emit("plan", "end", { status: plan.assessment });
    if (budget.stopped) return failed(budget.stopped);
    if (plan.assessment !== "assessable") return done({ status: "cannot_assess", reason: plan.assessment });
    const tasks = plan.tasks;
    const results: WorkerResult[] = [];
    let next = 0;
    const execute = async () => {
      while (next < tasks.length && !budget?.stopped) {
        const task: Task = tasks[next++]!;
        const subtask = task.part === "errors" ? `errors-${task.section.index}` : task.part;
        const result = await runWorker(budget!, deps.model, task, text, request.locale, request.level, deps.tools,
          attempt => emit("worker", "start", { subtask, attempt }));
        results.push(result);
        emit("worker", "end", { subtask, status: result.value ? "ok" : "failed", ...(result.reason ? { reason: result.reason } : {}) });
      }
    };
    await Promise.all(Array.from({ length: Math.min(limits.maxConcurrency, tasks.length) }, execute));
    if (deps.signal?.aborted) return failed("cancelled");
    if (budget.stopped === "cancelled" || budget.stopped === "disabled") return failed(budget.stopped);
    if (budget.stopped && !results.some(result => result.value)) return failed(budget.stopped);
    if (results.every(result => !result.value)) {
      if (!results.length || results.some(result => result.reason !== "invalid_output")) return failed(results.some(result => result.reason === "refusal") ? "refusal" : "provider_failed");
      emit("fallback", "start");
      const response = await fallback(budget, deps.model, text, request.locale, tasks);
      emit("fallback", "end", { status: response ? "ok" : "failed" });
      if (budget.stopped) return failed(budget.stopped);
      return response ? done(response) : failed("provider_failed");
    }
    emit("merge", "start");
    const response = aggregate(text, tasks, results);
    emit("merge", "end", { status: response.status });
    // Improvement is optional: whatever happens here, the merged answer is already good enough to show.
    let best = response;
    try {
      best = (await improve(budget, deps.model, { learnerText: text, level: request.level, locale: request.locale }, response,
        (step, phase, version, status) => emit(step, phase, { attempt: version + 1, ...(status ? { status } : {}) }))).response;
    } catch { /* keep the merged answer */ }
    if (deps.signal?.aborted) return failed("cancelled");
    return done(best);
  } catch {
    return failed(budget?.stopped ?? "provider_failed");
  }
}) satisfies RunWritingFeedback;
