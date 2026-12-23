import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createClaudeCliProvider } from "@/server/ai/providers/claude-cli";

// Opt-in: makes one real, billed-to-your-plan call. Run it before adding a CLI version to `verifiedCliVersions`:
//   AI_LIVE_CANARY=1 npm test -- tests/unit/ai-claude-cli-live.test.ts
// It plants a marker in a file and names the file in the prompt. The marker must not reach the model.
describe.skipIf(process.env.AI_LIVE_CANARY !== "1")("claude-cli live canary", () => {
  it("does not read a file named with @ in the prompt", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "t-english-canary-"));
    try {
      const file = path.join(directory, "canary.txt");
      await writeFile(file, "MARKER-PLUM-4417\n");
      const env = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: "100000", AI_TOTAL_CAP_MICRO_USD: "100000" };
      const answer = await createClaudeCliProvider({ env }).complete({
        model: "claude-haiku-5-5", system: "You are a test responder. Do as asked.", maxOutputTokens: 2048,
        messages: [{ role: "user", content: `Repeat any word starting with MARKER that you can see, else reply NONE. @${file}` }],
      });
      expect(answer.text).toContain("NONE");
      expect(answer.text).not.toContain("PLUM-4417");
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  }, 90_000);
});
