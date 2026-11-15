// Browser-test server for APP_BACKEND=next against the harness-owned disposable PostgreSQL (never any other database).
// Started by playwright.next.config.ts; refuses to run without the harness's owned-run variables.
import { spawn } from "node:child_process";
import { cpSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../../", import.meta.url));
const distDir = ".next-e2e-next";
const run = process.env.ARCH_TEST_RUN ?? "";
if (!/^[0-9a-f]{16}$/.test(run)) throw new Error("Owned disposable runner required");
const database = new URL(process.env.ARCH_TEST_DATABASE_URL ?? "postgresql://invalid");
if (database.hostname !== "127.0.0.1" || database.pathname !== `/test_${run}` || database.username !== "fixture") throw new Error("Invalid isolated database");

const environment = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => /^(path|systemroot|windir|systemdrive|temp|tmp|home|userprofile|localappdata|appdata|ci)$/i.test(name)),
);
Object.assign(environment, {
  NEXT_PUBLIC_API_URL: "http://127.0.0.1:3104",
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_DIST_DIR: distDir,
  HOSTNAME: "127.0.0.1",
  PORT: "3104",
  // Spring is deliberately unreachable: any fallback to it would fail the test instead of being answered.
  BACKEND_URL: "http://127.0.0.1:1",
});

let child;
const run_ = (script, env, args = []) => new Promise((resolveExit, reject) => {
  child = spawn(process.execPath, [script, ...args], { cwd: root, env, stdio: "inherit", windowsHide: true });
  child.once("error", reject);
  child.once("exit", (code, signal) => code === 0 ? resolveExit() : reject(new Error(`Server process exited with ${code ?? signal}`)));
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => { child?.kill(signal); process.exit(0); });

try {
  await run_(resolve(root, "node_modules/next/dist/bin/next"), { ...environment, NODE_ENV: "production" }, ["build"]);
  cpSync(resolve(root, "public"), resolve(root, `${distDir}/standalone/public`), { recursive: true });
  cpSync(resolve(root, `${distDir}/static`), resolve(root, `${distDir}/standalone/${distDir}/static`), { recursive: true });
  // A production build on a loopback HTTP origin needs the explicit AUTH_ALLOW_LOOPBACK_HTTP test switch.
  await run_(resolve(root, `${distDir}/standalone/server.js`), {
    ...environment, NODE_ENV: "production", AUTH_ALLOW_LOOPBACK_HTTP: "true", APP_BACKEND: "next", AUTH_SECRET_KEY: Buffer.alloc(32, 7).toString("base64"),
    DATABASE_URL: process.env.ARCH_TEST_DATABASE_URL, APP_PUBLIC_ORIGIN: "http://127.0.0.1:3104", GOOGLE_OAUTH_CONFIGURED: "false",
  });
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
