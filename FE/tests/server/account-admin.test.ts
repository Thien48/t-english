import { afterAll, beforeEach, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { account, at, call, pool, resetOwners, type Account } from "./owner-harness";

afterAll(async () => pool.end());
beforeEach(resetOwners);

const patch = (who: Account | null, body: unknown, extra: Parameters<typeof call>[2] = {}) => call("/api/v1/me", who, { method: "PATCH", body, ...extra });
const profileOf = async (who: Account) => (await call("/api/v1/me", who)).json();
const grant = (actor: Account | null, target: string, extra: Parameters<typeof call>[2] = {}) => call(`/api/v1/admin/accounts/${target}/roles/ADMIN`, actor, { method: "PUT", ...extra });
const revoke = (actor: Account | null, target: string) => call(`/api/v1/admin/accounts/${target}/roles/ADMIN`, actor, { method: "DELETE" });
const sessions = async (id: string) => Number((await pool.query("SELECT count(*) FROM next_sessions WHERE user_id=$1", [id])).rows[0].count);
const rolesOf = async (id: string) => (await pool.query("SELECT role FROM user_roles WHERE user_id=$1 ORDER BY role", [id])).rows.map(row => row.role);

// ---- PATCH /api/v1/me ----------------------------------------------------------------------------------------------

it("updates language and timezone for the session owner only, with no-store and a clear-able timezone", async () => {
  at("2026-03-10T09:00:00Z");
  const a = await account(["USER"], { timezone: "Europe/Paris" }), b = await account(["USER"], { timezone: "Asia/Tokyo" });
  await pool.query("UPDATE users SET created_at='2026-01-01T00:00:00Z', updated_at='2026-01-01T00:00:00Z'");
  const updated = await patch(a, { preferredLanguage: "es", timezone: "Asia/Ho_Chi_Minh" });
  expect(updated.status).toBe(200);
  expect(updated.headers.get("cache-control")).toBe("no-store");
  expect(await updated.json()).toMatchObject({ id: a.id, preferredLanguage: "es", timezone: "Asia/Ho_Chi_Minh", roles: ["USER"], role: "USER" });
  expect(await profileOf(a)).toMatchObject({ preferredLanguage: "es", timezone: "Asia/Ho_Chi_Minh" });
  expect(await profileOf(b)).toMatchObject({ preferredLanguage: "vi", timezone: "Asia/Tokyo" }); // User B untouched
  expect(await (await patch(a, { timezone: null })).json()).toMatchObject({ preferredLanguage: "es", timezone: null });
  expect(await (await patch(a, { preferredLanguage: "en" })).json()).toMatchObject({ preferredLanguage: "en", timezone: null });
  const row = (await pool.query("SELECT updated_at FROM users WHERE id=$1", [a.id])).rows[0];
  expect(row.updated_at.toISOString()).toBe("2026-03-10T09:00:00.000Z");
});

it("rejects invalid, empty, unknown and forged-owner profile bodies exactly like Spring", async () => {
  const a = await account(), b = await account();
  const cases: [unknown, string][] = [
    [{}, "At least one editable profile preference is required."],
    [[], "At least one editable profile preference is required."],
    ["x", "At least one editable profile preference is required."],
    [{ id: b.id, preferredLanguage: "en" }, "Only preferredLanguage and timezone can be updated."],
    [{ userId: b.id }, "Only preferredLanguage and timezone can be updated."],
    [{ role: "ADMIN" }, "Only preferredLanguage and timezone can be updated."],
    [{ preferredLanguage: "fr" }, "Preferred language must be en, vi, or es."],
    [{ preferredLanguage: 1 }, "Preferred language must be en, vi, or es."],
    [{ preferredLanguage: null }, "Preferred language must be en, vi, or es."],
    [{ timezone: 5 }, "Timezone must be a valid IANA timezone."],
    [{ timezone: "" }, "Timezone must be a valid IANA timezone."],
    [{ timezone: "   " }, "Timezone must be a valid IANA timezone."],
    [{ timezone: "Mars/Olympus" }, "Timezone must be a valid IANA timezone."],
    [{ timezone: "+05:00" }, "Timezone must be a valid IANA timezone."],
    [{ timezone: "asia/ho_chi_minh" }, "Timezone must be a valid IANA timezone."],
    [{ timezone: `Europe/${"x".repeat(100)}` }, "Timezone must be a valid IANA timezone."],
  ];
  for (const [body, detail] of cases) {
    const response = await patch(a, body);
    expect([response.status, (await response.json()).detail], JSON.stringify(body)).toEqual([400, detail]);
    expect(response.headers.get("content-type")).toContain("application/problem+json");
  }
  const bad = await patch(a, undefined, { raw: "{nope", headers: { "content-type": "application/json" } });
  expect(bad.status).toBe(400);
  expect((await patch(a, undefined, { raw: "{}", headers: { "content-type": "text/plain" } })).status).toBe(415);
  expect(await profileOf(a)).toMatchObject({ preferredLanguage: "vi", timezone: null });
  expect(await profileOf(b)).toMatchObject({ preferredLanguage: "vi", timezone: null });
});

it("accepts UTC and Etc zones, and requires CSRF then authentication, and an active account", async () => {
  const a = await account();
  for (const zone of ["UTC", "America/Argentina/Buenos_Aires", "Etc/GMT+5"]) expect((await patch(a, { timezone: zone })).status, zone).toBe(200);
  expect((await patch(a, { timezone: "UTC" }, { csrf: false })).status).toBe(403);
  expect((await patch(null, { timezone: "UTC" })).status).toBe(403); // CSRF is checked before authentication, as in Spring
  expect((await call("/api/v1/me", null)).status).toBe(401);
  expect((await patch(a, { timezone: "UTC" }, { csrf: false, headers: { "x-xsrf-token": "wrong" } })).status).toBe(403);
  await pool.query("UPDATE users SET status='deleting', deletion_requested_at=now() WHERE id=$1", [a.id]);
  expect((await patch(a, { timezone: "UTC" })).status).toBe(401);
  expect((await call("/api/v1/me", a)).status).toBe(401);
});

it("serializes a profile write against account deletion without resurrecting the row", async () => {
  const a = await account();
  const holder = await pool.connect();
  try {
    await holder.query("BEGIN");
    await holder.query("SELECT 1 FROM users WHERE id=$1 FOR UPDATE", [a.id]);
    const pending = patch(a, { preferredLanguage: "en" });
    await new Promise(resolve => setTimeout(resolve, 150));
    await holder.query("UPDATE users SET status='deleting', deletion_requested_at=now() WHERE id=$1", [a.id]);
    await holder.query("COMMIT");
    expect((await pending).status).toBe(401);
  } finally { holder.release(); }
  expect((await pool.query("SELECT preferred_language FROM users WHERE id=$1", [a.id])).rows[0].preferred_language).toBe("vi");
});

// ---- Admin accounts --------------------------------------------------------------------------------------------------

it("requires ADMIN from the database on every request: anonymous 401, learner 403, forged headers ignored", async () => {
  const user = await account(["USER"]), admin = await account(["USER", "ADMIN"]);
  expect((await call("/api/v1/admin/accounts", null)).status).toBe(401);
  const denied = await call("/api/v1/admin/accounts", user, { headers: { "x-user-role": "ADMIN", "x-role": "ADMIN" } });
  expect(denied.status).toBe(403);
  expect(denied.headers.get("content-type")).toContain("application/problem+json");
  expect((await grant(user, user.id)).status).toBe(403);
  expect((await revoke(user, admin.id)).status).toBe(403);
  expect(await rolesOf(user.id)).toEqual(["USER"]);
  expect((await grant(null, user.id)).status).toBe(403); // no session means no CSRF token: refused before authentication
  expect((await call("/api/v1/admin/accounts", null)).status).toBe(401);
  expect((await grant(admin, user.id, { csrf: false })).status).toBe(403);
  expect((await call("/api/v1/admin/accounts", admin)).status).toBe(200);
  // Revoking the role takes effect on the very next request (no cached authority).
  await pool.query("INSERT INTO user_roles(user_id,role,granted_at) VALUES ($1,'ADMIN',now())", [user.id]);
  expect((await call("/api/v1/admin/accounts", user)).status).toBe(200);
  await pool.query("DELETE FROM user_roles WHERE user_id=$1 AND role='ADMIN'", [user.id]);
  expect((await call("/api/v1/admin/accounts", user)).status).toBe(403);
});

it("lists bounded, filtered, newest-first summaries without secrets", async () => {
  const admin = await account(["USER", "ADMIN"]);
  const people: Account[] = [];
  for (let index = 0; index < 4; index++) {
    const person = await account();
    await pool.query("UPDATE users SET contact_email=$2, display_name=$3, created_at=$4, updated_at=$4, avatar_url='https://secret.example/a.png' WHERE id=$1",
      [person.id, `person${index}@Example.com`, `Learner ${index}`, new Date(Date.UTC(2026, 0, index + 1))]);
    people.push(person);
  }
  await pool.query("UPDATE users SET status='disabled' WHERE id=$1", [people[0].id]);
  await pool.query("UPDATE users SET created_at=$2, updated_at=$2, contact_email='root@example.com', display_name='Root Admin' WHERE id=$1", [admin.id, new Date(Date.UTC(2025, 0, 1))]);
  const all = await (await call("/api/v1/admin/accounts?size=3", admin)).json();
  expect(all).toMatchObject({ page: 0, size: 3, total: 5, hasMore: true });
  expect(all.items.map((item: { displayName: string }) => item.displayName)).toEqual(["Learner 3", "Learner 2", "Learner 1"]);
  expect(Object.keys(all.items[0]).sort()).toEqual(["createdAt", "displayName", "email", "id", "roles", "status"]);
  expect(all.items[0]).toMatchObject({ email: "person3@Example.com", status: "active", roles: ["USER"], createdAt: "2026-01-04T00:00:00Z" });
  expect(JSON.stringify(all)).not.toContain("secret.example");
  const second = await (await call("/api/v1/admin/accounts?size=3&page=1", admin)).json();
  expect(second).toMatchObject({ page: 1, hasMore: false });
  expect(second.items.map((item: { displayName: string }) => item.displayName)).toEqual(["Learner 0", "Root Admin"]);
  const byRole = await (await call("/api/v1/admin/accounts?role=admin", admin)).json();
  expect(byRole.items.map((item: { id: string }) => item.id)).toEqual([admin.id]);
  expect(byRole.items[0].roles).toEqual(["ADMIN", "USER"]);
  expect((await (await call("/api/v1/admin/accounts?status=Disabled", admin)).json()).items.map((item: { id: string }) => item.id)).toEqual([people[0].id]);
  expect((await (await call("/api/v1/admin/accounts?query=%20EXAMPLE.com%20", admin)).json()).total).toBe(5);
  expect((await (await call("/api/v1/admin/accounts?query=learner%202", admin)).json()).total).toBe(1);
  expect((await (await call("/api/v1/admin/accounts?query=%25", admin)).json()).total).toBe(0); // no LIKE wildcard semantics
  const response = await call("/api/v1/admin/accounts", admin);
  expect(response.headers.get("cache-control")).toBe("no-store");
  for (const bad of ["page=-1", "size=0", "size=51", "role=OWNER", "status=gone", `query=${"x".repeat(101)}`, "page=abc", "size=1.5"]) {
    const rejected = await call(`/api/v1/admin/accounts?${bad}`, admin);
    expect(rejected.status, bad).toBe(400);
  }
  expect((await (await call("/api/v1/admin/accounts?size=51", admin)).json())).toMatchObject({ title: "Account role update failed", detail: "Page must be non-negative and size must be between 1 and 50." });
  expect((await call("/api/v1/admin/accounts?query=%27%3B%20DROP%20TABLE%20users%3B--", admin)).status).toBe(200);
  expect(Number((await pool.query("SELECT count(*) FROM users")).rows[0].count)).toBe(5);
});

it("grants idempotently, records the grantor, and revokes every target session only when the role changes", async () => {
  const admin = await account(["USER", "ADMIN"]), target = await account();
  await pool.query("INSERT INTO next_sessions(id,user_id,token_digest,authenticated_at,last_seen_at,idle_expires_at,absolute_expires_at,created_at) VALUES ($1,$2,$3,now(),now(),now()+interval '1 day',now()+interval '1 day',now())", [randomUUID(), target.id, "f".repeat(64)]);
  expect(await sessions(target.id)).toBe(2);
  const first = await grant(admin, target.id);
  expect([first.status, first.headers.get("cache-control")]).toEqual([204, "no-store"]);
  expect(await rolesOf(target.id)).toEqual(["ADMIN", "USER"]);
  expect((await pool.query("SELECT granted_by_user_id FROM user_roles WHERE user_id=$1 AND role='ADMIN'", [target.id])).rows[0].granted_by_user_id).toBe(admin.id);
  expect(await sessions(target.id)).toBe(0);
  expect((await call("/api/v1/me", target)).status).toBe(401); // must sign in again to pick up the new authority
  expect(await sessions(admin.id)).toBe(1);
  const again = await account(); // idempotent grant must not revoke sessions a second time
  await grant(admin, again.id);
  await pool.query("INSERT INTO next_sessions(id,user_id,token_digest,authenticated_at,last_seen_at,idle_expires_at,absolute_expires_at,created_at) VALUES ($1,$2,$3,now(),now(),now()+interval '1 day',now()+interval '1 day',now())", [randomUUID(), again.id, "e".repeat(64)]);
  expect((await grant(admin, again.id)).status).toBe(204);
  expect(await sessions(again.id)).toBe(1);
  expect(await rolesOf(again.id)).toEqual(["ADMIN", "USER"]);
});

it("revokes ADMIN idempotently, keeps USER, and never removes the last active administrator", async () => {
  const first = await account(["USER", "ADMIN"]), second = await account(["USER", "ADMIN"]), learner = await account();
  expect((await revoke(first, learner.id)).status).toBe(204); // idempotent no-op on a learner
  expect(await rolesOf(learner.id)).toEqual(["USER"]);
  expect(await sessions(learner.id)).toBe(1);
  expect((await revoke(first, second.id)).status).toBe(204);
  expect(await rolesOf(second.id)).toEqual(["USER"]);
  expect(await sessions(second.id)).toBe(0);
  const last = await revoke(first, first.id);
  expect(last.status).toBe(409);
  expect(await last.json()).toMatchObject({ title: "Account role update failed", detail: "At least one active administrator must remain." });
  expect(await rolesOf(first.id)).toEqual(["ADMIN", "USER"]);
  // A disabled administrator does not count toward "active", so the remaining active one is protected.
  const disabled = await account(["USER", "ADMIN"]);
  await pool.query("UPDATE users SET status='disabled' WHERE id=$1", [disabled.id]);
  expect((await revoke(first, first.id)).status).toBe(409);
  expect((await revoke(first, disabled.id)).status).toBe(204); // a non-active administrator can always be demoted
});

it("rejects unknown, malformed and inactive targets and other roles", async () => {
  const admin = await account(["USER", "ADMIN"]), deleting = await account();
  await pool.query("UPDATE users SET status='deleting', deletion_requested_at=now() WHERE id=$1", [deleting.id]);
  const unknown = await grant(admin, randomUUID());
  expect([unknown.status, (await unknown.json()).detail]).toEqual([404, "Account not found."]);
  expect((await revoke(admin, randomUUID())).status).toBe(404);
  const inactive = await grant(admin, deleting.id);
  expect([inactive.status, (await inactive.json()).detail]).toEqual([409, "Target account is not active."]);
  expect(await rolesOf(deleting.id)).toEqual(["USER"]);
  expect((await grant(admin, "not-a-uuid")).status).toBe(400);
  expect((await call(`/api/v1/admin/accounts/${deleting.id}/roles/USER`, admin, { method: "DELETE" })).status).toBe(404);
  expect((await call(`/api/v1/admin/accounts/${deleting.id}/roles/ADMIN`, admin, { method: "POST" })).status).toBe(405);
  expect((await call("/api/v1/admin/accounts", admin, { method: "POST", body: {} })).status).toBe(405);
  expect(await rolesOf(admin.id)).toEqual(["ADMIN", "USER"]);
});

it("an acting administrator revoked mid-request cannot complete a grant", async () => {
  const admin = await account(["USER", "ADMIN"]), other = await account(["USER", "ADMIN"]), target = await account();
  const holder = await pool.connect();
  try {
    await holder.query("BEGIN");
    await holder.query("SELECT id FROM authorization_lock WHERE id=1 FOR UPDATE");
    const pending = grant(admin, target.id);
    await new Promise(resolve => setTimeout(resolve, 150));
    await holder.query("DELETE FROM user_roles WHERE user_id=$1 AND role='ADMIN'", [admin.id]);
    await holder.query("COMMIT");
    expect((await pending).status).toBe(403);
  } finally { holder.release(); }
  expect(await rolesOf(target.id)).toEqual(["USER"]);
  expect(await rolesOf(other.id)).toEqual(["ADMIN", "USER"]);
});

it("concurrent revocations preserve one active administrator", async () => {
  const one = await account(["USER", "ADMIN"]), two = await account(["USER", "ADMIN"]);
  const results = await Promise.all([revoke(one, two.id), revoke(two, one.id)]);
  const codes = results.map(result => result.status).sort();
  // The loser is either refused as the last admin (409) or, if its own role was already revoked, as a non-admin (403).
  expect(codes[0]).toBe(204);
  expect([403, 409]).toContain(codes[1]);
  const left = Number((await pool.query("SELECT count(*) FROM user_roles r JOIN users u ON u.id=r.user_id WHERE r.role='ADMIN' AND u.status='active'")).rows[0].count);
  expect(left).toBe(1);
});

it("administrators gain no access to other users' learning data", async () => {
  const admin = await account(["USER", "ADMIN"]), learner = await account();
  await pool.query("INSERT INTO ipa_completions(user_id,sound_key) VALUES ($1,'ng')", [learner.id]);
  const view = await call("/api/v1/me/ipa-completions", admin);
  expect(await view.json()).toEqual({ completedSoundKeys: [] });
  expect(JSON.stringify(await (await call("/api/v1/me", admin)).json())).not.toContain(learner.id);
});
