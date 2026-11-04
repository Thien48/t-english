import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { sounds } from "../fixtures/ipa";
import { chooseLocale } from "./preferences-helpers";

test("keyboard filtering selects a sound without layout overflow", async ({ page, catalog }) => {
  await page.goto("/learn");
  await expect(page.getByRole("button", { name: /\/iː\// })).toBeVisible();
  await chooseLocale(page, "en");
  const filter = page.getByRole("group", { name: "IPA Lab" }).getByRole("button", { name: "Consonants", exact: true });
  await filter.focus();
  await page.keyboard.press("Enter");
  await expect(filter).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /\/θ\// })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /\/iː\// })).toHaveCount(0);
  await expect(page.getByText(sounds[1].instructions.en)).toBeVisible();
  expect(catalog.requests).toContain("/api/v1/ipa/sounds?category=CONSONANT");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("locale and theme persist across reload and expose usable controls", async ({ page }, testInfo) => {
  await page.goto("/learn");
  await chooseLocale(page, "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hello there. Let's make progress.");
  await chooseLocale(page, "es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByText(sounds[0].instructions.es)).toBeVisible();
  const mobileSettings = page.locator("[data-mobile-preferences-trigger]:visible");
  if (await mobileSettings.count()) { if (await mobileSettings.getAttribute("aria-expanded") === "true") await mobileSettings.click(); await mobileSettings.focus(); await page.keyboard.press("Tab"); }
  else { await page.locator("[data-language-trigger]").focus(); await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); }
  const theme = page.getByRole("button", { name: "Cambiar tema claro/oscuro" });
  await expect(theme).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  if (testInfo.project.name === "mobile") await expect(page.locator("[data-mobile-preferences-trigger]")).toBeVisible();
  else await expect(page.locator("[data-language-trigger]")).toHaveAccessibleName("Idioma Español ES");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Cambiar tema claro/oscuro" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("empty and failed API states recover through the visible retry control", async ({ page, catalog }) => {
  catalog.mode = "empty";
  await page.goto("/learn");
  await chooseLocale(page, "en");
  await expect(page.getByText("No sounds in this category yet.")).toBeVisible();
  catalog.mode = "unavailable";
  await page.reload();
  const apiAlert = page.getByRole("alert").filter({ hasText: "IPA Lab is not connected yet." });
  await expect(apiAlert).toBeVisible();
  catalog.mode = "success";
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(apiAlert).toHaveCount(0);
  await expect(page.getByRole("button", { name: /\/iː\// })).toBeVisible();
});

test("basic accessibility semantics are valid in light and dark themes", async ({ page }) => {
  await page.goto("/learn");
  await expect(page.getByRole("button", { name: /\/iː\// })).toBeVisible();
  // Foundation coverage is WCAG A semantics. Full AA contrast and assistive-tech review remain manual checks.
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.getByRole("button", { name: "Đổi giao diện sáng/tối" }).click();
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag21a", "wcag22a"]).analyze();
    expect(result.violations, `${theme} accessibility violations`).toEqual([]);
  }
});
