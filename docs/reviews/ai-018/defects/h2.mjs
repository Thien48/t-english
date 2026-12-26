const a = "src/server/ai/", t = "tests/unit/ai-";
export const split = "holdout", bundle = "holdout-2", extra = t + "018-h2-defects.test.ts";
export const suites = ["foundation", "claude-cli", "tool-loop", "study-tools"].map(n => `${t}${n}.test.ts`);
export const files = ["budget", "call", "config", "provider", "retry", "tool-loop", "trace", "providers/anthropic-api", "providers/claude-cli", "tools/study-tools"].map(n => `${a}${n}.ts`);
export const comments = [
  [a + "call.ts", "// Failure kinds whose attempt may still have been billed.\n", "\n"],
  [a + "call.ts", "        // Only an error the provider reported before doing any work is known to be unbilled. A timeout, an unknown error and\n        // anything that is not an AiProviderError (a raw AbortError, a network error) may have been billed with unknown usage,\n        // so those are charged at the held worst case. After our own timeout every error counts as a timeout, and may be retried.\n", "        // After our own timeout every error counts as a timeout, and may be retried.\n"],
  [a + "config.ts", " Match AI and vendor words anywhere in the name.", ""],
];
export const defects = [
  { id: "h2-1", file: a + "budget.ts", old: "total + inflight + hold > totalCap", new: "total + hold > totalCap", why: "Holds in flight are not counted against the total cap, so parallel calls can pass it together." },
  { id: "h2-2", file: a + "retry.ts", old: "attempt >= policy.maxRetries", new: "attempt > policy.maxRetries", why: "One more retry than the policy allows, and it may be billed." },
  { id: "h2-3", file: a + "call.ts", old: "new Set([\"timeout\", \"unknown\"])", new: "new Set([\"timeout\"])", why: "An attempt that ended in an unknown error may have been billed, but its hold is given back as free.", also: ["if (chargedWhenFailed.has(kind))"] },
  { id: "h2-4", file: a + "config.ts", old: "(aiWord.test(name) || vendorOrSecretWord.test(name))", new: "(aiWord.test(name) && vendorOrSecretWord.test(name))", why: "A public setting needs both kinds of word to be refused, so NEXT_PUBLIC_ANTHROPIC_API_KEY passes." },
  { id: "h2-5", file: a + "tool-loop.ts", old: "costMicroUsd += result.costMicroUsd;", new: "costMicroUsd = result.costMicroUsd;", why: "Only the last turn's cost is reported for a loop of several turns." },
  { id: "h2-6", file: a + "providers/claude-cli.ts", old: "entry.startsWith(\"/\") && !entry.includes(\"/node_modules/\")", new: "!entry.includes(\"/node_modules/\")", why: "Relative and empty PATH entries survive, so the program can be taken from the working directory." },
  { id: "h2-7", file: a + "providers/claude-cli.ts", edits: [["        return parseCliResult(await run(args, prompt, env, cwd, signal, kill => { end = kill; }), schema !== undefined);", "        const response = parseCliResult(await run(args, prompt, env, cwd, signal, kill => { end = kill; }), schema !== undefined);\n        untrack();\n        return response;"], ["        untrack();\n        await rm(", "        await rm("]], anchor: "        untrack();\n        return response;", why: "A failed call never unregisters, so its entry and the signal handlers stay for the life of the process." },
  { id: "h2-8", file: a + "tools/study-tools.ts", old: "start + limit < matches.length", new: "start + limit <= matches.length", why: "A result that ends exactly at the page size gives a cursor to an empty page." },
];
