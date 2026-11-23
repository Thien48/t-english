import { expect, it } from "vitest";
import { e2eFixtureOrigin } from "@/server/e2e-fixture";

// ARCH-007: the browser-test profile fixture that replaced the Spring BACKEND_URL path must be impossible to aim
// anywhere but a loopback test server, and inert unless explicitly enabled.
it("is off unless TENGLISH_E2E_FIXTURES is exactly 1", () => {
  expect(e2eFixtureOrigin({})).toBeNull();
  expect(e2eFixtureOrigin({ TENGLISH_E2E_FIXTURE_ORIGIN: "http://127.0.0.1:3101" })).toBeNull();
  for (const flag of ["true", "yes", "0", " 1"]) expect(e2eFixtureOrigin({ TENGLISH_E2E_FIXTURES: flag, TENGLISH_E2E_FIXTURE_ORIGIN: "http://127.0.0.1:3101" })).toBeNull();
});

it("accepts only a plain loopback http origin with a port", () => {
  expect(e2eFixtureOrigin({ TENGLISH_E2E_FIXTURES: "1", TENGLISH_E2E_FIXTURE_ORIGIN: "http://127.0.0.1:3101" })).toBe("http://127.0.0.1:3101");
  expect(e2eFixtureOrigin({ TENGLISH_E2E_FIXTURES: "1", TENGLISH_E2E_FIXTURE_ORIGIN: "http://127.0.0.1:3101/" })).toBe("http://127.0.0.1:3101");
  for (const origin of [undefined, "", "not a url", "https://127.0.0.1:3101", "http://localhost:3101", "http://127.0.0.1", "http://10.0.0.5:3101",
    "http://api.example.test:3101", "http://user:pw@127.0.0.1:3101", "http://127.0.0.1:3101/api", "http://127.0.0.1:3101/?x=1", "http://127.0.0.1.evil.test:3101"]) {
    expect(() => e2eFixtureOrigin({ TENGLISH_E2E_FIXTURES: "1", TENGLISH_E2E_FIXTURE_ORIGIN: origin }), String(origin)).toThrow("loopback http origin");
  }
});
