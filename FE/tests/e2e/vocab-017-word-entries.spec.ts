import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";

// VOCAB-017: extended entries beyond the A1 pilot, one level per pass (A2 first).
// Run with VOCAB017_RUN=<run-id>; images land in docs/reviews/evidence/VOCAB-017/<run-id>/ for the user review (V2).
const run = process.env.VOCAB017_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/VOCAB-017", run);
// A word whose row was corrected (patient: noun, plus its adjective use) and one with three parts of speech (last).
const cases = [
  { set: "a2-body-health-1", word: "patient", rowPos: "danh từ", other: ["tính từ"], example: "Hãy kiên nhẫn với các học sinh mới." },
  { set: "a2-quantity-1", word: "last", rowPos: "tính từ", other: ["động từ", "trạng từ"], example: "Cuộc họp kéo dài hai tiếng." },
];

for (const theme of ["light", "dark"] as const) for (const size of ["md", "lg"] as const) test(`VOCAB-017 A2 extended entry ${theme} ${size}`, async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "Widths are set explicitly; one project is enough.");
  test.setTimeout(120_000);
  mkdirSync(out, { recursive: true });
  await page.addInitScript(([value, text]) => {
    localStorage.setItem("theme", value);
    localStorage.setItem("tenglish-text-size", text);
  }, [theme, size]);
  await page.route("**/api/v1/me/word-sets/learned?**", route => route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" },
    json: new URL(route.request().url()).searchParams.has("set") ? { setId: new URL(route.request().url()).searchParams.get("set"), words: [] } : { level: "a2", counts: {} } }));
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  for (const width of [375, 768, 1280]) for (const item of cases) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await page.goto(`/home/word-sets?set=${item.set}`);
    await expect(page.getByRole("heading", { level: 1, name: /A2 · .* · Bộ 1/ })).toBeVisible();
    const row = page.getByRole("listitem").filter({ has: page.getByRole("checkbox", { name: `Đánh dấu đã học: ${item.word}` }) });
    await expect(row.getByText(item.rowPos, { exact: true })).toBeVisible();
    const toggle = row.getByRole("button", { name: `Xem định nghĩa: ${item.word}` });
    await toggle.click();
    await expect(row.getByRole("heading", { level: 3, name: "Các cách dùng khác" })).toBeVisible();
    for (const pos of item.other) await expect(row.getByRole("heading", { level: 4, name: pos })).toBeVisible();
    await expect(row.getByText(item.example)).toBeVisible();
    await expect(row.getByText(/Phần mở rộng .* tự biên soạn · Chờ duyệt/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow ${item.word} ${width}`).toBe(true);
    expect((await new AxeBuilder({ page }).include("#learning-main").withTags(["wcag2a", "wcag2aa"]).analyze()).violations, `axe ${item.word} ${width}`).toEqual([]);
    for (const control of await page.locator("#learning-main button:visible").all()) {
      const box = await control.boundingBox();
      if (box) expect(Math.min(box.width, box.height), `target ${await control.textContent()} ${width}`).toBeGreaterThanOrEqual(44);
    }
    await row.scrollIntoViewIfNeeded();
    await row.screenshot({ path: resolve(out, `${item.word}-${width}-${theme}-${size}.png`) });
    // Keyboard: the toggle closes the entry again and keeps focus.
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
  }
});
