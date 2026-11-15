import { defineConfig } from "@playwright/test";

// Next-mode (APP_BACKEND=next) browser suite. Needs the owned disposable PostgreSQL from harness/server-tests.mjs.
const origin = "http://127.0.0.1:3104";

export default defineConfig({
  testDir: "./tests/e2e-next",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"]],
  use: { baseURL: origin, browserName: "chromium", colorScheme: "light", reducedMotion: "reduce", serviceWorkers: "block", trace: "retain-on-failure", viewport: { width: 1280, height: 900 } },
  projects: [{ name: "desktop" }],
  webServer: { command: "node tests/e2e-next/server.mjs", url: `${origin}/login`, reuseExistingServer: false, timeout: 300_000, gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 } },
});
