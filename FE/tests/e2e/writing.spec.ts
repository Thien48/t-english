import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writingCopy } from "@/i18n/writing";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { writingLessons } from "@/features/writing/lessons";

// WRITING-001: word order, Vietnamese-to-English translation and dictation with rule-based, session-only checking.
const t = writingCopy.vi, s = lessonStepsCopy.vi;
const PHONE = { width: 375, height: 667 };
type Spoken = typeof window & { __spoken?: { text: string; rate: number }[] };

/** Preferences plus a speech stub that records each utterance and ends it at once. */
async function prepare(page: Page, theme = "light", locale = "vi") {
  await page.addInitScript(({ theme, locale }) => {
    // Only fill missing preferences, so a test can switch them and reload.
    if (!localStorage.getItem("theme")) localStorage.setItem("theme", theme);
    if (!localStorage.getItem("tenglish-locale")) localStorage.setItem("tenglish-locale", locale);
    class Utterance {
      text: string; lang = ""; rate = 1; voice = null;
      onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null;
      constructor(text: string) { this.text = text; }
    }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
      getVoices: () => [], cancel() {},
      speak(value: Utterance) {
        const spoken = window as typeof window & { __spoken?: { text: string; rate: number }[] };
        (spoken.__spoken ??= []).push({ text: value.text, rate: value.rate });
        setTimeout(() => { value.onstart?.(); setTimeout(() => value.onend?.(), 50); }, 10);
      },
    } });
  }, { theme, locale });
}
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).include("#learning-main").analyze();
  expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(" ")).join(", ")}`)).toEqual([]);
}
const bar = (page: Page) => page.getByRole("group", { name: s.actions });
const tile = (page: Page, word: string) => page.getByRole("button", { name: t.addWord(word), exact: true });

for (const theme of ["light", "dark"]) test(`guest writing journey covers all three task types (${theme})`, async ({ page }) => {
  await prepare(page, theme);
  await page.goto("/guest/writing");
  await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeVisible();
  await axe(page);
  await page.getByRole("button", { name: `${t.start}: ${writingLessons[1].title.vi}` }).click();
  await expect(page.getByRole("heading", { level: 1, name: writingLessons[1].title.vi })).toBeVisible();

  // W01 word order: a wrong order gets a word-order hint, then the fix is accepted.
  for (const word of ["get", "I", "up", "at", "seven"]) await tile(page, word).click();
  await bar(page).getByRole("button", { name: t.check }).click();
  await expect(page.getByRole("heading", { level: 2, name: t.incorrect })).toBeFocused();
  await expect(page.getByText(t.issue({ kind: "word-order" }))).toBeVisible();
  await axe(page);
  await bar(page).getByRole("button", { name: t.tryAgain }).click();
  await page.getByRole("button", { name: t.clear }).click();
  for (const word of ["I", "get", "up", "at", "seven"]) await tile(page, word).click();
  await bar(page).getByRole("button", { name: t.check }).click();
  await expect(page.getByRole("heading", { level: 2, name: t.correct })).toBeFocused();
  await bar(page).getByRole("button", { name: t.next }).click();
  await bar(page).getByRole("button", { name: t.skip }).click();

  // W02 translation: an article mistake is named; contractions are accepted.
  await expect(page.getByText("Có một quả táo trên bàn.")).toBeVisible();
  await page.getByRole("textbox", { name: t.answer }).fill("There is a apple on the table");
  await bar(page).getByRole("button", { name: t.check }).click();
  await expect(page.getByText(t.issue({ kind: "article", expected: "an", found: "a" }))).toBeVisible();
  await expect(page.getByText("There is an apple on the table.")).toBeVisible();
  await bar(page).getByRole("button", { name: t.tryAgain }).click();
  await page.getByRole("textbox", { name: t.answer }).fill("There's an apple on the table.");
  await bar(page).getByRole("button", { name: t.check }).click();
  await expect(page.getByRole("heading", { level: 2, name: t.correct })).toBeVisible();
  await bar(page).getByRole("button", { name: t.next }).click();

  await page.getByRole("textbox", { name: t.answer }).fill("She go to work by bus");
  await bar(page).getByRole("button", { name: t.check }).click();
  await expect(page.getByText(t.issue({ kind: "verb-form", expected: "goes", found: "go" }))).toBeVisible();
  await bar(page).getByRole("button", { name: t.next }).click();

  // W03 dictation: normal and slow playback speak the first accepted form.
  await page.getByRole("button", { name: t.play, exact: true }).click();
  await page.getByRole("button", { name: t.playSlow }).click();
  await expect.poll(() => page.evaluate(() => (window as Spoken).__spoken)).toEqual([
    { text: "We have English on Monday.", rate: 0.9 }, { text: "We have English on Monday.", rate: 0.65 },
  ]);
  await page.getByRole("textbox", { name: t.answer }).fill("we have english on mondays");
  await bar(page).getByRole("button", { name: t.check }).click();
  await expect(page.getByRole("heading", { level: 2, name: t.correct })).toBeVisible();
  await bar(page).getByRole("button", { name: t.next }).click();
  await bar(page).getByRole("button", { name: t.skip }).click();

  const results = page.getByRole("heading", { level: 2, name: `${t.summary}: ${t.score(3, 6)}` });
  await expect(results).toBeFocused();
  await axe(page);
  await bar(page).getByRole("button", { name: t.retryMissed }).click();
  await expect(page.getByText(s.step(1, 3))).toBeVisible();
  // Session-only: leaving the lesson forgets the results; nothing was sent (the fixture fails unexpected requests).
  await page.getByRole("button", { name: t.back }).click();
  await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeFocused();
});

test("signed-in learner reaches writing from the English home, filters by level and deep-links a lesson", async ({ page, context }) => {
  await prepare(page);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/english");
  // UI-011 AC1: the home no longer repeats the skill list, so go through the grouped sidebar (behind the menu on phones).
  const menu = page.locator(".mobile-menu-button");
  if (await menu.isVisible()) await menu.click();
  await page.locator('a[href="/home/writing"]:visible').first().click();
  await expect(page).toHaveURL(/\/home\/writing$/);
  for (const level of ["A0", "A1", "A2", "B1"]) {
    await page.locator("label", { hasText: new RegExp(`^${level}$`) }).click();
    await expect(page.getByRole("radio", { name: level })).toBeChecked();
    await expect(page.getByRole("button", { name: new RegExp(`^${t.start}:`) })).toHaveCount(1);
  }
  await page.goto("/home/writing?lesson=work-and-study");
  await expect(page.getByRole("heading", { level: 1, name: writingLessons[3].title.vi })).toBeVisible();
  await expect(page).toHaveURL(/\/home\/writing$/);
});

test("on a phone the task keeps its actions in the thumb zone", async ({ page }) => {
  await prepare(page);
  await page.setViewportSize(PHONE);
  await page.goto("/guest/writing?lesson=work-and-study");
  await expect(page.getByRole("heading", { level: 1, name: writingLessons[3].title.vi })).toBeVisible();
  const actions = page.locator("[data-lesson-action-bar]:visible").last();
  expect(await actions.evaluate(el => getComputedStyle(el).position)).toBe("fixed");
  const check = (await actions.getByRole("button", { name: t.check }).boundingBox())!;
  expect(check.height).toBeGreaterThanOrEqual(48);
  expect(check.y + check.height).toBeLessThanOrEqual(PHONE.height + 1);
  for (const word of ["I", "have", "lived", "in", "Hanoi", "for", "three", "years"]) await tile(page, word).click();
  await actions.getByRole("button", { name: t.check }).click();
  const feedback = page.getByRole("heading", { level: 2, name: t.correct });
  await expect(feedback).toBeFocused();
  // The whole feedback block (answer, accepted answer) sits above the fixed bar; the used word bank is hidden.
  await expect(page.getByRole("group", { name: t.tiles })).toHaveCount(0);
  const box = (await page.getByRole("region", { name: t.correct }).boundingBox())!, barBox = (await actions.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(barBox.y + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

// V2 review captures, written only when WRITING001_EVIDENCE names a run directory (desktop project drives all widths).
const evidenceRun = process.env.WRITING001_EVIDENCE;
test("review captures for widths, themes, text sizes and locales", async ({ page }, info) => {
  test.skip(!evidenceRun || info.project.name !== "desktop", "Set WRITING001_EVIDENCE to capture review screenshots");
  const { resolve } = await import("node:path");
  const dir = resolve(process.cwd(), "../docs/reviews/evidence/writing-001", evidenceRun!);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await prepare(page);
  const matrix = [
    ...["light", "dark"].flatMap(theme => [375, 768, 1440].map(width => ({ theme, width, size: "M", locale: "vi" as const }))),
    ...[375, 1440].map(width => ({ theme: "light", width, size: "L", locale: "vi" as const })),
    { theme: "light", width: 375, size: "S", locale: "vi" as const },
    ...(["en", "es", "ja"] as const).map(locale => ({ theme: "light", width: 375, size: "M", locale })),
  ];
  for (const { theme, width, size, locale } of matrix) {
    const copy = writingCopy[locale], steps = lessonStepsCopy[locale];
    const name = `${width}-${theme}-${size}-${locale}`;
    await page.setViewportSize({ width, height: width === 375 ? 667 : 900 });
    await page.goto("/guest/writing");
    await page.evaluate(({ theme, size, locale }) => {
      localStorage.setItem("theme", theme); localStorage.setItem("tenglish-text-size", size); localStorage.setItem("tenglish-locale", locale);
    }, { theme, size, locale });
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await page.screenshot({ path: resolve(dir, `${name}-library.png`) });
    await page.goto("/guest/writing?lesson=my-day");
    const actions = page.getByRole("group", { name: steps.actions });
    for (const word of ["get", "I", "up", "at", "seven"]) await page.getByRole("button", { name: copy.addWord(word), exact: true }).click();
    await page.screenshot({ path: resolve(dir, `${name}-order.png`) });
    await actions.getByRole("button", { name: copy.check }).click();
    await page.screenshot({ path: resolve(dir, `${name}-order-feedback.png`) });
    await actions.getByRole("button", { name: copy.next }).click();
    await actions.getByRole("button", { name: copy.skip }).click();
    await page.getByRole("textbox", { name: copy.answer }).fill("There is a apple on table");
    await actions.getByRole("button", { name: copy.check }).click();
    await page.screenshot({ path: resolve(dir, `${name}-translate-feedback.png`) });
    await actions.getByRole("button", { name: copy.next }).click();
    await actions.getByRole("button", { name: copy.skip }).click();
    await page.screenshot({ path: resolve(dir, `${name}-dictation.png`) });
    for (let index = 0; index < 2; index++) await actions.getByRole("button", { name: copy.skip }).click();
    await expect(page.getByRole("heading", { level: 2, name: new RegExp(copy.summary) })).toBeVisible();
    await page.screenshot({ path: resolve(dir, `${name}-results.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("on desktop the check button stays in view below the guest banner", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Desktop layout");
  await prepare(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/guest/writing?lesson=my-day");
  await bar(page).getByRole("button", { name: t.skip }).click();
  await bar(page).getByRole("button", { name: t.skip }).click();
  await page.getByRole("textbox", { name: t.answer }).fill("There is a apple on table");
  await bar(page).getByRole("button", { name: t.check }).click();
  const next = (await bar(page).getByRole("button", { name: t.next }).boundingBox())!;
  expect(next.y + next.height).toBeLessThanOrEqual(900);
});
