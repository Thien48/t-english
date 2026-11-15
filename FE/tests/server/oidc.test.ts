import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomBytes, randomUUID } from "node:crypto";
import { beginAuthorization, completeAuthorization, OIDC_TRANSACTION_TTL_MS, OidcFlowError, resetOidcConfigurationCacheForTests, safeReturnPath, type OidcSettings } from "@/server/auth/oidc";
import { decrypt, encrypt } from "@/server/auth/crypto";
import { fixedClock, systemClock } from "@/server/clock";
import { startFakeOidc, type FakeOidc } from "./fake-oidc";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString() });

const CLIENT_ID = "fixture-client", CLIENT_SECRET = "fixture-secret";
let provider: FakeOidc;
let settings: OidcSettings;
beforeAll(async () => {
  provider = await startFakeOidc(CLIENT_ID, CLIENT_SECRET);
  settings = { issuer: provider.issuer, clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, redirectUri: "http://localhost:3000/login/oauth2/code/google",
    encryptionKey: randomBytes(32), allowInsecureHttp: true };
});
afterAll(async () => { await provider.close(); await pool.end(); });
beforeEach(async () => { resetOidcConfigurationCacheForTests(); await pool.query("DELETE FROM next_oidc_transactions"); });

const failure = async (promise: Promise<unknown>) => { const error = await promise.then(() => null, e => e); expect(error).toBeInstanceOf(OidcFlowError); return (error as OidcFlowError).code; };
const start = (extra: Partial<Parameters<typeof beginAuthorization>[3]> = {}) => beginAuthorization(pool, settings, systemClock, { intent: "login", ...extra });
const txCount = async () => (await pool.query("SELECT count(*)::int c FROM next_oidc_transactions")).rows[0].c as number;

it("completes PKCE login and returns only verified claims", async () => {
  const begin = await start({ returnPath: "/home/reading" });
  const query = begin.authorizationUrl.searchParams;
  expect(query.get("code_challenge_method")).toBe("S256");
  expect(query.get("scope")).toBe("openid profile email");
  expect(query.get("redirect_uri")).toBe(settings.redirectUri);
  expect(query.get("prompt")).toBeNull();
  for (const name of ["state", "nonce"]) expect(query.get(name)!.length).toBeGreaterThanOrEqual(22);
  const row = (await pool.query("SELECT * FROM next_oidc_transactions")).rows[0];
  expect(Buffer.from(row.pkce_verifier_ciphertext).includes(Buffer.from(query.get("code_challenge")!))).toBe(false);
  const identity = await completeAuthorization(pool, settings, systemClock, { params: provider.approve(begin.authorizationUrl, "subject-A"), browserToken: begin.browserToken });
  expect(identity).toMatchObject({ provider: "google", issuer: provider.issuer, subject: "subject-A", email: "learner@example.test", emailVerified: true,
    intent: "login", expectedUserId: null, returnPath: "/home/reading" });
  expect(await txCount()).toBe(0);
});

it("rejects replay, wrong browser binding, unknown state and expired transactions", async () => {
  const begin = await start();
  const params = provider.approve(begin.authorizationUrl);
  expect(await failure(completeAuthorization(pool, settings, systemClock, { params, browserToken: "someone-elses-cookie" }))).toBe("invalid_transaction");
  expect(await failure(completeAuthorization(pool, settings, systemClock, { params: new URLSearchParams({ code: params.get("code")!, state: "forged" }), browserToken: begin.browserToken }))).toBe("invalid_transaction");
  expect(await failure(completeAuthorization(pool, settings, systemClock, { params: new URLSearchParams({ code: "x" }), browserToken: begin.browserToken }))).toBe("invalid_transaction");
  await completeAuthorization(pool, settings, systemClock, { params, browserToken: begin.browserToken });
  expect(await failure(completeAuthorization(pool, settings, systemClock, { params, browserToken: begin.browserToken }))).toBe("invalid_transaction");

  const late = await start();
  const lateParams = provider.approve(late.authorizationUrl);
  const afterTtl = fixedClock(new Date(Date.now() + OIDC_TRANSACTION_TTL_MS + 1000).toISOString());
  expect(await failure(completeAuthorization(pool, settings, afterTtl, { params: lateParams, browserToken: late.browserToken }))).toBe("invalid_transaction");
});

