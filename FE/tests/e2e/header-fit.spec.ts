import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// UI-017: the shared learning header keeps every control on one line (no wrapped labels) at every width from 761px,
// with S/M/L text, for guests and signed-in learners, in English and Vietnamese.
const prefs = (page: Page, size: string, locale: string) => page.addInitScript(value => {
  localStorage.setItem("theme", "light"); localStorage.setItem("tenglish-locale", value.locale); localStorage.setItem("tenglish-text-size", value.size);
}, { size, locale });

/** Header text that wraps onto a second line, controls that overflow the header, and the header height. */
const measure = (page: Page) => page.evaluate(() => {
  const header = document.querySelector<HTMLElement>(".learning-header")!;
  // Each visible text run is measured on its own: a run whose line boxes sit at more than one height has wrapped.
  const wrapped: string[] = [];
  const walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent!.trim();
    const parent = node.parentElement!;
    if (!text || !parent.getClientRects().length || parent.closest("[class*=popover], [role=dialog], [role=listbox], .sr-only")) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0);
    const tops = rects.map(rect => rect.top).sort((a, b) => a - b);
    if (tops.length > 1 && tops.at(-1)! - tops[0] > rects[0].height / 2) wrapped.push(text.slice(0, 30));
  }
  const box = header.getBoundingClientRect();
  const outside = [...header.querySelectorAll<HTMLElement>("a, button, label")].filter(node => {
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && (rect.right > box.right + 1 || rect.left < box.left - 1);
  }).map(node => node.innerText.trim() || node.getAttribute("aria-label"));
  return { height: Math.round(box.height), wrapped: [...new Set(wrapped)], outside, overflow: document.documentElement.scrollWidth > innerWidth };
});

const widths = [761, 768, 820, 900, 1024, 1100, 1180, 1280, 1440];
for (const who of ["guest", "member"] as const) for (const locale of ["vi", "en", "es", "ja"]) {
  test(`header stays on one line from 761px (${who}, ${locale})`, async ({ page, context }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit width matrix");
    if (who === "member") await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    const failures: string[] = [];
    for (const size of ["S", "M", "L"]) {
      await prefs(page, size, locale);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${who === "guest" ? "guest" : "home"}/unit-words`);
        await expect(page.locator(".learning-header")).toBeVisible();
        const result = await measure(page);
        if (result.wrapped.length || result.outside.length || result.overflow || result.height > 72) console.log(`UI017 ${who} ${locale} ${size} ${width}: h=${result.height} wrapped=${JSON.stringify(result.wrapped)} outside=${JSON.stringify(result.outside)}`);
        if (result.wrapped.length || result.outside.length || result.overflow || result.height > 72) failures.push(`${size} ${width}px: h=${result.height} ${JSON.stringify(result)}`);
      }
    }
    expect(failures).toEqual([]);
  });
}

// UI-017-AC2/AC3: hidden labels keep each control's accessible name; axe is clean in light and dark at the tightest states.
test("controls keep their names when labels give way, and the header passes axe", async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "Explicit width matrix");
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  for (const theme of ["light", "dark"]) {
    await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("tenglish-text-size", "L"); }, theme);
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto("/guest/unit-words");
    const header = page.locator(".learning-header");
    await expect(header.getByRole("link", { name: "Đăng nhập tài khoản" })).toBeVisible();
    await expect(header.getByRole("button", { name: "Tính năng" })).toBeVisible();
    await expect(header.getByRole("link", { name: /Tiny Steps/ })).toBeVisible();
    await expect(header.getByRole("button", { name: /tra từ nhanh/i })).toBeVisible();
    const box = (await header.getByRole("link", { name: "Đăng nhập tài khoản" }).boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
    expect((await new AxeBuilder({ page }).include(".learning-header").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  }
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/home/unit-words");
  await expect(page.locator(".learning-header").getByRole("link", { name: "Tiến độ" })).toBeVisible();
  expect((await new AxeBuilder({ page }).include(".learning-header").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
});

// Review captures (UI-017-V2), written only when UI017_EVIDENCE names a run directory.
test("review captures of the header", async ({ page, context }, info) => {
  const run = process.env.UI017_EVIDENCE;
  test.skip(!run || info.project.name !== "desktop", "Set UI017_EVIDENCE to capture review screenshots");
  const { mkdirSync } = await import("node:fs"); const { resolve } = await import("node:path");
  const dir = resolve(process.cwd(), "../docs/reviews/evidence/ui-017", run!); mkdirSync(dir, { recursive: true });
  for (const who of ["guest", "member"]) {
    if (who === "member") await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    for (const theme of ["light", "dark"]) for (const size of ["S", "M", "L"]) for (const width of [768, 1024, 1280, 1440]) {
      await page.addInitScript(value => { localStorage.setItem("theme", value.theme); localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("tenglish-text-size", value.size); }, { theme, size });
      await page.setViewportSize({ width, height: 400 });
      await page.goto(`/${who === "guest" ? "guest" : "home"}/unit-words`);
      await expect(page.locator(".learning-header")).toBeVisible();
      await page.locator(".learning-header").screenshot({ path: resolve(dir, `${who}-${width}-${theme}-${size}.png`) });
    }
  }
});
