import { afterAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { AccountUnavailableError, AdminAccessDeniedError, loginFailureFor, resolveLearner, signInWithIdentity, type EnrollmentSettings, type IdentitySettings } from "@/server/auth/identity";
import type { VerifiedIdentity } from "@/server/auth/oidc";
import { runTransaction, type Database } from "@/server/db";
import { systemClock } from "@/server/clock";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 12 });
const db: Database = { transaction: async work => runTransaction(await pool.connect(), work), query: ((text: string, values?: unknown[]) => pool.query(text, values)) as Database["query"] };
afterAll(async () => pool.end());

const ISSUER = "https://accounts.google.com";
const off: EnrollmentSettings = { enabled: false, email: "", subject: "" };
const settings = (enrollment: EnrollmentSettings = off): IdentitySettings => ({ canonicalIssuer: ISSUER, enrollment });
const identity = (over: Partial<VerifiedIdentity> = {}): VerifiedIdentity => ({
  provider: "google", issuer: ISSUER, subject: `sub-${randomUUID()}`, email: "learner@gmail.com", emailVerified: true, displayName: "Learner",
  avatarUrl: null, authTime: null, hostedDomain: null, intent: "login", expectedUserId: null, returnPath: "/home", ...over });
const failure = async (promise: Promise<unknown>) => { const error = await promise.then(() => null, e => e); expect(error).not.toBeNull(); return error; };
const count = async (table: string) => (await pool.query(`SELECT count(*)::int c FROM ${table}`)).rows[0].c as number;

beforeEach(async () => { await pool.query("DELETE FROM admin_accounts"); await pool.query("DELETE FROM users"); });

it("creates a USER account once and reuses it, refreshing profile data", async () => {
  const id = identity({ subject: "same" });
  const first = await signInWithIdentity(db, id, settings(), systemClock);
  expect(first.principal.roles).toEqual(["USER"]);
  const second = await signInWithIdentity(db, { ...id, displayName: "Renamed", email: "new@gmail.com" }, settings(), systemClock);
  expect(second.principal.userId).toBe(first.principal.userId);
  expect(await count("users")).toBe(1);
  expect((await pool.query("SELECT display_name,contact_email,preferred_language,status FROM users")).rows[0]).toEqual({ display_name: "Renamed", contact_email: "new@gmail.com", preferred_language: "vi", status: "active" });
});

it("never merges accounts by email or across issuers", async () => {
  const a = await resolveLearner(db, identity({ email: "shared@gmail.com" }), settings(), systemClock);
  const b = await resolveLearner(db, identity({ email: "shared@gmail.com" }), settings(), systemClock);
  expect(a.userId).not.toBe(b.userId);
  const other = { canonicalIssuer: "https://other.example.test", enrollment: off };
  const c = await resolveLearner(db, identity({ subject: "same", issuer: other.canonicalIssuer }), other, systemClock);
  const d = await resolveLearner(db, identity({ subject: "same" }), settings(), systemClock);
  expect(c.userId).not.toBe(d.userId);
  expect(await count("users")).toBe(4);
});

it("rejects a non-canonical issuer or provider without creating rows", async () => {
  for (const bad of [identity({ issuer: "https://evil.example.test" }), identity({ subject: "  " })]) {
    expect(await failure(signInWithIdentity(db, bad, settings(), systemClock))).toBeInstanceOf(AccountUnavailableError);
  }
  expect(await count("users")).toBe(0);
});

it("blocks deleting and disabled accounts and does not recreate them", async () => {
  for (const status of ["deleting", "disabled"]) {
    const id = identity();
    const { principal } = await signInWithIdentity(db, id, settings(), systemClock);
    await pool.query("UPDATE users SET status=$2 WHERE id=$1", [principal.userId, status]);
    const error = await failure(signInWithIdentity(db, id, settings(), systemClock));
    expect(error).toBeInstanceOf(AccountUnavailableError);
    expect(loginFailureFor(error)).toBe("unavailable");
  }
  expect(await count("users")).toBe(2);
});

it("concurrent first sign-ins of one subject create exactly one account", async () => {
  const id = identity({ subject: "race" });
  const results = await Promise.all(Array.from({ length: 8 }, () => resolveLearner(db, id, settings(), systemClock)));
  expect(new Set(results.map(r => r.userId)).size).toBe(1);
  expect(await count("users")).toBe(1);
  expect(await count("user_identities")).toBe(1);
  expect(await count("user_roles")).toBe(1);
});

it("bootstraps the administrator by verified email once and isolates roles between users", async () => {
  const enrollment: EnrollmentSettings = { enabled: true, email: "Owner@Gmail.com", subject: "" };
  const owner = await signInWithIdentity(db, identity({ email: "owner@gmail.com" }), settings(enrollment), systemClock);
  expect(owner.principal.roles).toEqual(["ADMIN", "USER"]);
  expect(await count("admin_accounts")).toBe(1);
  const other = await signInWithIdentity(db, identity({ email: "owner@gmail.com" }), settings(enrollment), systemClock);
  expect(other.principal.roles).toEqual(["USER"]);
  expect(other.principal.userId).not.toBe(owner.principal.userId);
});