it.each([
  ["bad nonce", { claims: { nonce: "attacker-nonce" } }],
  ["missing nonce", { omit: ["nonce"] }],
  ["wrong issuer", { claims: { iss: "https://evil.example.test" } }],
  ["wrong audience", { claims: { aud: "someone-else" } }],
  ["expired token", { claims: { exp: Math.floor(Date.now() / 1000) - 3600 } }],
  ["bad signature", { signWith: "rogue" as const }],
  ["missing subject", { omit: ["sub"] }],
])("rejects an ID token with %s and still consumes the transaction", async (_name, issuance) => {
  const begin = await start();
  const params = provider.approve(begin.authorizationUrl, "subject-A", issuance);
  expect(await failure(completeAuthorization(pool, settings, systemClock, { params, browserToken: begin.browserToken }))).toBe("token_rejected");
  expect(await txCount()).toBe(0);
});

it("treats an authorization code issued for a different PKCE challenge as rejected", async () => {
  const first = await start(), second = await start();
  const params = provider.approve(second.authorizationUrl);
  params.set("state", first.authorizationUrl.searchParams.get("state")!);
  expect(await failure(completeAuthorization(pool, settings, systemClock, { params, browserToken: first.browserToken }))).toBe("token_rejected");
});

it("reports provider errors without creating an identity and consumes the transaction", async () => {
  const begin = await start();
  const params = new URLSearchParams({ error: "access_denied", state: begin.authorizationUrl.searchParams.get("state")! });
  expect(await failure(completeAuthorization(pool, settings, systemClock, { params, browserToken: begin.browserToken }))).toBe("provider_error");
  expect(await txCount()).toBe(0);
});

it("requires fresh authentication for deletion reauth and binds the expected user", async () => {
  const userId = randomUUID();
  await pool.query("INSERT INTO users(id) VALUES ($1)", [userId]);
  const begin = await start({ intent: "deletion_reauth", expectedUserId: userId });
  expect(begin.authorizationUrl.searchParams.get("prompt")).toBe("login");
  expect(begin.authorizationUrl.searchParams.get("max_age")).toBe("300");
  const now = Math.floor(Date.now() / 1000);
  const ok = await completeAuthorization(pool, settings, systemClock, { params: provider.approve(begin.authorizationUrl, "s", { claims: { auth_time: now - 10 } }), browserToken: begin.browserToken });
  expect(ok).toMatchObject({ intent: "deletion_reauth", expectedUserId: userId, authTime: now - 10 });
  for (const issuance of [{ claims: { auth_time: now - 3600 } }, { omit: ["auth_time"] }]) {
    const again = await start({ intent: "deletion_reauth", expectedUserId: userId });
    expect(await failure(completeAuthorization(pool, settings, systemClock, { params: provider.approve(again.authorizationUrl, "s", issuance), browserToken: again.browserToken }))).toBe("token_rejected");
  }
  await expect(start({ intent: "deletion_reauth" })).rejects.toThrow();
  await expect(start({ expectedUserId: userId })).rejects.toThrow();
});

it("never stores or returns a non-relative return path", async () => {
  for (const bad of ["//evil.example", "https://evil.example", "/\\evil", "javascript:alert(1)", "", "/a\nb", "/" + "x".repeat(300), 42, null]) expect(safeReturnPath(bad)).toBe("/home");
  expect(safeReturnPath("/home/profile?tab=1")).toBe("/home/profile?tab=1");
  const begin = await start({ returnPath: "//evil.example" });
  const identity = await completeAuthorization(pool, settings, systemClock, { params: provider.approve(begin.authorizationUrl), browserToken: begin.browserToken });
  expect(identity.returnPath).toBe("/home");
});

it("authenticates ciphertext against its row id", () => {
  const key = randomBytes(32), sealed = encrypt(key, "verifier", "row-1");
  expect(decrypt(key, sealed, "row-1")).toBe("verifier");
  expect(() => decrypt(key, sealed, "row-2")).toThrow();
  sealed[sealed.length - 1] ^= 1;
  expect(() => decrypt(key, sealed, "row-1")).toThrow();
});
