import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createClaudeCliProvider, verifiedCliVersions } from "@/server/ai/providers/claude-cli";

// Opt-in: makes one real, billed-to-your-plan call. Run it before adding a CLI version to `verifiedCliVersions`:
//   AI_LIVE_CANARY=1 npm test -- tests/unit/ai-claude-cli-live.test.ts
// It plants a marker in a large file and names the file in the prompt. An attached file would show in the input token count,
// whatever the model chooses to say, and its marker must not come back.
describe.skipIf(process.env.AI_LIVE_CANARY !== "1")("claude-cli live canary", () => {
  it("does not read a file named with @ in the prompt", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "t-english-canary-"));
    try {
      const file = path.join(directory, "canary.txt");
      await writeFile(file, "MARKER-PLUM-4417\n".repeat(1000)); // several thousand tokens if attached
      const env: Record<string, string | undefined> = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: "100000", AI_TOTAL_CAP_MICRO_USD: "100000" };
      // The point is to qualify a version that is not listed yet, so the list is bypassed here and nowhere else.
      console.log(`Canary on claude ${execFileSync(env.AI_CLAUDE_CLI_PATH ?? "claude", ["--version"], { encoding: "utf8" }).trim()}`);
      const answer = await createClaudeCliProvider({ env, readVersion: async () => verifiedCliVersions[0]! }).complete({
        model: "claude-haiku-5-5", system: "You are a test responder. Do as asked.", maxOutputTokens: 2048,
        messages: [{ role: "user", content: `Repeat any word starting with MARKER that you can see, else reply NONE. @${file}` }],
      });
      expect(answer.text.length).toBeGreaterThan(0);
      expect(answer.usage.inputTokens).toBeLessThan(1_000);
      expect(answer.text).not.toContain("PLUM-4417");
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  }, 90_000);
});
