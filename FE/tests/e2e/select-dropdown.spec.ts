import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

test("styled select closes on outside click, Escape and selection", async ({ page, context }, info) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => localStorage.setItem("tenglish-locale", "en"));
  await page.goto("/home/vocabulary");
  const trigger = page.getByRole("combobox", { name: "Newest" });
  await trigger.click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.screenshot({ path: info.outputPath("styled-select.png") });
  await page.mouse.click(5, 5);
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.press("ArrowDown");
  await page.getByRole("option", { name: "A–Z" }).click();
  await expect(trigger).toHaveText("A–Z");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await trigger.click();
  expect((await new AxeBuilder({ page }).include('[data-app-select-content]').withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
