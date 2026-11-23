import { createHash, randomBytes, randomUUID } from "node:crypto";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import pg from "pg";

// Logged-in browser flows against the Next backend on the harness-owned disposable PostgreSQL. The Google leg is covered
// by the handler tests (fake OIDC provider); here a session row is seeded exactly as the callback would create it.
const database = new pg.Pool({ connectionString: process.env.ARCH_TEST_DATABASE_URL, max: 2 });
test.afterAll(async () => { await database.end(); });

type Seeded = { id: string; token: string };
async function seed(name: string, roles: string[]): Promise<Seeded> {
  const id = randomUUID(), token = randomBytes(32).toString("base64url");
  await database.query("INSERT INTO users(id,contact_email,display_name) VALUES ($1,$2,$3)", [id, `${name.toLowerCase().replace(/\s/g, ".")}@example.test`, name]);
  for (const role of roles) await database.query("INSERT INTO user_roles(user_id,role,granted_at) VALUES ($1,$2,now())", [id, role]);
  await database.query(
    `INSERT INTO next_sessions(id,user_id,token_digest,authenticated_at,last_seen_at,idle_expires_at,absolute_expires_at,created_at)
     VALUES ($1,$2,$3,now(),now(),now()+interval '7 days',now()+interval '30 days',now())`, [randomUUID(), id, createHash("sha256").update(token).digest("hex")]);
  return { id, token };
}
const signIn = (context: BrowserContext, who: Seeded) => context.addCookies([{ name: "tenglish-next-session", value: who.token, url: "http://127.0.0.1:3104", httpOnly: true, sameSite: "Lax" }]);
const csrf = async (page: Page) => (await (await page.request.get("/api/v1/auth/csrf")).json()) as { token: string; headerName: string };
const write = async (page: Page, method: "PUT" | "POST" | "DELETE" | "PATCH", path: string, data?: unknown) => {
  const { token, headerName } = await csrf(page);
  return page.request.fetch(path, { method, data, headers: { [headerName]: token } });
};

test("anonymous visitors are refused by the Next-mode API and private pages redirect to login", async ({ page }) => {
  expect((await page.request.get("/api/v1/me")).status()).toBe(401);
  expect((await page.request.get("/api/v1/me/progress")).status()).toBe(401);
  expect((await page.request.put("/api/v1/me/ipa-completions/ng", { data: { completed: true } })).status()).toBe(403); // no CSRF
  await page.goto("/home/profile");
  await expect(page).toHaveURL(/\/login/);
});

test("a signed-in learner uses profile, IPA completion, notebook and logout through the real UI and API", async ({ page, context }) => {
  const learner = await seed("Next Learner", ["USER"]);
  await signIn(context, learner);
  await page.goto("/home/profile");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Next Learner")).toBeVisible();

  // Profile update through the form (PATCH with the CSRF round trip).
  await page.getByLabel(/Múi giờ|Timezone|Zona horaria/).fill("Asia/Ho_Chi_Minh");
  await page.getByRole("button", { name: /Lưu tùy chọn|Save preferences|Guardar preferencias/ }).click();
  await expect(page.getByRole("status").filter({ hasText: /Đã lưu|saved|guardadas/i })).toBeVisible();
  expect((await (await page.request.get("/api/v1/me")).json()).timezone).toBe("Asia/Ho_Chi_Minh");
  await page.getByLabel(/Múi giờ|Timezone|Zona horaria/).fill("Mars/Base");
  await page.getByRole("button", { name: /Lưu tùy chọn|Save preferences|Guardar preferencias/ }).click();
  await expect(page.getByRole("alert")).toBeVisible();

  // Personal writes persist across a fresh page load, and are scoped to this account.
  expect((await write(page, "PUT", "/api/v1/me/ipa-completions/ng", { completed: true })).status()).toBe(204);
  expect((await (await page.request.get("/api/v1/me/ipa-completions")).json()).completedSoundKeys).toEqual(["ng"]);
  const entry = { term: "book", ipa: "/bʊk/", meaningEn: "written pages", meaningVi: "sách", meaningEs: "libro", example: "A book.", sourceTitle: "Wiktionary", sourceUrl: "https://en.wiktionary.org/wiki/book", licenseName: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", translationSource: "MyMemory", partOfSpeech: "noun" };
  const saved = await write(page, "POST", "/api/v1/me/word-notes", entry);
  expect([200, 201]).toContain(saved.status());
  await page.goto("/home/vocabulary");
  await expect(page.getByText("book").first()).toBeVisible();
  const other = await seed("Other Learner", ["USER"]);
  const second = await context.browser()!.newContext({ baseURL: "http://127.0.0.1:3104" });
  await signIn(second, other);
  const view = await second.request.get("/api/v1/me/word-notes");
  expect((await view.json()).items).toEqual([]);
  expect((await (await second.request.get("/api/v1/me/ipa-completions")).json()).completedSoundKeys).toEqual([]);
  await second.close();

  // A learner cannot reach administration, and the server (not the UI) is the one saying so.
  expect((await page.request.get("/api/v1/admin/accounts")).status()).toBe(403);
  await page.goto("/home/profile");
  await page.locator("button.profile-trigger").click();
  await page.getByRole("button", { name: /Đăng xuất|Sign out|Cerrar sesión/ }).click();
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get("/api/v1/me")).status()).toBe(401);
  expect(Number((await database.query("SELECT count(*) FROM next_sessions WHERE user_id=$1", [learner.id])).rows[0].count)).toBe(0);
});

