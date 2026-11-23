import { spawn } from "node:child_process";
import { cpSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../../", import.meta.url));
const distDir = ".next-e2e";
// Avoid passing provider/DB credentials from the calling shell to test processes.
const environment = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => /^(path|systemroot|windir|systemdrive|temp|tmp|home|userprofile|localappdata|appdata|ci)$/i.test(name)),
);
Object.assign(environment, {
  NODE_ENV: "production",
  // The UI specs replace the backend with the synthetic fixture server on 3101, so this instance opts into the Spring
  // fallback explicitly (ARCH-007 made Next the default). Next-mode routing is covered by the 3102 instance below.
  APP_BACKEND: "spring",
  NEXT_PUBLIC_API_URL: "http://127.0.0.1:3100",
  NEXT_TELEMETRY_DISABLED: "1",
  // Separate build directory: `npm run dev` keeps using .next on port 3000 while these tests run.
  NEXT_DIST_DIR: distDir,
  HOSTNAME: "127.0.0.1",
  PORT: "3100",
  BACKEND_URL: "http://127.0.0.1:3101",
});

let child;
const profileServer = createServer((request, response) => {
  if (request.method === "GET" && request.url === "/api/v1/me") {
    if (/(?:^|;\s*)e2e_backend_down=true(?:;|$)/.test(request.headers.cookie ?? "")) {
      request.socket.destroy();
      return;
    }
    if (request.headers.host !== "127.0.0.1:3101"
      || Object.keys(request.headers).some(name => /^(?:x-user-id|x-user-role|authorization)$/i.test(name))) {
      response.writeHead(400, { "Cache-Control": "no-store" });
      response.end(JSON.stringify({ title: "Unexpected credential forwarding" }));
      return;
    }
    const account = /(?:^|;\s*)e2e_admin=([123])(?:;|$)/.exec(request.headers.cookie ?? "")?.[1];
    const authenticated = Boolean(account);
    response.writeHead(authenticated ? 200 : 401, {
      "Content-Type": authenticated ? "application/json" : "application/problem+json",
      "Cache-Control": "no-store",
    });
    response.end(authenticated
      ? JSON.stringify(account === "1"
        ? { id: "00000000-0000-0000-0000-000000000001", email: "admin@example.test", displayName: "E2E Admin", role: "ADMIN", roles: ["USER", "ADMIN"], avatarUrl: null, preferredLanguage: "vi", timezone: null }
        : { id: `00000000-0000-0000-0000-00000000000${account}`, email: "learner@example.test", displayName: "E2E Learner", role: "USER", roles: ["USER"], avatarUrl: null, preferredLanguage: "vi", timezone: null })
      : JSON.stringify({ title: "Unauthorized", status: 401 }));
    return;
  }
  if (request.method === "GET" && request.url === "/api/v1/admin/accounts?page=0&size=20") {
    const account = /(?:^|;\s*)e2e_admin=([123])(?:;|$)/.exec(request.headers.cookie ?? "")?.[1];
    if (account !== "1") {
      response.writeHead(account ? 403 : 401, { "Content-Type": "application/problem+json", "Cache-Control": "no-store" });
      response.end(JSON.stringify({ title: account ? "Forbidden" : "Unauthorized" })); return;
    }
    response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    response.end(JSON.stringify({ page: 0, size: 20, total: 2, hasMore: false, items: [
      { id: "00000000-0000-0000-0000-000000000001", email: "admin@example.test", displayName: "E2E Admin", status: "active", roles: ["USER", "ADMIN"], createdAt: "2026-10-01T00:00:00Z" },
      { id: "00000000-0000-0000-0000-000000000002", email: "learner@example.test", displayName: "E2E Learner", status: "active", roles: ["USER"], createdAt: "2026-10-02T00:00:00Z" },
    ] })); return;
  }
  response.writeHead(404, { "Content-Type": "application/problem+json" });
  response.end(JSON.stringify({ title: "Not Found", status: 404 }));
});

// ARCH-003 Next-mode instance (APP_BACKEND=next on 3102) with a "Spring" recorder on 3103. Any request that reaches
// 3103 means a Next-mode route fell back to Spring; the spec reads /__hits to prove none did. The database URL is
// unreachable on purpose: this suite starts no database, so DB-backed routes must fail closed (503) in Next mode.
const recorded = [];
const springRecorder = createServer((request, response) => {
  if (request.url === "/__hits") {
    response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    response.end(JSON.stringify(recorded));
    return;
  }
  recorded.push(`${request.method} ${request.url}`);
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(JSON.stringify({ spring: true }));
});
let nextModeChild;

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => {
  child?.kill(signal);
  nextModeChild?.kill(signal);
  springRecorder.close();
  profileServer.close(() => process.exit(0));
});

async function run(script, args = []) {
  return new Promise((resolveExit, reject) => {
    child = spawn(process.execPath, [script, ...args], { cwd: root, env: environment, stdio: "inherit", windowsHide: true });
    child.once("error", reject);
    child.once("exit", (code, signal) => code === 0 ? resolveExit() : reject(new Error(`Test server process exited with ${code ?? signal}`)));
  });
}

try {
  await new Promise((resolveListen, reject) => {
    profileServer.once("error", reject);
    profileServer.listen(3101, "127.0.0.1", resolveListen);
  });
  // Build with the fixture origin so an existing .env.local or stale build cannot target a real API.
  await run(resolve(root, "node_modules/next/dist/bin/next"), ["build"]);
  cpSync(resolve(root, "public"), resolve(root, `${distDir}/standalone/public`), { recursive: true });
  cpSync(resolve(root, `${distDir}/static`), resolve(root, `${distDir}/standalone/${distDir}/static`), { recursive: true });
  await new Promise((resolveListen, reject) => {
    springRecorder.once("error", reject);
    springRecorder.listen(3103, "127.0.0.1", resolveListen);
  });
  nextModeChild = spawn(process.execPath, [resolve(root, `${distDir}/standalone/server.js`)], {
    cwd: root, stdio: "inherit", windowsHide: true,
    env: {
      ...environment, PORT: "3102", BACKEND_URL: "http://127.0.0.1:3103", APP_BACKEND: "next",
      AUTH_SECRET_KEY: Buffer.alloc(32, 1).toString("base64"), DATABASE_URL: "postgresql://fixture:fixture@127.0.0.1:1/none",
      APP_PUBLIC_ORIGIN: "https://app.example.test", GOOGLE_OAUTH_CONFIGURED: "false",
    },
  });
  await run(resolve(root, `${distDir}/standalone/server.js`));
} catch (error) {
  console.error(error);
  nextModeChild?.kill();
  springRecorder.close();
  profileServer.close();
  process.exitCode = 1;
}
