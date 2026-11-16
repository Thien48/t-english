import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { toeicReadingLessons } from "@/features/reading/toeic-lessons";
import { readingToeicCopy } from "@/i18n/reading-toeic";
import { readingWordCopy } from "@/i18n/reading-words";

const t = readingWordCopy.vi;
test("selection tooltip translates beside the text and the example sentence reveals its meaning", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.route("**/api/v1/dictionary?**", async route => { await new Promise(resolve => setTimeout(resolve, 300)); await route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" }, json: { term: "announced", ipa: "/əˈnaʊnst/", meaningEn: "made known", meaningVi: "đã thông báo", meaningEs: "anunciado", example: "", sourceTitle: "Dictionary API", sourceUrl: "https://dictionaryapi.dev/", licenseName: "", licenseUrl: "", translationSource: "MyMemory", partial: false, searchedTerm: "announced", resolvedTerm: "announced", exampleTranslation: "", partOfSpeech: "verb" } }); });
  await page.goto("/home/reading"); await page.getByRole("radio", { name: readingToeicCopy.vi.toeic, exact: true }).check();
  const lesson = toeicReadingLessons[0]; await page.getByRole("button", { name: `Bắt đầu đọc: ${lesson.title}`, exact: true }).click();
  // Select "announced" in the first paragraph.
  await page.locator("[data-reading-passage] p").nth(1).evaluate(element => {
    const text = element.firstChild!; const range = document.createRange(); range.setStart(text, 3); range.setEnd(text, 12);
    const selection = window.getSelection()!; selection.removeAllRanges(); selection.addRange(range);
  });
  const tip = page.getByRole("group", { name: /announced/ }); await expect(tip).toBeVisible();
  const word = await page.locator("[data-reading-passage] p").nth(1).boundingBox(), box = (await tip.boundingBox())!;
  expect(box.y).toBeGreaterThan(word!.y); expect(box.y).toBeLessThan(word!.y + word!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await tip.getByRole("button", { name: t.translate }).click();
  await expect(tip.getByRole("button", { name: t.loading })).toBeDisabled();
  await expect(tip.getByText("đã thông báo", { exact: true }).first()).toBeVisible();
  expect((await new AxeBuilder({ page }).include("[data-reading-passage]").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  if (testInfo.project.name === "mobile") await page.screenshot({ path: testInfo.outputPath("selection-tooltip.png") });
  await page.keyboard.press("Escape").catch(() => {}); await tip.getByRole("button", { name: t.closeTip }).click(); await expect(tip).toHaveCount(0);
  await page.getByRole("button", { name: "fragile" }).click();
  const sentence = page.getByRole("button", { name: "Personal items that are fragile should be taken home." });
  await sentence.click(); await expect(page.getByText("Đồ cá nhân dễ vỡ nên được mang về nhà.")).toBeVisible();
  expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  if (testInfo.project.name === "mobile") await page.screenshot({ path: testInfo.outputPath("example-bubble.png") });
});