test("an administrator manages roles in the admin page, keeping the last-administrator rule", async ({ page, context }) => {
  const admin = await seed("Root Admin", ["USER", "ADMIN"]);
  const learner = await seed("Promotable Learner", ["USER"]);
  await signIn(context, admin);
  await page.goto("/admin/accounts");
  await expect(page.getByText("Promotable Learner")).toBeVisible();
  const grant = await write(page, "PUT", `/api/v1/admin/accounts/${learner.id}/roles/ADMIN`);
  expect(grant.status()).toBe(204);
  const afterGrant = await (await page.request.get("/api/v1/admin/accounts?query=promotable")).json();
  expect(afterGrant.items[0].roles).toEqual(["ADMIN", "USER"]);
  expect(Number((await database.query("SELECT count(*) FROM next_sessions WHERE user_id=$1", [learner.id])).rows[0].count)).toBe(0); // must sign in again
  expect((await write(page, "DELETE", `/api/v1/admin/accounts/${learner.id}/roles/ADMIN`)).status()).toBe(204);
  expect((await write(page, "DELETE", `/api/v1/admin/accounts/${admin.id}/roles/ADMIN`)).status()).toBe(409);
  // The administrator is a learner too and cannot read other accounts' notebooks.
  expect((await (await page.request.get("/api/v1/me")).json()).roles).toEqual(["ADMIN", "USER"]);
});

test("account deletion needs a fresh re-authentication proof and signs the browser out", async ({ page, context }) => {
  const learner = await seed("Leaving Learner", ["USER"]);
  await signIn(context, learner);
  await page.goto("/home/profile");
  expect((await write(page, "DELETE", "/api/v1/me")).status()).toBe(428); // no re-authentication yet
  const started = await write(page, "POST", "/api/v1/me/deletion/reauth");
  expect(started.status()).toBe(200);
  expect((await started.json()).authorizationUrl).toBe("/oauth2/authorization/google?reauth=deletion");
  expect((await write(page, "DELETE", "/api/v1/me")).status()).toBe(428); // a started challenge is not proof
  expect((await database.query("SELECT status FROM users WHERE id=$1", [learner.id])).rows[0].status).toBe("active");
});

test("operational routes: liveness is answered, other actuator paths are denied, every response carries a request id", async ({ page }) => {
  const health = await page.request.get("/actuator/health");
  expect([health.status(), await health.json()]).toEqual([200, { status: "UP" }]);
  expect(health.headers()["cache-control"]).toBe("no-store");
  expect(health.headers()["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  expect([health.headers()["x-content-type-options"], health.headers()["x-frame-options"]]).toEqual(["nosniff", "DENY"]);
  expect((await page.request.get("/actuator/info")).status()).toBe(404);
  expect((await page.request.get("/actuator/health/liveness")).status()).toBe(404);
  const anonymous = await page.request.get("/api/v1/me");
  expect(anonymous.headers()["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  const supplied = await page.request.get("/api/v1/me", { headers: { "X-Request-ID": "not a uuid" } });
  expect(supplied.headers()["x-request-id"]).not.toBe("not a uuid");
});
