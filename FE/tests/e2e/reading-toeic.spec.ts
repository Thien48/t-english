import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { toeicReadingLessons } from "@/features/reading/toeic-lessons";
import { readingToeicCopy } from "@/i18n/reading-toeic";
import { showReadingSection } from "./listening-sections";
import { goToStep } from "./lesson-steps";

const x = readingToeicCopy.vi;
test("TOEIC-style Part 7 set: switch, read, answer A–D and review without saving", async ({ page, context, progress }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/reading"); await page.getByRole("radio", { name: x.toeic, exact: true }).check();
  await expect(page.getByRole("heading", { name: x.toeicTitle })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Bắt đầu đọc:/ })).toHaveCount(toeicReadingLessons.length);
  const lesson = toeicReadingLessons[3];
  await page.getByRole("button", { name: `Bắt đầu đọc: ${lesson.title}`, exact: true }).click();
  await expect(page.getByText(lesson.heading![0], { exact: true })).toBeVisible();
  await showReadingSection(page, "questions");
  for (const [index, question] of lesson.questions.entries()) {
    await goToStep(page, index + 1);
    const group = page.getByRole("group", { name: `${index + 1}. ${question.prompt}`, exact: true });
    await expect(group.getByRole("radio")).toHaveCount(4);
    await group.getByRole("radio", { name: `(${"ABCD"[question.correctIndex]}) ${question.options[question.correctIndex]}`, exact: true }).check();
  }
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await expect(page.getByRole("heading", { name: `Kết quả lượt luyện: ${lesson.questions.length}/${lesson.questions.length}` })).toBeFocused();
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="reading-lesson-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(progress.requests.filter(request => request.method !== "GET")).toEqual([]);
  if (testInfo.project.name === "mobile") {
    await showReadingSection(page, "passage"); await expect(page.getByRole("radio")).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: testInfo.outputPath("toeic-phone-passage.png") });
  }
});
test("reading library filters stay under the header while scrolling", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/reading"); const chip = page.getByRole("radio", { name: x.toeic, exact: true });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await expect(chip).toBeInViewport();
  const header = await page.locator(".learning-header").boundingBox(), box = await page.getByRole("group", { name: x.collection }).boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 1);
});
test("IELTS-style set shows TFNG and lettered multiple choice", async ({ page, context }) => {
  const { ieltsReadingLessons } = await import("@/features/reading/ielts-lessons");
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/reading"); await page.getByRole("radio", { name: x.ielts, exact: true }).check();
  await expect(page.getByRole("heading", { name: x.ieltsTitle })).toBeVisible();
  const lesson = ieltsReadingLessons[0]; await page.getByRole("button", { name: `Bắt đầu đọc: ${lesson.title}`, exact: true }).click();
  await showReadingSection(page, "questions");
  for (const [index, question] of lesson.questions.entries()) { await goToStep(page, index + 1); await page.getByRole("group", { name: `${index + 1}. ${question.prompt}`, exact: true }).getByRole("radio").nth(question.correctIndex).check(); }
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await expect(page.getByRole("heading", { name: `Kết quả lượt luyện: ${lesson.questions.length}/${lesson.questions.length}` })).toBeFocused();
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="reading-lesson-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
});
