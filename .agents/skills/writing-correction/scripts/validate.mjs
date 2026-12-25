#!/usr/bin/env node
// Checks a drafted answer with the app's own validators, so the skill and the app cannot disagree (AI-008).
// Usage: node validate.mjs <learner-text-file> <answer-file>. Exit 0 accepted, 1 rejected, 2 could not check.
import { readFileSync } from "node:fs";
// A namespace import: a named one would fail before any code runs on a Node without registerHooks, with exit 1 (= "rejected").
import * as nodeModule from "node:module";

const finish = (code, result) => {
  console.log(JSON.stringify(result));
  process.exit(code);
};

try {
  const [textFile, answerFile] = process.argv.slice(2);
  if (!textFile || !answerFile) finish(2, { ok: false, reason: "cannot_check", code: "usage", usage: "validate.mjs <learner-text-file> <answer-file>" });
  // The app's modules import each other without extensions, which Node does not resolve by itself.
  nodeModule.registerHooks({
    resolve(specifier, context, nextResolve) {
      const ours = specifier.startsWith(".") && context.parentURL?.includes("/src/server/ai/") && !/\.[cm]?[jt]s$/.test(specifier);
      return nextResolve(ours ? `${specifier}.ts` : specifier, context);
    },
  });
  const read = file => readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const guardrails = new URL("../../../../FE/src/server/ai/guardrails/", import.meta.url);
  const { validateInput } = await import(new URL("input-validator.ts", guardrails).href);
  const { validateWritingFeedback } = await import(new URL("output-validator.ts", guardrails).href);
  // Level and language do not change what is accepted here; only the text is checked.
  const input = validateInput({ text: read(textFile), level: "unknown", locale: "en" });
  if (!input.ok) finish(1, { ok: false, stage: "input", reason: input.reason });
  const output = validateWritingFeedback(read(answerFile), input.value.text);
  if (!output.ok) finish(1, { ok: false, stage: "output", reason: output.reason, correctionIndex: output.correctionIndex });
  finish(0, { ok: true });
} catch (error) {
  // The code only: a message could repeat the learner's text.
  finish(2, { ok: false, reason: "cannot_check", code: error?.code ?? error?.name });
}
