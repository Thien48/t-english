import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { chooseLocale } from "./preferences-helpers";

test("root offers course selection to a new visitor", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/guest$/);
  await expect(page.getByRole("heading", { name: "Bạn muốn học ngôn ngữ nào?" })).toBeVisible();
});

test("authenticated visitors cannot return to root or login by editing the URL", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "1", url: "http://127.0.0.1:3100" }]);
  await page.goto("/");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { name: "Bạn muốn học ngôn ngữ nào?" })).toBeVisible();
  await page.goto("/login");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { name: "Bạn muốn học ngôn ngữ nào?" })).toBeVisible();
  await page.goto("/duong-dan-khong-ton-tai");
  await expect(page).toHaveURL(/\/home$/);
});

test("persistent session survives a page restart, switches accounts, and expires closed", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "1", url: "http://127.0.0.1:3100",
    expires: Math.floor(Date.now() / 1000) + 3600 }]);
  const privateResponse = await page.goto("/home/english");
  expect(privateResponse?.headers()["cache-control"] ?? "").toContain("no-store");
  await page.getByRole("button", { name: "Mở menu tài khoản", exact: true }).click();
  await expect(page.locator(".profile-identity")).toContainText("E2E Admin");
  await page.close();

  const restartedPage = await context.newPage();
  await restartedPage.goto("/home/english");
  await restartedPage.getByRole("button", { name: "Mở menu tài khoản", exact: true }).click();
  await expect(restartedPage.locator(".profile-identity")).toContainText("E2E Admin");
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100",
    expires: Math.floor(Date.now() / 1000) + 3600 }]);
  await restartedPage.reload();
  await restartedPage.getByRole("button", { name: "Mở menu tài khoản", exact: true }).click();
  await expect(restartedPage.locator(".profile-identity")).toContainText("E2E Learner");
  await expect(restartedPage.locator("body")).toContainText("E2E Learner");
  await expect(restartedPage.locator("body")).not.toContainText("E2E Admin");
  await context.clearCookies();
  await restartedPage.reload();
  await expect(restartedPage).toHaveURL(/\/login$/);
});

test("login is keyboard accessible and starts Google authorization", async ({ page }) => {
  await page.goto("/login");
  const login = page.getByRole("link", { name: "Tiếp tục với Google" });
  await expect(login).toBeVisible();
  await login.focus();
  await expect(login).toBeFocused();
  await expect(login).toHaveAttribute("href", "/oauth2/authorization/google");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("login remains accessible in every supported locale", async ({ page }) => {
  await page.goto("/login");
  await chooseLocale(page, "en");
  await expect(page.getByRole("link", { name: "Continue with Google" })).toBeVisible();
  await chooseLocale(page, "es");
  await expect(page.getByRole("link", { name: "Continuar con Google" })).toBeVisible();
  await chooseLocale(page, "vi");
  await expect(page.getByRole("link", { name: "Tiếp tục với Google" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("login shows a safe authorization error", async ({ page }) => {
  await page.goto("/login?error=unauthorized");
  await expect(page.locator(".auth-error")).toContainText("chưa được cấp quyền quản trị");
});

test("login explains missing server OAuth configuration", async ({ page }) => {
  await page.goto("/login?error=configuration");
  await expect(page.locator(".auth-error")).toContainText("Google Client ID");
});
