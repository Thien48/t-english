import { test, expect } from "./fixtures";
import { messages } from "@/i18n/messages";

test("account profile and mobile lesson navigation close each other", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home/ipa");
  const header = page.locator(".learning-header");
  const profile = header.getByRole("button", { name: messages.vi.learningProfileMenu });
  const navigation = header.getByRole("button", { name: messages.vi.learningToggleNav });
  const sidebar = page.locator(".learning-sidebar");

  await profile.click();
  await expect(header.locator(".profile-popover")).toBeVisible();
  await expect(sidebar).toBeHidden();
  await navigation.click();
  await expect(header.locator(".profile-popover")).toHaveCount(0);
  await expect(sidebar).toBeVisible();
  await profile.click();
  await expect(sidebar).toBeHidden();
  await expect(header.locator(".profile-popover")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(header.locator(".profile-popover")).toHaveCount(0);
  await expect(profile).toBeFocused();
  await header.locator("[data-mobile-preferences-trigger]").click();
  await expect(header.locator("[data-mobile-language-select]")).toBeVisible();
  await expect(header.locator("[data-mobile-text-size-select]")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("mobile-display-settings.png") });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("language, features, and profile popovers never overlap", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/home/ipa");
  const header = page.locator(".learning-header");
  const language = header.locator("[data-language-trigger]");
  const features = header.getByRole("button", { name: messages.vi.learningFeatures, exact: true });
  const profile = header.getByRole("button", { name: messages.vi.learningProfileMenu });

  await features.click();
  await expect(header.locator(".features-popover")).toBeVisible();
  await language.click();
  await expect(header.locator(".features-popover")).toHaveCount(0);
  await expect(header.getByRole("listbox", { name: messages.vi.language })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("language-picker.png") });
  await profile.click();
  await expect(header.getByRole("listbox", { name: messages.vi.language })).toHaveCount(0);
  await expect(header.locator(".profile-popover")).toBeVisible();
});

test("authenticated header stays compact and single-line at 320px", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/home/ipa");
  const header = page.locator(".learning-header");
  const brand = header.locator(".learning-logo strong");
  const settings = header.locator("[data-mobile-preferences-trigger]");

  await expect(brand).toHaveText("Tiny Steps");
  await expect(settings).toBeVisible();
  for (const control of [header.locator(".learning-logo"), settings, header.locator(".icon-button"), header.locator(".profile-trigger"), header.locator(".mobile-menu-button")]) await expect(control).toBeInViewport();
  const brandBox = await brand.boundingBox();
  expect(brandBox?.height).toBeLessThanOrEqual(22);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await settings.click();
  await expect(header.locator("[data-mobile-language-select]")).toBeInViewport();
  await expect(header.locator("[data-mobile-text-size-select]")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("compact-account-header-320.png") });
});
