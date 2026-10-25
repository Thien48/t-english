import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

test("reading remains protected", async ({ page }) => {
  await page.goto("/home/reading");
  await expect(page).toHaveURL(/\/login$/);
});

test("read, review and retry without submitting learning records", async ({ page, context, progress }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/reading");
  await page.getByRole("button", { name: /Bắt đầu đọc: A morning/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.getByText("Xem bản dịch tham khảo", { exact: true }).click();
  const check = page.getByRole("button", { name: "Kiểm tra đáp án" });
  await expect(check).toBeDisabled();
  await page.getByRole("radio", { name: "A cup of tea", exact: true }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("radio", { name: "At nine o’clock", exact: true }).focus();
  await page.keyboard.press("ArrowDown");
  await page.getByRole("radio", { name: "To look for birds", exact: true }).check();
  await check.click();
  await expect(page.getByRole("heading", { name: "Kết quả lượt luyện: 3/3" })).toBeFocused();
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="reading-lesson-title"]').analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("reading-light.png"), fullPage: true });
  await page.getByRole("button", { name: "Luyện lại" }).click();
  await expect(check).toBeDisabled();
  await expect(page.getByRole("radio", { name: "A cup of tea", exact: true })).not.toBeChecked();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Đọc một chút, hiểu nhiều hơn" })).toBeVisible();
  expect(progress.requests.filter(request => request.method !== "GET")).toEqual([]);
});

for (const locale of ["en", "es"] as const) test(`reading support works in ${locale} and dark mode`, async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("tenglish-locale", value); localStorage.setItem("theme", "dark"); }, locale);
  await page.goto("/home/reading");
  await page.getByRole("radio", { name: "A2", exact: true }).check();
  await expect(page.getByRole("button", { name: /A morning at the café/ })).toHaveCount(0);
  await page.getByRole("button", { name: /A different way to travel/ }).click();
  await page.getByText(locale === "en" ? "View summary" : "Ver traducción de referencia", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "en");
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="reading-lesson-title"]').analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("reading-dark.png"), fullPage: true });
});
