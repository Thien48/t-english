import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readingLessons } from "@/features/reading/catalog";
import { listeningLessons } from "@/features/listening/catalog";
import { arrangeOptions, readingPassages } from "@/features/japanese/minna-reading";
import { missedReviewCopy } from "@/i18n/missed-review";
import { showReadingSection } from "./listening-sections";
import { goToStep } from "./lesson-steps";

// REVIEW-001: a wrong pick in a Reading practice lesson is reported once; due missed questions lead from the English home
// to a due-only session that shows the per-option feedback and schedules by the server (synthetic API).
const t = missedReviewCopy.vi;
const lesson = readingLessons.find(candidate => candidate.id === "morning-at-the-cafe")!;
const readingKey = `reading:${lesson.id}:${lesson.questions[0].id}`;
const listening = listeningLessons[0];
const listeningKey = `listening:${listening.id}:${listening.questions[0].id}`;

async function setup(page: Page, theme = "light") {
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
}
async function submitReading(page: Page, root: "/home" | "/guest", wrongFirst: boolean) {
  await page.goto(`${root}/reading`);
  await page.getByRole("button", { name: /Bắt đầu đọc: A morning/ }).click();
  await showReadingSection(page, "questions");
  const question = lesson.questions[0];
  const wrong = question.options.find((_, index) => index !== question.correctIndex)!;
  for (const [index, current] of lesson.questions.entries()) {
    await goToStep(page, index + 1);
    const answer = index === 0 && wrongFirst ? wrong : current.options[current.correctIndex];
    await page.getByRole("radio", { name: answer, exact: true }).check();
  }
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await expect(page.getByRole("heading", { name: /^Kết quả/, level: 2 })).toBeFocused();
}

test("a signed-in wrong pick is reported once, a right finish reports nothing", async ({ page, context, progress }) => {
  await setup(page);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await submitReading(page, "/home", false);
  await page.waitForTimeout(300);
  expect(progress.missed.reports).toEqual([]);
  await page.getByRole("button", { name: "Luyện lại" }).click();
  for (const [index, current] of lesson.questions.entries()) {
    await goToStep(page, index + 1);
    const wrong = current.options.find((_, option) => option !== current.correctIndex)!;
    await page.getByRole("radio", { name: index === 0 ? wrong : current.options[current.correctIndex], exact: true }).check();
  }
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await expect.poll(() => progress.missed.reports).toEqual([readingKey]);
});

test("a guest wrong pick sends nothing", async ({ page, progress }) => {
  await setup(page);
  await submitReading(page, "/guest", true);
  await page.waitForTimeout(400);
  expect(progress.missed.reports).toEqual([]);
});

for (const theme of ["light", "dark"]) test(`the home link leads to a due-only missed-question session (${theme})`, async ({ page, context, progress }) => {
  await setup(page, theme);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  progress.missed.due = [readingKey, listeningKey, "reading:removed-lesson:removed-question"];
  progress.missed.kept = 6;
  await page.goto("/home/english");
  const link = page.getByRole("link", { name: t.home(3) });
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/home\/vocabulary$/);
  const dialog = page.getByRole("dialog", { name: t.title });
  await expect(dialog).toBeVisible();
  // The removed question is dropped and cleaned up on the server; the two real ones stay.
  await expect.poll(() => progress.missed.removed).toEqual(["reading:removed-lesson:removed-question"]);

  const first = lesson.questions[0];
  await expect(dialog.getByRole("heading", { level: 3, name: first.prompt })).toBeVisible();
  await expect(dialog.getByRole("button", { name: t.check })).toBeDisabled();
  await dialog.getByRole("radio", { name: first.options.find((_, index) => index !== first.correctIndex)!, exact: true }).check();
  await dialog.getByRole("button", { name: t.check }).click();
  await expect(dialog.getByRole("region", { name: t.incorrect })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).include("dialog[open]").analyze()).violations).toEqual([]);
  const again = dialog.getByRole("button", { name: new RegExp(t.nextAgain) });
  expect((await again.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await again.click();

  const second = listening.questions[0];
  await expect(dialog.getByRole("heading", { level: 3, name: second.prompt })).toBeVisible();
  await dialog.getByRole("radio", { name: second.options[second.correctIndex], exact: true }).check();
  await dialog.getByRole("button", { name: t.check }).click();
  await expect(dialog.getByRole("region", { name: t.correct })).toBeVisible();
  for (const rating of ["Khó", "Vừa", "Dễ"]) expect((await dialog.getByRole("button", { name: new RegExp(`^${rating}`) }).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await dialog.getByRole("button", { name: /^Vừa/ }).click();
  await expect(dialog.getByRole("heading", { level: 3, name: t.done })).toBeVisible();
  expect(progress.missed.ratings).toEqual([{ itemKey: readingKey, rating: "again" }, { itemKey: listeningKey, rating: "good" }]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("nothing due leaves the English home without a missed-question link", async ({ page, context }) => {
  await setup(page);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/english");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /câu sai cần ôn/ })).toHaveCount(0);
});

// Japanese comprehension grades each answer at once; a wrong pick is reported, and the review card shows furigana and Vietnamese notes.
const minna = readingPassages.find(passage => passage.lesson === 1)!;
const shown = arrangeOptions(minna.questions[0], 1, 0);
const japaneseKey = "japanese:minna-reading-1:q1";

test("a signed-in wrong Japanese reading answer is reported once", async ({ page, context, progress }) => {
  await setup(page);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/japanese-reading");
  const first = page.locator("main section").filter({ has: page.locator(":scope > h3") }).first();
  await first.getByRole("button").nth((shown.answer + 1) % shown.options.length).click();
  await expect.poll(() => progress.missed.reports).toEqual([japaneseKey]);
  await page.waitForTimeout(300);
  expect(progress.missed.reports).toEqual([japaneseKey]);
});

test("a right Japanese reading answer reports nothing", async ({ page, context, progress }) => {
  await setup(page);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/japanese-reading");
  const first = page.locator("main section").filter({ has: page.locator(":scope > h3") }).first();
  await first.getByRole("button").nth(shown.answer).click();
  await page.waitForTimeout(400);
  expect(progress.missed.reports).toEqual([]);
});

for (const theme of ["light", "dark"]) test(`a Japanese missed question is re-asked with furigana text and Vietnamese feedback (${theme})`, async ({ page, context, progress }) => {
  await setup(page, theme);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  progress.missed.due = [japaneseKey];
  progress.missed.kept = 1;
  await page.goto("/home/vocabulary?missed=due");
  const dialog = page.getByRole("dialog", { name: t.title });
  await expect(dialog.getByTestId("missed-question")).toBeVisible();
  await dialog.getByText(t.showText).click();
  await expect(dialog.locator("details ruby").first()).toBeVisible();
  await dialog.getByRole("radio").nth((shown.answer + 1) % shown.options.length).check();
  await dialog.getByRole("button", { name: t.check }).click();
  await expect(dialog.getByRole("region", { name: t.incorrect })).toBeVisible();
  await expect(dialog.locator("[role=region] [lang=vi]").first()).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).include("dialog[open]").analyze()).violations).toEqual([]);
  await dialog.getByRole("button", { name: new RegExp(t.nextAgain) }).click();
  await expect.poll(() => progress.missed.ratings).toEqual([{ itemKey: japaneseKey, rating: "again" }]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
