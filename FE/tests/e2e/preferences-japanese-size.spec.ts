import { test, expect } from "./fixtures";
import { messages } from "@/i18n/messages";
import { guestCopy } from "@/i18n/guest";
import { chooseLocale, chooseTextSize } from "./preferences-helpers";

test("Japanese locale and S/M/L text size persist in guest and account preferences", async ({ page, context }, testInfo) => {
  await page.goto("/guest/english");
  const header = page.locator(".learning-header");
  const mobileSettings = header.getByRole("button", { name: guestCopy.vi.settings });
  if (await mobileSettings.isVisible()) await mobileSettings.click();

  await chooseLocale(header, "ja");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.getByRole("main").getByRole("link", { name: /^リスニング/ })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "M");
  const mobileTextSize = header.locator("[data-mobile-text-size-select]:visible");
  const textSize = header.locator("[data-text-size-control]:visible").first();
  if (await mobileTextSize.count()) await expect(mobileTextSize).toBeVisible(); else await expect(textSize).toBeVisible();
  const heading = page.locator("main h1").first();
  const card = page.locator('main a[href="/guest/listening"]');
  const mediumFont = await heading.evaluate(node => parseFloat(getComputedStyle(node).fontSize));
  const mediumCardWidth = await card.evaluate(node => node.getBoundingClientRect().width);
  await chooseTextSize(header, "S");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "S");
  const smallFont = await heading.evaluate(node => parseFloat(getComputedStyle(node).fontSize));
  expect(smallFont).toBeCloseTo(mediumFont - 4, 2);
  expect(await card.evaluate(node => node.getBoundingClientRect().width)).toBeCloseTo(mediumCardWidth, 1);
  await chooseTextSize(header, "L");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
  const largeFont = await heading.evaluate(node => parseFloat(getComputedStyle(node).fontSize));
  expect(largeFont).toBeCloseTo(mediumFont + 8, 2);
  expect(await card.evaluate(node => node.getBoundingClientRect().width)).toBeCloseTo(mediumCardWidth, 1);
  await chooseTextSize(header, "M");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "M");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "M");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const japaneseMobileSettings = header.getByRole("button", { name: guestCopy.ja.settings });
  if (await japaneseMobileSettings.isVisible()) await japaneseMobileSettings.click();

  const themeButton = header.getByRole("button", { name: messages.ja.theme });
  await themeButton.click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await chooseTextSize(header, "L");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("japanese-large-dark.png"), fullPage: true });

  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ipa");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
  const mobileNavigation = page.getByRole("button", { name: messages.ja.learningToggleNav });
  for (const control of await page.locator('.learning-header button:visible, .ipa-group-actions button:visible').all()) {
    const bounds = await control.boundingBox();
    expect(bounds && bounds.x >= 0 && bounds.x + bounds.width <= (page.viewportSize()?.width ?? 0)).toBeTruthy();
  }
  if (await mobileNavigation.isVisible()) await mobileNavigation.click();
  await expect(page.locator(".learning-sidebar").getByText("読解", { exact: true })).toBeVisible();
  if (await mobileNavigation.isVisible()) await mobileNavigation.click();
  await chooseTextSize(header, "S");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "S");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
