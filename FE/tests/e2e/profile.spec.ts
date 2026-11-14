import { selectOption } from "./select-option";
import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

test("unauthenticated visitors cannot see the private profile", async ({ page }) => {
  await page.goto("/home/profile");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: /Hồ sơ của bạn/ })).toHaveCount(0);
});

test("learner can update language and timezone through the CSRF-protected same-origin API", async ({ page, context }, info) => {
  let patchBody: unknown;
  let csrfHeader: string | undefined;
  await page.route("**/api/v1/auth/csrf", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    json: { token: "fixture-csrf", headerName: "X-XSRF-TOKEN", parameterName: "_csrf" },
  }));
  await page.route("**/api/v1/me", async route => {
    const request = route.request();
    if (request.method() !== "PATCH") return route.continue();
    patchBody = request.postDataJSON();
    csrfHeader = request.headers()["x-xsrf-token"];
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "Cache-Control": "no-store" },
      json: {
        id: "00000000-0000-0000-0000-000000000002", email: "learner@example.test", displayName: "E2E Learner",
        role: "USER", avatarUrl: null, preferredLanguage: "en", timezone: "America/Toronto",
      },
    });
  });
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/home/profile");

  await expect(page.getByRole("heading", { name: "Hồ sơ của bạn" })).toBeVisible();
  await page.screenshot({ path: info.outputPath("profile-375.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: info.outputPath("profile-1440.png") });
  await selectOption(page.getByLabel("Ngôn ngữ ưu tiên"), "en");
  await page.getByLabel("Múi giờ").fill("America/Toronto");
  await page.getByRole("button", { name: "Lưu tùy chọn" }).click();
  await expect(page.getByRole("status")).toHaveText("Profile preferences saved.");
  expect(csrfHeader).toBe("fixture-csrf");
  expect(patchBody).toEqual({ preferredLanguage: "en", timezone: "America/Toronto" });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("account deletion shows a separate accessible confirmation after reauthentication", async ({ page, context }) => {
  let deleteMethod: string | undefined;
  let csrfHeader: string | undefined;
  await page.route("**/api/v1/auth/csrf", route => route.fulfill({
    status: 200, contentType: "application/json",
    json: { token: "fixture-csrf", headerName: "X-XSRF-TOKEN", parameterName: "_csrf" },
  }));
  await page.route("**/api/v1/me", async route => {
    if (route.request().method() !== "DELETE") return route.continue();
    deleteMethod = route.request().method();
    csrfHeader = route.request().headers()["x-xsrf-token"];
    await route.fulfill({ status: 202, headers: { "Cache-Control": "no-store" } });
  });
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/profile?deletion=confirm");

  await expect(page.getByRole("heading", { name: "Xóa tài khoản" })).toBeVisible();
  await expect(page.getByText(/sau 30 ngày/)).toBeVisible();
  expect((await new AxeBuilder({ page }).include(".profile-deletion").analyze()).violations).toEqual([]);
  const confirm = page.getByRole("button", { name: "Xóa tài khoản của tôi" });
  await expect(confirm).toBeDisabled();
  await page.getByRole("checkbox").check();
  await confirm.click();
  await expect(page.getByRole("status")).toContainText("Yêu cầu xóa đã được ghi nhận");
  expect(deleteMethod).toBe("DELETE");
  expect(csrfHeader).toBe("fixture-csrf");
});