it("does not enroll when disabled, unverified, wrong email, or wrong hosted domain", async () => {
  const on: EnrollmentSettings = { enabled: true, email: "owner@corp.example", subject: "" };
  const cases: Array<[EnrollmentSettings, Partial<VerifiedIdentity>]> = [
    [{ ...on, enabled: false }, { email: "owner@corp.example", hostedDomain: "corp.example" }],
    [on, { email: "owner@corp.example", emailVerified: false, hostedDomain: "corp.example" }],
    [on, { email: "someone@corp.example", hostedDomain: "corp.example" }],
    [on, { email: "owner@corp.example", hostedDomain: null }],
    [{ enabled: true, email: "", subject: "" }, { email: "owner@gmail.com" }],
    [{ enabled: true, email: "", subject: "expected-sub" }, { subject: "other-sub" }],
  ];
  for (const [enrollment, over] of cases) {
    const result = await signInWithIdentity(db, identity(over), settings(enrollment), systemClock);
    expect(result.principal.roles).toEqual(["USER"]);
  }
  expect(await count("admin_accounts")).toBe(0);
  const viaDomain = await signInWithIdentity(db, identity({ email: "owner@corp.example", hostedDomain: "corp.example" }), settings(on), systemClock);
  expect(viaDomain.principal.roles).toEqual(["ADMIN", "USER"]);
});

it("enrolls by exact configured subject regardless of email", async () => {
  const enrollment: EnrollmentSettings = { enabled: true, email: "", subject: "expected-sub" };
  const result = await signInWithIdentity(db, identity({ subject: "expected-sub", email: null }), settings(enrollment), systemClock);
  expect(result.principal.roles).toEqual(["ADMIN", "USER"]);
});

it("lets only one concurrent enrollment win and denies the loser", async () => {
  const enrollment: EnrollmentSettings = { enabled: true, email: "owner@gmail.com", subject: "" };
  const settled = await Promise.allSettled(Array.from({ length: 4 }, () => signInWithIdentity(db, identity({ email: "owner@gmail.com" }), settings(enrollment), systemClock)));
  const winners = settled.filter(r => r.status === "fulfilled" && r.value.principal.roles.includes("ADMIN"));
  expect(winners).toHaveLength(1);
  for (const r of settled) if (r.status === "rejected") expect(r.reason).toBeInstanceOf(AdminAccessDeniedError);
  expect(await count("admin_accounts")).toBe(1);
  expect((await pool.query("SELECT count(*)::int c FROM user_roles WHERE role='ADMIN'")).rows[0].c).toBe(1);
});

it("denies sign-in for a disabled administrator account", async () => {
  const enrollment: EnrollmentSettings = { enabled: true, email: "owner@gmail.com", subject: "" };
  const id = identity({ email: "owner@gmail.com" });
  await signInWithIdentity(db, id, settings(enrollment), systemClock);
  await pool.query("UPDATE admin_accounts SET status='disabled'");
  const error = await failure(signInWithIdentity(db, id, settings(enrollment), systemClock));
  expect(error).toBeInstanceOf(AdminAccessDeniedError);
  expect(loginFailureFor(error)).toBe("unauthorized");
});

it("deletion reauthentication requires the same existing active user", async () => {
  const id = identity();
  const { principal } = await signInWithIdentity(db, id, settings(), systemClock);
  const other = await signInWithIdentity(db, identity(), settings(), systemClock);
  const reauth = (over: Partial<VerifiedIdentity>) => signInWithIdentity(db, { ...id, intent: "deletion_reauth", ...over }, settings(), systemClock);
  const ok = await reauth({ expectedUserId: principal.userId });
  expect(ok).toMatchObject({ principal: { userId: principal.userId }, returnPath: "/home/profile?deletion=confirm", intent: "deletion_reauth" });
  expect(await failure(reauth({ expectedUserId: other.principal.userId }))).toBeInstanceOf(AccountUnavailableError);
  expect(await failure(reauth({ expectedUserId: null }))).toBeInstanceOf(AccountUnavailableError);
  expect(await failure(reauth({ subject: "unknown", expectedUserId: principal.userId }))).toBeInstanceOf(AccountUnavailableError);
  await pool.query("UPDATE users SET status='deleting' WHERE id=$1", [principal.userId]);
  expect(await failure(reauth({ expectedUserId: principal.userId }))).toBeInstanceOf(AccountUnavailableError);
  expect(await count("users")).toBe(2);
});

it("maps unexpected failures to the persistence code", () => {
  expect(loginFailureFor(new Error("boom"))).toBe("persistence");
});
