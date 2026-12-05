import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";

// UI-014 visual review of the word-set detail and practice views. Run with UI014_RUN=<run-id>;
// images land in docs/reviews/evidence/UI-014/<run-id>/ (outside test-results).
const run = process.env.UI014_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/UI-014", run);
const widths = [390, 768, 1280, 1440];

for (const theme of ["light", "dark"] as const) test(`UI-014 word-set capture ${theme}`, async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "Widths are set explicitly; one project is enough.");
  test.setTimeout(180_000);
  mkdirSync(out, { recursive: true });
  await page.addInitScript(value => {
    localStorage.setItem("theme", value);
    localStorage.setItem("tenglish.wordSets", JSON.stringify({ version: 2, level: "b1", progress: { "b1-home-food-2": { hard: true } }, learned: {} }));
  }, theme);
  // VOCAB-012: signed-in learned words come from the owner API.
  await page.route("**/api/v1/me/word-sets/learned?**", route => route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" },
    json: new URL(route.request().url()).searchParams.has("set") ? { setId: "b1-home-food-2", words: ["boot", "sand", "wrap"] } : { level: "b1", counts: { "b1-home-food-2": 3 } } }));
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await page.goto("/home/word-sets?set=b1-home-food-2");
    const title = page.getByRole("heading", { level: 1, name: /B1 · .* · Bộ 2/ });
    await expect(title).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `detail overflow ${width}`).toBe(true);
    expect((await new AxeBuilder({ page }).include("#learning-main").withTags(["wcag2a", "wcag2aa"]).analyze()).violations, `detail axe ${width}`).toEqual([]);
    for (const control of await page.locator("#learning-main button:visible").all()) {
      const box = await control.boundingBox();
      if (box) expect(Math.min(box.width, box.height), `target ${await control.textContent()} ${width}`).toBeGreaterThanOrEqual(44);
    }
    await page.screenshot({ path: resolve(out, `detail-${width}-${theme}.png`) });
    await page.screenshot({ path: resolve(out, `detail-full-${width}-${theme}.png`), fullPage: true });
    await expect(page.getByRole("progressbar", { name: "Tiến độ của bạn" })).toHaveAttribute("aria-valuetext", /^3 \/ \d+ từ$/);
    await page.getByRole("button", { name: "Xem định nghĩa: boot" }).click();
    // VOCAB-013: the expanded row carries the Tatoeba example with its source link.
    await expect(page.getByRole("link", { name: /Nguồn câu ví dụ trên Tatoeba #\d+/ })).toBeVisible();
    // VOCAB-014: a sentence written for this app is labelled instead of linked (one row is open at a time).
    await page.getByRole("button", { name: "Xem định nghĩa: wrap" }).click();
    await expect(page.getByText("Câu ví dụ tự biên soạn").filter({ visible: true })).toBeVisible();
    await expect(page.getByRole("link", { name: /Nguồn câu ví dụ trên Tatoeba #\d+/ })).toHaveCount(0);
    expect((await new AxeBuilder({ page }).include("#learning-main").withTags(["wcag2a", "wcag2aa"]).analyze()).violations, `example axe ${width}`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `example overflow ${width}`).toBe(true);
    await page.getByRole("button", { name: "Xem định nghĩa: boot" }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: resolve(out, `example-${width}-${theme}.png`) });
    await page.getByRole("button", { name: "Trang 2" }).click();
    await expect(page.getByRole("button", { name: "Trang 2" })).toHaveAttribute("aria-current", "page");
    await page.getByRole("button", { name: "Trang 2" }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: resolve(out, `detail-page2-${width}-${theme}.png`) });
    await page.getByRole("tab", { name: "Thống kê" }).click();
    expect((await new AxeBuilder({ page }).include("#learning-main").withTags(["wcag2a", "wcag2aa"]).analyze()).violations, `stats axe ${width}`).toEqual([]);
    await page.screenshot({ path: resolve(out, `stats-${width}-${theme}.png`) });
    await page.getByRole("tab", { name: "Danh sách từ" }).click();

    await page.getByRole("button", { name: /Luyện tập Dễ/ }).click();
    await expect(page.getByRole("heading", { level: 2 })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `practice overflow ${width}`).toBe(true);
    await page.screenshot({ path: resolve(out, `practice-${width}-${theme}.png`) });
  }
});
