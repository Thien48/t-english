import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { guestCopy } from "@/i18n/guest";
import { messages } from "@/i18n/messages";
import { chooseLocale } from "./preferences-helpers";
for (const theme of ["light", "dark"]) test(`guest responsive preferences dropdown in ${theme}`, async ({ page }, testInfo) => {
  await page.addInitScript(theme => { if (!localStorage.getItem("theme")) localStorage.setItem("theme", theme); if (!localStorage.getItem("tenglish-locale")) localStorage.setItem("tenglish-locale", "vi"); }, theme);
  await page.goto("/guest"); const header = page.locator(".learning-header");
  if (testInfo.project.name !== "mobile") { await expect(header.getByRole("button", { name: guestCopy.vi.settings })).toHaveCount(0); await expect(header.locator("[data-language-trigger]")).toBeVisible(); await expect(header.getByRole("link", { name: guestCopy.vi.login })).toBeVisible(); return; }
  await expect(header.locator("[data-language-trigger]")).toBeHidden(); await expect(header.getByRole("button", { name: messages.vi.theme })).toHaveCount(0); await expect(header.getByRole("link", { name: guestCopy.vi.login })).toHaveCount(0);
  const trigger = header.getByRole("button", { name: guestCopy.vi.settings }); await trigger.focus(); await trigger.press("Enter"); const panel = header.getByRole("region", { name: guestCopy.vi.settings }); await expect(panel.getByRole("link", { name: guestCopy.vi.login })).toBeFocused();
  await page.keyboard.press("Tab"); await expect(panel.locator("[data-language-trigger]")).toBeFocused(); await page.keyboard.press("ArrowDown"); await expect(panel.getByRole("listbox")).toBeVisible(); await page.keyboard.press("Escape"); await expect(panel.getByRole("listbox")).toHaveCount(0); await expect(panel).toBeVisible(); await expect(panel.locator("[data-language-trigger]")).toBeFocused(); await chooseLocale(panel, "en");
  const english = header.getByRole("region", { name: guestCopy.en.settings }); await english.getByRole("button", { name: messages.en.theme }).click(); const target = theme === "light" ? "dark" : "light"; await expect(page.locator("html")).toHaveClass(new RegExp(target));
  expect((await new AxeBuilder({ page }).include('.learning-header').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]); await page.screenshot({ path: testInfo.outputPath("guest-mobile-menu.png") });
  await page.keyboard.press("Escape"); await expect(english).toHaveCount(0); await expect(header.getByRole("button", { name: guestCopy.en.settings })).toBeFocused();
  await header.getByRole("button", { name: guestCopy.en.settings }).click(); await page.getByRole("heading", { name: guestCopy.en.title }).click(); await expect(english).toHaveCount(0);
  await header.getByRole("button", { name: guestCopy.en.settings }).click(); await chooseLocale(english, "es"); await page.keyboard.press("Escape"); await page.reload(); await expect(page.locator("html")).toHaveAttribute("lang", "es"); await expect(page.locator("html")).toHaveClass(new RegExp(target));
  await header.getByRole("button", { name: guestCopy.es.settings }).click(); await header.getByRole("region", { name: guestCopy.es.settings }).getByRole("link", { name: guestCopy.es.login }).click(); await expect(page).toHaveURL(/\/login$/);
});
test("guest menu fits narrow widths, closes on desktop resize and coordinates with lesson navigation", async ({ page }) => {
  await page.setViewportSize({ width: 760, height: 900 }); await page.goto("/guest"); const header = page.locator(".learning-header"); await header.getByRole("button", { name: guestCopy.vi.settings }).click(); await expect(header.getByRole("region")).toBeVisible();
  await page.setViewportSize({ width: 761, height: 900 }); await expect(header.locator('[role="region"]')).toHaveCount(0); await expect(header.locator("[data-language-trigger]")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 720 }); await header.getByRole("button", { name: guestCopy.vi.settings }).click(); await expect(header.getByRole("region")).toBeInViewport(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await header.getByRole("button", { name: messages.vi.learningToggleNav }).click(); await expect(header.getByRole("region")).toHaveCount(0); await expect(page.locator(".learning-sidebar")).toBeVisible(); await header.getByRole("button", { name: guestCopy.vi.settings }).click(); await expect(page.locator(".learning-sidebar")).toBeHidden(); await expect(header.getByRole("region")).toBeVisible();
});
test("account header retains its direct controls and profile menu", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]); await page.goto("/home/ipa"); const header = page.locator(".learning-header"); await expect(header.getByRole("button", { name: guestCopy.vi.settings })).toHaveCount(0); await expect(header.locator("[data-language-trigger]")).toBeVisible(); await expect(header.getByRole("button", { name: messages.vi.learningProfileMenu })).toBeVisible();
});
