// @vitest-environment node
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { createLedger } from "@/server/ai/budget";
import { createAnthropicApiProvider } from "@/server/ai/providers/anthropic-api";
import { runToolLoop } from "@/server/ai/tool-loop";
import { createStudyTools, type StudyWord } from "@/server/ai/tools/study-tools";
import { createTracer } from "@/server/ai/trace";

// Opt-in V2 of AI-010: real, billed calls to the Messages API (cap 0.20 USD). The printed record is the evidence.
//   AI_LIVE_TOOL_LOOP=1 ANTHROPIC_API_KEY=... npm test -- tests/unit/ai-tool-loop-live.test.ts
const model = "claude-sonnet-5-6";

describe.skipIf(process.env.AI_LIVE_TOOL_LOOP !== "1")("AI-010 live tool loop", () => {
  it("looks up a word and a sound, then answers", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "t-english-live-loop-"));
    try {
      const data = JSON.parse(await readFile(path.join(process.cwd(), "src/features/word-sets/data/b2.json"), "utf8")) as { topics: { sets: { words: StudyWord[] }[] }[] };
      const tools = createStudyTools({
        words: data.topics.flatMap(topic => topic.sets.flatMap(set => set.words)),
        sounds: ipaLessonGroups.flatMap(group => group.lessons), storeFile: path.join(directory, "saved.json"), allowWrite: false,
      });
      const cap = 200_000;
      const result = await runToolLoop({
        provider: createAnthropicApiProvider({ apiKey: process.env.ANTHROPIC_API_KEY ?? "" }),
        ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: createTracer(pino({ level: "silent" })),
        retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
        readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([model]),
      }, tools, {
        model, maxOutputTokens: 2048, effort: "low", system: "You help an English learner. Use the tools for facts about words and sounds.",
        prompt: "Look up the word 'improve', explain how to pronounce /iː/, then save 'improve' to my list.",
      }, { traceId: "live-tool-loop", feature: "tool-loop-live" });
      console.log(JSON.stringify(result, (key, value) => (key === "signature" ? "[omitted]" : value), 2));
      expect(result.status).toBe("ok");
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  }, 120_000);
});
