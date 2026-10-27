import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

const vietnamese = /[đĐăĂơƠưƯ\u1ea0-\u1ef9]/;
for (const theme of ["light", "dark"]) {
  test(`compact IPA actions and English/Spanish content in ${theme} theme`, async ({ page, context }, testInfo) => {
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(theme => localStorage.setItem("theme", theme), theme);
    await page.goto("/home/ipa");
    await expect(page.locator("html")).toHaveClass(new RegExp(theme));
    const language = page.getByRole("combobox").first();
    await language.selectOption("en");
    const features = page.getByRole("button", { name: "Features", exact: true });
    if (await features.isVisible()) {
      await features.click();
      expect(await page.locator(".features-popover").innerText()).not.toMatch(vietnamese);
      await features.click();
    }
    const mobileNav = page.getByRole("button", { name: "Open learning navigation" });
    if (await mobileNav.isVisible()) {
      await mobileNav.click();
      expect(await page.locator(".learning-sidebar").innerText()).not.toMatch(vietnamese);
      await mobileNav.click();
    }
    await page.getByRole("button", { name: "Open account menu" }).click();
    await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Open account menu" }).click();
    const card = page.locator("#ipa-monophthongs-0");
    const mark = card.getByRole("button", { name: "Mark complete", exact: true });
    await expect(mark).toBeEnabled();
    expect(await mark.evaluate(node => node.closest(".ipa-lesson-top") === null)).toBe(true);
    await expect(card.locator(".ipa-lesson-top")).toContainText("Todo");
    await expect(card.locator(".ipa-lesson-top button")).toHaveCount(0);
    await expect(mark).toHaveText("Mark complete");
    expect((await mark.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await mark.click();
    await expect(card.getByRole("button", { name: "Mark incomplete" })).toHaveAttribute("aria-pressed", "true");
    await expect(card.locator(".ipa-lesson-top")).toContainText("Done");
    await expect(page.getByRole("tab", { name: /Monophthongs.*1\/12 done/ })).toBeVisible();
    await card.getByRole("button", { name: "Mark incomplete" }).click();
    await expect(page.getByRole("tab", { name: /Monophthongs.*0\/12 done/ })).toBeVisible();
    await expect(card.locator(".ipa-lesson-top")).toContainText("Todo");
    const guide = card.getByRole("button", { name: "Guide for /iː/" });
    const listen = card.getByRole("button", { name: "Listen to examples" });
    const g = (await guide.boundingBox())!, l = (await listen.boundingBox())!;
    expect(Math.abs(g.y - l.y)).toBeLessThan(2);
    expect(l.x).toBeGreaterThan(g.x + g.width);
    expect(g.height).toBeGreaterThanOrEqual(44);
    expect(l.height).toBeGreaterThanOrEqual(44);
    // Native language names in the locale selector intentionally stay in their own language.
    for (const selector of [".learning-main", ".learning-sidebar"]) expect(await page.locator(selector).innerText()).not.toMatch(vietnamese);
    await page.screenshot({ path: testInfo.outputPath("compact-cards.png"), fullPage: true });
    await guide.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAccessibleName("Guide to /iː/");
    expect(await dialog.innerText()).not.toMatch(vietnamese);
    await page.getByRole("button", { name: "Close guide" }).click();
    await card.getByRole("button", { name: "Practice", exact: true }).click();
    await expect(dialog).toHaveAccessibleName("Practice /iː/");
    await expect(dialog.getByRole("button", { name: "Start recording" })).toBeVisible();
    expect(await dialog.innerText()).not.toMatch(vietnamese);
    await page.getByRole("button", { name: "Close practice" }).click();
    await language.selectOption("es");
    await expect(card.getByRole("button", { name: "Practicar", exact: true })).toBeVisible();
    await card.getByRole("button", { name: "Guía de /iː/" }).click();
    await expect(dialog).toHaveAccessibleName("Guía del sonido /iː/");
    expect(await dialog.innerText()).not.toMatch(vietnamese);
    await page.getByRole("button", { name: "Cerrar guía" }).click();
    await language.selectOption("en");
    await page.reload();
    await expect(card.getByRole("button", { name: "Practice", exact: true })).toBeVisible();
    await page.getByRole("tab", { name: /Fricatives/ }).click();
    await expect(page.getByText("Air flows through a narrow gap to create friction.")).toBeVisible();
    // Native language names in the locale selector intentionally stay in their own language.
    for (const selector of [".learning-main", ".learning-sidebar"]) expect(await page.locator(selector).innerText()).not.toMatch(vietnamese);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).include(".ipa-course").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
    await page.getByRole("button", { name: "Take a quiz" }).click();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    for (let index = 0; index < 10; index++) {
      await page.getByRole("radio").first().check();
      await page.getByRole("button", { name: "Check answer" }).click();
      expect(await page.locator(".ipa-quiz-shell").innerText()).not.toMatch(vietnamese);
      await page.getByRole("button", { name: index === 9 ? "See results" : "Next question" }).click();
    }
    await expect(page.getByText("QUIZ RESULTS", { exact: true })).toBeVisible();
    expect(await page.locator(".ipa-quiz-shell").innerText()).not.toMatch(vietnamese);
    await page.getByRole("button", { name: "Back to IPA Lab" }).click();
    await language.selectOption("vi");
    await expect(page.getByRole("button", { name: "Làm bài quiz" })).toBeVisible();
  });
}
