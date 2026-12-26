// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import type { AuthContext } from "@/server/auth/handlers";
import type { RunWritingFeedback } from "@/server/ai/orchestrator/types";

vi.mock("@/server/ai/providers/claude-cli", () => ({ cliRefusal: () => null, createClaudeCliProvider: () => ({ name: "fake", complete: vi.fn() }) }));
vi.mock("@/server/rate-limit", () => ({ createLimiter: () => ({ consume: async () => true, reserveDaily: async () => true, acquireLease: async () => async () => {} }) }));
afterEach(() => vi.unstubAllEnvs());

it("counts the spend of earlier runs against the total cap and then answers unavailable", async () => {
  vi.stubEnv("AUTH_SECRET_KEY", Buffer.alloc(32, 7).toString("base64"));
  vi.stubEnv("AI_FEATURES_ENABLED", "true"); vi.stubEnv("AI_RUN_CAP_MICRO_USD", "500000"); vi.stubEnv("AI_TOTAL_CAP_MICRO_USD", "700000");
  const { defaultWritingDeps } = await import("@/server/writing/context");
  const spent: number[] = [];
  const run: RunWritingFeedback = async deps => { spent.push(deps.ai.ledger.snapshot().totalSpentMicroUsd); return { ok: true, response: { status: "unsure" }, costMicroUsd: 400_000, calls: 1 }; };
  const { service } = defaultWritingDeps({ db: {}, clock: { now: () => new Date() } } as unknown as AuthContext, run);
  const send = () => service.feedback("user-a", { text: "I go there.", level: "B1", locale: "vi", goal: "correct", consent: true }, new AbortController().signal);
  await send(); await send();
  await expect(send()).rejects.toMatchObject({ problem: { status: 503 } });
  expect(spent).toEqual([0, 400_000]);
});
