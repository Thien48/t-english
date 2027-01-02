import { test, expect } from "./fixtures";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { showReadingSection, showSection } from "./listening-sections";

const evidence = resolve(process.cwd(), "../docs/reviews/evidence/ui-009/2026-11-15-final");
mkdirSync(evidence, { recursive: true });

async function pinned(page: Page) {
  await page.evaluate(() => window.scrollTo({ top: 650, behavior: "instant" }));
  // UI-010 desktop lesson sessions fit the viewport (their panes scroll), so only scrollable pages must move.
  if (await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)) await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(40); // A guest session scrolls only by the height of its one-line banner.
  await expect.poll(async () => (await page.locator(".learning-header").boundingBox())!.y).toBeCloseTo(0, 0);
  const header = (await page.locator(".learning-header").boundingBox())!;
  const bar = (await page.locator("[data-lesson-back-bar]").boundingBox())!;
  // Scrolled pages pin the bar flush under the header. Non-scrolling desktop sessions (UI-010) keep it in view
  // below the header; on guest pages the guest-mode banner sits between them.
  if (await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)) expect(Math.abs(bar.y - (header.y + header.height))).toBeLessThanOrEqual(2);
  else expect(bar.y).toBeGreaterThanOrEqual(header.y + header.height - 2);
  expect(bar.y + bar.height).toBeLessThan((page.viewportSize()!.height) - 100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const button = page.locator("[data-lesson-back-bar] button").first();
  expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
}

for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"]) for (const size of ["M", "L"]) {
  test(`sticky lessons ${width} ${theme} ${size}`, async ({ page, context }) => {
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.setViewportSize({ width, height: width === 375 ? 640 : 900 });
    await page.addInitScript(prefs => {
      localStorage.setItem("theme", prefs.theme);
      localStorage.setItem("tenglish-locale", "vi");
      localStorage.setItem("tenglish-text-size", prefs.size);
    }, { theme, size });
    for (const base of ["home", "guest"]) for (const section of ["reading", "listening"]) {
      await page.goto(`/${base}/${section}`);
      await page.getByRole("button", { name: section === "reading" ? /^Bắt đầu đọc:/ : /^Bắt đầu nghe:/ }).first().click();
      await expect(page.locator("[data-lesson-back-bar]")).toBeVisible();
      if (section === "listening") {
        await pinned(page);
        await page.screenshot({ path: resolve(evidence, `${base}-listening-preview-${width}-${theme}-${size}.png`) });
        await page.locator("[class*=previewContinue] button").click();
      }
      await expect(page.locator("html")).toHaveAttribute("data-text-size", size);
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      await pinned(page);
      await page.screenshot({ path: resolve(evidence, `${base}-${section}-${width}-${theme}-${size}.png`) });
      // Phone listening shows one section at a time; the questions live in their own tab.
      if (section === "listening") await showSection(page, "quiz"); else await showReadingSection(page, "questions");
      // Check page end too: sticky exits must not disappear while answering the final question.
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
      await expect(page.locator("[data-lesson-back-bar] button").first()).toBeInViewport();
      const lastAnswer = page.getByRole("radio").last();
      await lastAnswer.focus();
      await expect(lastAnswer).toBeInViewport();
      if (width === 375 && size === "L" && base === "home")
        await page.screenshot({ path: resolve(evidence, `${base}-${section}-end-${width}-${theme}-${size}.png`) });
      if (base === "home" && section === "reading" && size === "M") {
        const violations = (await new AxeBuilder({ page }).include(".learning-header").include("[data-lesson-back-bar]").analyze()).violations;
        expect(violations).toEqual([]);
      }
      const back = page.locator("[data-lesson-back-bar] button").first();
      await back.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(back).toBeFocused();
      expect(await back.evaluate(node => getComputedStyle(node).outlineStyle)).not.toBe("none");
      await page.keyboard.press("Enter");
      await expect(page.getByRole("button", { name: section === "reading" ? /^Bắt đầu đọc:/ : /^Bắt đầu nghe:/ }).first()).toBeVisible();
    }
  });
}

test("IPA tabs and inline exits stay below wrapped header; Japanese exit stays pinned", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 640 });
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark"); localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("tenglish-text-size", "L");
  });
  await page.goto("/guest/ipa");
  await page.evaluate(() => window.scrollTo({ top: 650, behavior: "instant" }));
  await expect.poll(async () => (await page.locator(".learning-header").boundingBox())!.y).toBeCloseTo(0, 0);
  const tabs = (await page.locator(".ipa-group-tabs").boundingBox())!;
  const header = (await page.locator(".learning-header").boundingBox())!;
  expect(tabs.y).toBeGreaterThanOrEqual(header.height - 1);
  await page.screenshot({ path: resolve(evidence, "guest-ipa-375-dark-L.png") });
  await page.goto("/guest/japanese");
  await page.getByRole("button", { name: "Chọn 一", exact: true }).click();
  await page.getByRole("button", { name: "Chơi game", exact: true }).click();
  // The game chunk loads lazily; scroll only once it has mounted and placed focus.
  await expect(page.getByRole("heading", { name: "Luyện bắn Kanji" })).toBeVisible();
  await pinned(page);
  await page.screenshot({ path: resolve(evidence, "guest-japanese-game-375-dark-L.png") });
  await page.locator("[data-lesson-back-bar] button").first().click();
  await expect(page.getByRole("button", { name: "Bỏ chọn 一", exact: true })).toBeVisible();
});

test("IPA quiz exit stays pinned on the question screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 640 });
  await page.addInitScript(() => { localStorage.setItem("theme", "light"); localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("tenglish-text-size", "L"); });
  await page.goto("/guest/ipa");
  await page.getByRole("button", { name: "Kiểm tra âm /iː/", exact: true }).click();
  await expect(page.locator("[data-lesson-back-bar]")).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await pinned(page);
  await page.screenshot({ path: resolve(evidence, "guest-ipa-quiz-375-light-L.png") });
  await page.getByRole("button", { name: "Thoát quiz", exact: true }).click();
  await expect(page.locator(".ipa-group-tabs")).toBeVisible();
});
