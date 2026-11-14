import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { courseCopy } from "@/i18n/courses";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";
for (const locale of ["vi", "en", "es", "ja"] as const) for (const guest of [true, false]) {
  test(`course selection ${locale} ${guest ? "guest" : "account"}`, async ({ page, context }, info) => {
    const base = guest ? "/guest" : "/home", t = courseCopy[locale]; const privateCalls: string[] = [];
    if (!guest) await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(locale => { localStorage.setItem("tenglish-locale", locale); localStorage.setItem("theme", locale === "vi" ? "light" : "dark"); }, locale);
    page.on("request", r => { if (r.url().includes("/api/v1/me") || r.url().includes("/api/v1/auth")) privateCalls.push(r.url()); });
    await page.goto("/"); await expect(page).toHaveURL(new RegExp(`${base}$`));
    await expect(page.getByRole("heading", { name: t.title })).toBeVisible();
    const main = page.locator("main"); await expect(main.locator(`a[href="${base}/english"]`)).toBeVisible(); await expect(main.locator(`a[href="${base}/japanese"]`)).toBeVisible();
    await expect(page.locator(".learning-sidebar")).toBeHidden();
    await page.screenshot({ path: info.outputPath("course-choice.png") });
    await main.locator(`a[href="${base}/japanese"]`).focus(); await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${base}/japanese$`)); await expect(page.locator("[data-kanji-select]")).toHaveCount(10);
    await expect(page.locator(".learning-sidebar a")).toHaveCount(1); await expect(page.locator(".learning-sidebar a")).toHaveAttribute("href", `${base}/japanese`);
    await expect(page.getByRole("button", { name: floatingDictionaryCopy[locale].open, exact: true })).toHaveCount(0);
    const selector = page.getByRole("combobox", { name: t.change, exact: true }); await expect(selector).toContainText(t.japanese);
    await selector.click(); await expect(page.locator('[data-app-select-content]')).toBeVisible();
    await page.keyboard.press("Escape"); await expect(selector).toHaveAttribute("aria-expanded", "false");
    await selector.click(); await page.locator('h1').click({ force: true });
    await expect(selector).toHaveAttribute("aria-expanded", "false");
    await page.reload(); await expect(selector).toContainText(t.japanese); await expect(page.locator("html")).toHaveAttribute("lang", locale);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath("japanese-course.png") });
    expect((await new AxeBuilder({ page }).include(".learning-header").withTags(["wcag2a", "wcag2aa"]).analyze()).violations).toEqual([]);
    await selector.click(); await page.locator('[role="option"][data-select-value="english"]').click(); await expect(page).toHaveURL(new RegExp(`${base}/english$`));
    await expect(page.locator(`main a[href="${base}/ipa"]`)).toBeVisible(); await expect(page.locator(`.learning-sidebar a[href="${base}/japanese"]`)).toHaveCount(0);
    await page.locator(`main a[href="${base}/ipa"]`).click(); await expect(selector).toContainText(t.english);
    await selector.click(); await page.locator('[role="option"][data-select-value="japanese"]').click(); await expect(page.locator("[data-kanji-select]")).toHaveCount(10);
    await page.goBack(); await expect(selector).toContainText(t.english); await expect(page.locator(".learning-app")).toHaveAttribute("aria-busy", "false");
    await page.locator(".learning-logo").click(); await expect(page.getByRole("heading", { name: t.title })).toBeVisible();
    if (guest) expect(privateCalls).toEqual([]);
  });
}
