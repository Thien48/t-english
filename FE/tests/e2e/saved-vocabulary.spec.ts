import { test, expect } from "./fixtures";
import { chooseLocale } from "./preferences-helpers";
import { readingWordCopy } from "@/i18n/reading-words";

test("vocabulary page keeps only the personal reading notebook", async ({ page, context, progress }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/vocabulary");

  for (const [locale, title] of [["vi", "Từ vựng"], ["en", "Vocabulary"], ["es", "Vocabulario"]] as const) {
    await chooseLocale(page, locale);
    await expect(page.getByRole("region", { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: title, exact: true })).toHaveAttribute("lang", locale);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.getByText(readingWordCopy[locale].empty, { exact: true })).toBeVisible();
  }

  await expect(page.getByLabel("Vocabulary ID")).toHaveCount(0);
  await expect(page.getByText("Mã từ vựng", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Không thể tải từ vựng đã lưu.", { exact: true })).toHaveCount(0);
  expect(progress.requests.some(request => request.path.includes("saved-vocabulary"))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
