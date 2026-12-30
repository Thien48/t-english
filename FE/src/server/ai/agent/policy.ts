import "server-only";
import { foldWord, type Step, type ToolRecord } from "./plan";

// The tool belt is read-only unless a tool is listed as a write (A04). A tool missing from both lists is refused, so adding one
// to a ToolSet does not grant it to the agent.
export const readTools: ReadonlySet<string> = new Set(["find_word", "get_ipa_sound", "memory_read"]);
/** Each write tool runs only for the current step of an approved plan, and only on the target that step names. */
export const writeTools = { save_word: "word_saved", memory_write: "weakness_remembered" } as const;
export const isWriteTool = (name: string): name is keyof typeof writeTools => Object.hasOwn(writeTools, name);

const writeTargets: ReadonlySet<string> = new Set(Object.values(writeTools));

/** Planning reads and proposes. Executing starts when a plan is accepted, and ends when a step fails. */
export function runMode(steps: readonly Step[]): "planning" | "executing" {
  return !steps.length || steps.some(step => step.status === "failed") ? "planning" : "executing";
}

/** Steps a person must approve before the plan is executed. A plan without any is read-only. */
export function pendingWrites(steps: readonly Step[]): Step[] {
  return steps.filter(step => step.status === "pending" && writeTargets.has(step.doneWhen.type));
}

const refusals = {
  save_word: "save_word requires only the current word_saved target.",
  memory_write: "memory_write requires the key of the current weakness_remembered step.",
} as const;
/** The call never ran, so the same call is still new once its own step is current. */
export const wasRefused = (record: Pick<ToolRecord, "isError" | "text">) =>
  record.isError && Object.values<string>(refusals).includes(record.text);

/** Returns why a tool call is outside the approved plan, or null when it is allowed. */
export function refuseTool(step: Step, name: string, args: Record<string, unknown>): string | null {
  if (!isWriteTool(name)) return readTools.has(name) ? null : "Unknown tool.";
  const target = step.doneWhen;
  if (name === "save_word") {
    return target.type === "word_saved" && typeof args.word === "string" && foldWord(args.word) === foldWord(target.word) &&
      Object.keys(args).length === 1 ? null : refusals.save_word;
  }
  return target.type === "weakness_remembered" && args.key === target.key ? null : refusals.memory_write;
}
