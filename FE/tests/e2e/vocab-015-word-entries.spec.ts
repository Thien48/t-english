import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";

// VOCAB-015: the part of speech on a word row and the extended entry under an expanded row (A1 pilot).
// Run with VOCAB015_RUN=<run-id>; images land in docs/reviews/evidence/VOCAB-015/<run-id>/ for the user review (V2).
const run = process.env.VOCAB015_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/VOCAB-015", run);
const set = "a1-pronouns-1";

for (const theme of ["light", "dark"] as const) for (const size of ["md", "lg"] as const) test(`VOCAB-015 extended entry ${theme} ${size}`, async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "Widths are set explicitly; one project is enough.");
  test.setTimeout(120_000);
  mkdirSync(out, { recursive: true });
  await page.addInitScript(([value, text]) => {
    localStorage.setItem("theme", value);
    localStorage.setItem("tenglish-text-size", text);
  }, [theme, size]);
  await page.route("**/api/v1/me/word-sets/learned?**", route => route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" },
    json: new URL(route.request().url()).searchParams.has("set") ? { setId: new URL(route.request().url()).searchParams.get("set"), words: [] } : { level: "a1", counts: {} } }));
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await page.goto(`/home/word-sets?set=${set}`);
    await expect(page.getByRole("heading", { level: 1, name: /A1 · .* · Bộ 1/ })).toBeVisible();
    const row = page.getByRole("listitem").filter({ has: page.getByRole("checkbox", { name: "Đánh dấu đã học: that" }) });
    await expect(row.getByText("từ hạn định", { exact: true })).toBeVisible();
    await row.getByRole("button", { name: "Xem định nghĩa: that" }).click();
    await expect(row.getByRole("heading", { level: 3, name: "Các cách dùng khác" })).toBeVisible();
    await expect(row.getByRole("heading", { level: 4, name: "liên từ" })).toBeVisible();
    await expect(row.getByText("Tôi biết rằng bạn đang bận.")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow ${width}`).toBe(true);
    expect((await new AxeBuilder({ page }).include("#learning-main").withTags(["wcag2a", "wcag2aa"]).analyze()).violations, `axe ${width}`).toEqual([]);
    for (const control of await page.locator("#learning-main button:visible").all()) {
      const box = await control.boundingBox();
      if (box) expect(Math.min(box.width, box.height), `target ${await control.textContent()} ${width}`).toBeGreaterThanOrEqual(44);
    }
    await row.scrollIntoViewIfNeeded();
    await row.screenshot({ path: resolve(out, `that-${width}-${theme}-${size}.png`) });
    // Keyboard: the toggle closes the entry again and keeps focus.
    const toggle = row.getByRole("button", { name: "Xem định nghĩa: that" });
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();

    // A word with three parts of speech and its synonyms, opposites and phrases.
    await page.goto("/home/word-sets?set=a1-places-travel-1");
    await page.getByRole("button", { name: "Xem tất cả" }).click();
    const light = page.getByRole("listitem").filter({ has: page.getByRole("checkbox", { name: "Đánh dấu đã học: light" }) });
    await expect(light.getByText("tính từ", { exact: true })).toBeVisible();
    await light.getByRole("button", { name: "Xem định nghĩa: light" }).click();
    await expect(light.getByRole("heading", { level: 4, name: "động từ" })).toBeVisible();
    await expect(light.getByText("Trái nghĩa").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `light overflow ${width}`).toBe(true);
    expect((await new AxeBuilder({ page }).include("#learning-main").withTags(["wcag2a", "wcag2aa"]).analyze()).violations, `light axe ${width}`).toEqual([]);
    await light.scrollIntoViewIfNeeded();
    await light.screenshot({ path: resolve(out, `light-${width}-${theme}-${size}.png`) });
  }
});
