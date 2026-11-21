import { selectOption } from "./select-option";
import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { guestCopy } from "@/i18n/guest";
import { messages } from "@/i18n/messages";
import { chooseLocale } from "./preferences-helpers";
for (const theme of ["light", "dark"]) test(`guest responsive preferences dropdown in ${theme}`, async ({ page }, testInfo) => {
  await page.addInitScript(theme => { if (!localStorage.getItem("theme")) localStorage.setItem("theme", theme); if (!localStorage.getItem("tenglish-locale")) localStorage.setItem("tenglish-locale", "vi"); }, theme);
  await page.goto("/guest/english"); const header = page.locator(".learning-header");
  if (testInfo.project.name !== "mobile") { await expect(header.getByRole("button", { name: guestCopy.vi.settings })).toHaveCount(0); await expect(header.locator("[data-language-trigger]")).toBeVisible(); await expect(header.getByRole("link", { name: guestCopy.vi.login })).toBeVisible(); return; }
  await expect(header.locator("[data-language-trigger]")).toBeHidden(); await expect(header.getByRole("button", { name: messages.vi.theme })).toBeVisible(); await expect(header.getByRole("link", { name: guestCopy.vi.login })).toHaveCount(0);
  const trigger = header.getByRole("button", { name: guestCopy.vi.settings }); await trigger.focus(); await trigger.press("Enter"); const panel = header.getByRole("region", { name: guestCopy.vi.settings }); await expect(panel.getByRole("link", { name: guestCopy.vi.login })).toBeFocused();
  const language = panel.getByRole("combobox", { name: messages.vi.language }); const size = panel.getByRole("combobox", { name: messages.vi.textSize });
  await expect(language).toBeVisible(); await expect(size).toBeVisible(); await chooseLocale(panel, "en");
  const english = header.getByRole("region", { name: guestCopy.en.settings }); await selectOption(english.getByRole("combobox", { name: messages.en.textSize }), "L");
  await header.getByRole("button", { name: messages.en.theme }).click(); const target = theme === "light" ? "dark" : "light"; await expect(english).toHaveCount(0); await expect(page.locator("html")).toHaveClass(new RegExp(target)); await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
  expect((await new AxeBuilder({ page }).include('.learning-header').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]); await page.screenshot({ path: testInfo.outputPath("guest-mobile-menu.png") });
  await header.getByRole("button", { name: guestCopy.en.settings }).click(); await page.keyboard.press("Escape"); await expect(english).toHaveCount(0); await expect(header.getByRole("button", { name: guestCopy.en.settings })).toBeFocused();
  await header.getByRole("button", { name: guestCopy.en.settings }).click(); // Click outside the panel: the heading's left edge stays uncovered on phones.
  await page.getByRole("heading", { name: guestCopy.en.title }).click({ position: { x: 4, y: 8 } }); await expect(english).toHaveCount(0);
  await header.getByRole("button", { name: guestCopy.en.settings }).click(); await chooseLocale(english, "es"); await page.keyboard.press("Escape"); await page.reload(); await expect(page.locator("html")).toHaveAttribute("lang", "es"); await expect(page.locator("html")).toHaveClass(new RegExp(target));
  await header.getByRole("button", { name: guestCopy.es.settings }).click(); await header.getByRole("region", { name: guestCopy.es.settings }).getByRole("link", { name: guestCopy.es.login }).click(); await expect(page).toHaveURL(/\/login$/);
});
test("guest menu fits narrow widths, closes on desktop resize and coordinates with lesson navigation", async ({ page }) => {
  await page.setViewportSize({ width: 760, height: 900 }); await page.goto("/guest/english"); const header = page.locator(".learning-header"); await header.getByRole("button", { name: guestCopy.vi.settings }).click(); await expect(header.getByRole("region")).toBeVisible();
  await page.setViewportSize({ width: 761, height: 900 }); await expect(header.locator('[role="region"]')).toHaveCount(0); await expect(header.locator("[data-language-trigger]")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 720 }); await header.getByRole("button", { name: guestCopy.vi.settings }).click(); await expect(header.getByRole("region")).toBeInViewport(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await header.getByRole("button", { name: messages.vi.learningToggleNav }).click(); await expect(header.getByRole("region")).toHaveCount(0); await expect(page.locator(".learning-sidebar")).toBeVisible(); await header.getByRole("button", { name: guestCopy.vi.settings }).click(); await expect(page.locator(".learning-sidebar")).toBeHidden(); await expect(header.getByRole("region")).toBeVisible();
});
test("account header retains responsive preferences and profile menu", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]); await page.goto("/home/ipa"); const header = page.locator(".learning-header"); await expect(header.getByRole("button", { name: guestCopy.vi.settings })).toHaveCount(0);
  if (testInfo.project.name === "mobile") { await expect(header.locator("[data-mobile-preferences-trigger]")).toBeVisible(); await expect(header.locator("[data-language-trigger]")).toBeHidden(); }
  else await expect(header.locator("[data-language-trigger]")).toBeVisible();
  await expect(header.getByRole("button", { name: messages.vi.learningProfileMenu })).toBeVisible();
});
