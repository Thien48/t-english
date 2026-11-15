// ARCH-003: APP_BACKEND routing. Uses Playwright's APIRequestContext against the dedicated Next-mode server (3102),
// so it deliberately imports the base `test`: the shared fixtures only intercept browser traffic to the 3100 origin.
// Spring-mode behaviour (3100) is covered by every other spec; this file adds its precedence and fail-closed checks.
import { expect, test } from "@playwright/test";

test.beforeEach(() => { test.skip(test.info().project.name !== "desktop", "Server-side routing check; viewport is irrelevant."); });

const SPRING_MODE = "http://127.0.0.1:3100";
const NEXT_MODE = "http://127.0.0.1:3102";
const SPRING_RECORDER = "http://127.0.0.1:3103/__hits";

test.beforeAll(async ({ request }) => {
  await expect.poll(async () => (await request.get(`${NEXT_MODE}/login`, { failOnStatusCode: false }).catch(() => null))?.status(), { timeout: 60_000 }).toBe(200);
});

const get = (request: import("@playwright/test").APIRequestContext, url: string, init: { method?: string; headers?: Record<string, string> } = {}) =>
  request.fetch(url, { maxRedirects: 0, failOnStatusCode: false, ...init });

test("Next mode answers private API/auth routes itself and never falls back to Spring", async ({ request }) => {
  const calls: Array<[string, string]> = [["GET", "/api/v1/me"], ["GET", "/api/v1/auth/csrf"], ["GET", "/oauth2/authorization/google"], ["POST", "/logout"],
    ["GET", "/api/v1/me/progress"], ["POST", "/api/v1/me/saved-vocabulary"], ["PATCH", "/api/v1/me"], ["GET", "/api/v1/admin/accounts?page=0&size=20"]];
  for (const [method, path] of calls) {
    const response = await get(request, `${NEXT_MODE}${path}`, { method });
    // The test database is unreachable by design, so Next fails closed. A 401/403/404 here would be Spring's stub answering.
    expect(response.status(), `${method} ${path}`).toBe(503);
    expect(response.headers()["content-type"]).toContain("application/problem+json");
    expect(response.headers()["cache-control"]).toBe("no-store");
  }
  expect(await (await request.get(SPRING_RECORDER)).json()).toEqual([]);
});

test("the internal handler prefix is unreachable directly in either mode, including with a forged marker", async ({ request }) => {
  for (const origin of [SPRING_MODE, NEXT_MODE]) {
    for (const headers of [{}, { "x-next-backend-dispatch": "forged" }] as Array<Record<string, string>>) {
      const response = await get(request, `${origin}/next-backend/api/v1/me`, { headers });
      expect(response.status(), origin).toBe(404);
    }
  }
});

test("protected pages fail closed in Next mode and public pages still render without any backend", async ({ request }) => {
  expect((await get(request, `${NEXT_MODE}/guest`)).status()).toBe(200);
  expect((await get(request, `${NEXT_MODE}/login`)).status()).toBe(200);
  const home = await get(request, `${NEXT_MODE}/home`, { headers: { cookie: "e2e_admin=1; tenglish-next-session=" + "A".repeat(43) } });
  expect(home.status()).not.toBe(200);
  const body = await home.text();
  expect(body).not.toContain("E2E Admin");
  expect(await (await request.get(SPRING_RECORDER)).json()).toEqual([]);
});

test("Spring mode keeps its existing behaviour", async ({ request }) => {
  const me = await get(request, `${SPRING_MODE}/api/v1/me`);
  expect(me.status()).toBe(401);
  expect(await me.json()).toMatchObject({ title: "Unauthorized" });
});
