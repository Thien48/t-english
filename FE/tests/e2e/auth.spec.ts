import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

test("root sends a new visitor directly to login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("link", { name: "Tiếp tục với Google" })).toBeVisible();
});

test("authenticated visitors cannot return to root or login by editing the URL", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "1", url: "http://127.0.0.1:3100" }]);
  await page.goto("/");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { name: /Chào mừng trở lại, E2E Admin/ })).toBeVisible();
  await page.goto("/login");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { name: /Chào mừng trở lại, E2E Admin/ })).toBeVisible();
  await page.goto("/duong-dan-khong-ton-tai");
  await expect(page).toHaveURL(/\/home$/);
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

test("login shows a safe authorization error", async ({ page }) => {
  await page.goto("/login?error=unauthorized");
  await expect(page.locator(".auth-error")).toContainText("chưa được cấp quyền quản trị");
});

test("login explains missing server OAuth configuration", async ({ page }) => {
  await page.goto("/login?error=configuration");
  await expect(page.locator(".auth-error")).toContainText("Google Client ID");
});
