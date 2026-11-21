import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { showReadingSection } from "./listening-sections";
import { goToStep } from "./lesson-steps";

// PROGRESS-005: finishing a static lesson asks for a completion-only streak credit when signed in; guests send
// nothing and see a sign-in hint. The score stays in the browser.
async function finishMorningReading(page: Page, root: "/home" | "/guest") {
  await page.goto(`${root}/reading`);
  await page.getByRole("button", { name: /Bắt đầu đọc: A morning/ }).click();
  await showReadingSection(page, "questions");
  for (const [index, answer] of ["A cup of tea", "At nine o’clock", "To look for birds"].entries()) {
    await goToStep(page, index + 1);
    await page.getByRole("radio", { name: answer, exact: true }).check();
  }
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await expect(page.getByRole("heading", { name: /^Kết quả/, level: 2 })).toBeFocused();
}

test("a signed-in finish sends one completion-only credit and no score", async ({ page, context, progress }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await finishMorningReading(page, "/home");
  await expect.poll(() => progress.lessonCredits).toEqual([{ lessonKey: "reading:morning-at-the-cafe" }]);
  await expect(page.getByRole("link", { name: /Đăng nhập để tính/ })).toHaveCount(0);
  // Retrying and finishing again in the same page view does not send a second credit.
  await page.getByRole("button", { name: "Luyện lại" }).click();
  for (const [index, answer] of ["A cup of tea", "At nine o’clock", "To look for birds"].entries()) {
    await goToStep(page, index + 1);
    await page.getByRole("radio", { name: answer, exact: true }).check();
  }
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await page.waitForTimeout(300);
  expect(progress.lessonCredits).toHaveLength(1);
  expect(progress.requests.filter(request => request.method !== "GET")).toEqual([]);
});

for (const theme of ["light", "dark"] as const) test(`a guest finish records nothing and shows the sign-in hint (${theme})`, async ({ page, progress }) => {
  await page.addInitScript(value => localStorage.setItem("theme", value), theme);
  await finishMorningReading(page, "/guest");
  const hint = page.getByRole("link", { name: "Đăng nhập để tính bài này vào chuỗi ngày học" });
  await expect(hint).toBeVisible();
  await expect(hint).toHaveAttribute("href", "/login");
  const box = (await hint.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).include('section[aria-labelledby="reading-lesson-title"]').analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(progress.lessonCredits).toEqual([]);
});
