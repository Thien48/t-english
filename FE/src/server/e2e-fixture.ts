// Browser-test hook (tests/e2e/server.mjs). The UI suite runs without a database, so server-rendered pages read the
// signed-in profile and the admin list from its synthetic fixture server instead of PostgreSQL. It replaces the old
// BACKEND_URL path that pointed at Spring. Honoured only when TENGLISH_E2E_FIXTURES=1 and the origin is plain http on
// 127.0.0.1 with an explicit port; anything else that tries to enable it throws. Never set these in a deployment.
// API routes never use it: they always authenticate the real session.
export function e2eFixtureOrigin(env: Readonly<Record<string, string | undefined>> = process.env): string | null {
  if (env.TENGLISH_E2E_FIXTURES !== "1") return null;
  let url: URL;
  try { url = new URL(env.TENGLISH_E2E_FIXTURE_ORIGIN ?? ""); } catch { throw new Error("TENGLISH_E2E_FIXTURE_ORIGIN must be a loopback http origin."); }
  if (url.protocol !== "http:" || url.hostname !== "127.0.0.1" || !url.port || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("TENGLISH_E2E_FIXTURE_ORIGIN must be a loopback http origin.");
  }
  return url.origin;
}
