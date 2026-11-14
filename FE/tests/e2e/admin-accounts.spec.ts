import { test, expect } from "./fixtures";

test("anonymous is redirected and learner receives an explicit forbidden state", async ({ page, context }, info) => {
  await page.goto("/admin/accounts");
  await expect(page).toHaveURL(/\/login$/);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/admin/accounts");
  await expect(page.getByRole("heading", { name: "403" })).toBeVisible();
  await expect(page.getByText(/restricted to administrators/)).toBeVisible();
  await page.setViewportSize({ width: 375, height: 900 });
  await page.screenshot({ path: info.outputPath("admin-forbidden-375.png") });
});

test("administrator searches, grants a role with CSRF, changes locale, and fits viewport", async ({ page, context }, info) => {
  await context.addCookies([{ name: "e2e_admin", value: "1", url: "http://127.0.0.1:3100" }]);
  const requests: { method: string; csrf?: string }[] = [];
  await page.route("**/api/v1/auth/csrf", route => route.fulfill({ status: 200, json: { token: "admin-csrf", headerName: "X-XSRF-TOKEN" }, headers: { "Cache-Control": "no-store" } }));
  await page.route("**/api/v1/admin/accounts**", async route => {
    const request = route.request(); const url = new URL(request.url());
    if (request.method() === "GET") return route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" }, json: { page: 0, size: 20, total: 1, hasMore: false, items: url.searchParams.get("query") === "missing" ? [] : [{ id: "00000000-0000-0000-0000-000000000002", email: "learner@example.test", displayName: "E2E Learner", status: "active", roles: ["USER"], createdAt: "2026-10-02T00:00:00Z" }] } });
    const headers = await request.allHeaders(); requests.push({ method: request.method(), csrf: headers["x-xsrf-token"] });
    if (request.method() === "DELETE") return route.fulfill({ status: 409, json: { detail: "At least one active administrator must remain" }, headers: { "Cache-Control": "no-store" } });
    return route.fulfill({ status: 204, headers: { "Cache-Control": "no-store" } });
  });
  await page.goto("/admin/accounts");
  await expect(page.getByRole("heading", { name: "Quản lý tài khoản" })).toBeVisible();
  await page.setViewportSize({ width: 375, height: 900 });
  await page.screenshot({ path: info.outputPath("admin-accounts-375.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: info.outputPath("admin-accounts-1440.png") });
  await page.getByRole("button", { name: "Cấp quyền ADMIN" }).click();
  await expect(page.getByRole("status")).toContainText("Đã cập nhật quyền");
  expect(requests).toContainEqual({ method: "PUT", csrf: "admin-csrf" });
  await page.getByLabel("Tìm theo tên hoặc email").fill("missing");
  await page.getByRole("button", { name: "Tìm" }).click();
  await expect(page.getByText("Không có tài khoản phù hợp.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => localStorage.setItem("tenglish-locale", "en")); await page.reload();
  await expect(page.getByRole("heading", { name: "Account management" })).toBeVisible();
  await page.evaluate(() => localStorage.setItem("tenglish-locale", "es")); await page.reload();
  await expect(page.getByRole("heading", { name: "Gestión de cuentas" })).toBeVisible();
});
