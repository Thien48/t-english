const a = "src/server/ai/agent/", t = "tests/unit/ai-";
export const split = "holdout", bundle = "holdout-1", extra = t + "018-h1-defects.test.ts";
export const suites = ["agent-checkpoint", "agent-context", "agent-loop", "agent-memory", "agent-regression", "agent-trace"].map(n => `${t}${n}.test.ts`);
export const files = ["actions", "baseline", "checkpoint", "context", "loop", "memory", "plan", "report", "scenarios", "trace"].map(n => `${a}${n}.ts`);
export const comments = [
  [a + "loop.ts", "  // JSON object order is immaterial, including inside future tools' nested arguments.\n", "\n"],
  [a + "checkpoint.ts", "Refuse stale state and validate the existing file again", "Validate the existing file again"],
];
export const defects = [
  { id: "h1-1", file: a + "loop.ts", old: "Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))", new: "Object.fromEntries(Object.entries(value))", why: "The signature depends on key order, so the same tool call with its arguments in another order is not seen as a repeat." },
  { id: "h1-2", file: a + "loop.ts", edits: [["  try { return await Promise.race([interrupted, work(controller.signal)]); }", "  try { const value = await Promise.race([interrupted, work(controller.signal)]); clearTimeout(timer); return value; }"], ["    clearTimeout(timer);\n    attempt?.", "    attempt?."]], anchor: "clearTimeout(timer); return value;", why: "The timer is cleared only on success. When the work fails it stays pending until the deadline and keeps the process alive." },
  { id: "h1-3", file: a + "loop.ts", old: "  writeCheckpoint(options.directory, state);\n  executePendingSave(state, tools);", new: "  executePendingSave(state, tools);\n  writeCheckpoint(options.directory, state);", why: "The word is saved before the intent is on disk, so a crash in between leaves a write that the checkpoint knows nothing about." },
  { id: "h1-4", file: a + "loop.ts", old: "release(cost) { runHold.release(cost); sharedHold.release(cost); }", new: "release(cost) { runHold.release(); sharedHold.release(cost); }", why: "A cost reported by a failed call never reaches the run's own ledger, so the run cap and the recorded cost miss it." },
  { id: "h1-5", file: a + "plan.ts", old: "plan.filter(step => step.doneWhen.type !== \"summary_mentions\").flatMap(step => step.mistakeIds)", new: "plan.flatMap(step => step.mistakeIds)", why: "A mistake counts as covered by a step that only needs a word in the summary, so a plan with no tool evidence is accepted.", also: ["if (!coversMistakes(input, plan)) return"] },
  { id: "h1-6", file: a + "memory.ts", old: "if (Object.values(parsed.data).some(field => credential.test(field))) return fail(refusal);", new: "if (credential.test(parsed.data.value)) return fail(refusal);", why: "A credential in the key or the source is written to disk, and the file is then refused as damaged on every read." },
  { id: "h1-7", file: a + "context.ts", old: ".replaceAll(\"&\", \"\\\\u0026\").replaceAll(\"<\", \"\\\\u003c\").replaceAll(\">\", \"\\\\u003e\")", new: ".replaceAll(\"&\", \"\\\\u0026\")", why: "Untrusted text can contain </study_data>, close the data block and continue as instructions." },
  { id: "h1-8", file: a + "checkpoint.ts", old: ".revision !== state.revision) throw", new: ".revision < state.revision) throw", why: "A writer holding an old state is no longer refused when the file is newer, so it overwrites later progress." },
];
