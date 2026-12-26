import { randomBytes } from "node:crypto";
import { expect, it, vi } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { runWritingFeedback } from "@/server/ai/orchestrator/run";
import type { AuthConfig } from "@/server/auth/config";
import { csrfTokenFor } from "@/server/auth/csrf";
import { dispatchNextBackend } from "@/server/auth/dispatch";
import { authenticate, type AuthContext } from "@/server/auth/handlers";
import type { Database } from "@/server/db";
import type { Limiter } from "@/server/rate-limit";
import { createWritingService } from "@/server/writing/service";
import { createFakeProvider, fakeFailure, fakeReply, type FakeStep } from "../support/fake-provider";

// The whole server path of one submission: dispatcher, handler, service and the real orchestrator. Only the model is scripted.
vi.mock("@/server/auth/handlers", async importOriginal => ({
  ...await importOriginal<typeof import("@/server/auth/handlers")>(),
  authenticate: vi.fn(async () => ({ principal: { userId: "user-A" }, sessionToken: "a".repeat(43) })),
}));

const origin = "http://localhost:3000";
const sessionToken = "a".repeat(43);
const csrfKey = randomBytes(32);
const ctx = { config: { origin, secureCookies: false, csrfKey } as unknown as AuthConfig, db: {} as Database, clock: { now: () => new Date() } } as AuthContext;
const model = "claude-sonnet-5-6";
const text = "Yesterday I go to school and I see my friend.";
const json = (value: unknown) => fakeReply(JSON.stringify(value));
const limiter: Limiter = { consume: async () => true, reserveDaily: async () => true, acquireLease: async () => async () => undefined };
const segments = ["api", "v1", "writing", "feedback"];

function submit(script: readonly FakeStep[], headers: Record<string, string> = {}) {
  const cap = 1_000_000;
  const service = createWritingService({
    limiter, run: runWritingFeedback, userLeaseScope: id => id,
    prepareRun: signal => ({
      model, signal, limits: { maxConcurrency: 1, maxRetries: 0 },
      ai: {
        provider: createFakeProvider(script), ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: { record: () => undefined },
        retry: { sleep: async () => undefined, random: () => 0 }, readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }),
        now: Date.now, allowedModels: new Set([model]),
      },
    }),
  });
  const request = new Request(`${origin}/api/v1/writing/feedback`, {
    method: "POST", body: JSON.stringify({ text, level: "A2", locale: "vi", goal: "coach", consent: true }),
    headers: { origin, "content-type": "application/json", cookie: `tenglish-next-session=${sessionToken}`, "x-xsrf-token": csrfTokenFor(csrfKey, sessionToken), ...headers },
  });
  return dispatchNextBackend(request, segments, ctx, { writing: { service } });
}

const plan = json({ assessment: "assessable", tasks: [{ part: "errors", section: 1 }, { part: "level" }] });
const errors = json({ corrections: [{ quote: "go", corrected: "went", category: "grammar", explanation: "Sai thì quá khứ." }] });

it("returns the wrong word at its place in the submitted text", async () => {
  const response = await submit([plan, errors, json({ estimate: "A2", reason: "Câu đơn." })]);
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body).toMatchObject({ status: "ok", reviewedText: text, level: { estimate: "A2" } });
  expect(body.corrections).toHaveLength(1);
  expect(body.reviewedText.slice(body.corrections[0].start, body.corrections[0].end)).toBe("go");
});

it("keeps the correction and names the part whose worker failed", async () => {
  const response = await submit([plan, errors, fakeFailure("overloaded")]);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: "partial", missing: [{ part: "level" }], corrections: [{ quote: "go", corrected: "went" }] });
});

it("is private: a bad CSRF token and a missing session are refused", async () => {
  expect((await submit([], { "x-xsrf-token": "wrong" })).status).toBe(403);
  vi.mocked(authenticate).mockResolvedValueOnce(null as never);
  expect((await submit([])).status).toBe(401);
});
