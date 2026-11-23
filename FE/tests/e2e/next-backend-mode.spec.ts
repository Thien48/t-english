// ARCH-003: APP_BACKEND routing. Uses Playwright's APIRequestContext against the dedicated Next-mode server (3102),
// so it deliberately imports the base `test`: the shared fixtures only intercept browser traffic to the 3100 origin.
// Spring is retired (ARCH-007). 3100 is the UI instance with the loopback profile fixture; this file proves API routes
// on both instances are served in-process and fail closed, and that the fixture never authenticates an API call.
import { expect, test } from "@playwright/test";

test.beforeEach(() => { test.skip(test.info().project.name !== "desktop", "Server-side routing check; viewport is irrelevant."); });

const UI_MODE = "http://127.0.0.1:3100";
const NEXT_MODE = "http://127.0.0.1:3102";

test.beforeAll(async ({ request }) => {
  await expect.poll(async () => (await request.get(`${NEXT_MODE}/login`, { failOnStatusCode: false }).catch(() => null))?.status(), { timeout: 60_000 }).toBe(200);
});

const get = (request: import("@playwright/test").APIRequestContext, url: string, init: { method?: string; headers?: Record<string, string> } = {}) =>
  request.fetch(url, { maxRedirects: 0, failOnStatusCode: false, ...init });

test("Next answers private API/auth routes itself and fails closed without a database", async ({ request }) => {
  const calls: Array<[string, string]> = [["GET", "/api/v1/me"], ["GET", "/api/v1/auth/csrf"], ["GET", "/oauth2/authorization/google"], ["POST", "/logout"],
    ["GET", "/api/v1/me/progress"], ["POST", "/api/v1/me/saved-vocabulary"], ["PATCH", "/api/v1/me"], ["GET", "/api/v1/admin/accounts?page=0&size=20"]];
  for (const [method, path] of calls) {
    const response = await get(request, `${NEXT_MODE}${path}`, { method });
    // The test database is unreachable by design, so Next fails closed instead of answering 401/403/404.
    expect(response.status(), `${method} ${path}`).toBe(503);
    expect(response.headers()["content-type"]).toContain("application/problem+json");
    expect(response.headers()["cache-control"]).toBe("no-store");
  }
});

test("the internal handler prefix is unreachable directly in either mode, including with a forged marker", async ({ request }) => {
  for (const origin of [UI_MODE, NEXT_MODE]) {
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
});

test("the UI instance never answers an API call from its profile fixture", async ({ request }) => {
  // The fixture would say "E2E Admin" for this cookie; the API path ignores it and fails closed (no server secret).
  const me = await get(request, `${UI_MODE}/api/v1/me`, { headers: { cookie: "e2e_admin=1" } });
  expect(me.status()).toBe(503);
  expect(me.headers()["content-type"]).toContain("application/problem+json");
  expect(await me.text()).not.toContain("E2E Admin");
});
