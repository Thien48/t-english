import { test, expect } from "./fixtures";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { Locator, Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readingToeicCopy } from "@/i18n/reading-toeic";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import { listeningLayoutCopy } from "@/i18n/listening-layout";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { speakingCopy } from "@/i18n/speaking";
import { gapFillCopy } from "@/i18n/gap-fill";
import { listeningCopy } from "@/i18n/listening";
import { ieltsReadingLessons } from "@/features/reading/ielts-lessons";
import { listeningLessons } from "@/features/listening/catalog";
import { toeicListeningSets } from "@/features/listening/toeic-listening";
import { speakingTopics } from "@/features/speaking/catalog";
import { revealDictionaryLauncher } from "./dictionary-launcher";

// UI-010 scroll economy, sticky layers and mobile actions (tenglish-ui-rules layout rules).
// Screenshots are written only when UI010_EVIDENCE names a run directory, so routine runs keep old evidence.
const evidenceRun = process.env.UI010_EVIDENCE;
const evidence = evidenceRun ? resolve(process.cwd(), "../docs/reviews/evidence/ui-010", evidenceRun) : undefined;
if (evidence) mkdirSync(evidence, { recursive: true });
const s = lessonStepsCopy.vi, layout = listeningLayoutCopy.vi, reading = readingToeicCopy.vi;
const PHONE = { width: 375, height: 667 }, DESKTOP = { width: 1440, height: 900 };

async function prefs(page: Page, theme = "light", size = "M") {
  await page.addInitScript(value => {
    localStorage.setItem("theme", value.theme); localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("tenglish-text-size", value.size);
  }, { theme, size });
}
const pageRatio = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
/** Heights of the visible sticky/fixed layers: shared header, lesson bar and fixed action bar. */
const chrome = (page: Page) => page.evaluate(() => {
  const height = (el: Element | null) => el && el.getClientRects().length ? el.getBoundingClientRect().height : 0;
  const bars = [...document.querySelectorAll("[data-lesson-action-bar]")].filter(el => el.getClientRects().length && getComputedStyle(el).position === "fixed");
  return { header: height(document.querySelector(".learning-header")), lesson: height(document.querySelector("[data-lesson-back-bar]")), action: Math.max(0, ...bars.map(el => el.getBoundingClientRect().height)) };
});
const actionBar = (page: Page) => page.locator("[data-lesson-action-bar]:visible").last();
async function shot(page: Page, name: string) { if (evidence) await page.screenshot({ path: resolve(evidence, `${name}.png`) }); }

/** The element lies between the sticky lesson bar and the fixed action bar. */
async function expectWithinBars(page: Page, element: Locator) {
  const rect = (await element.boundingBox())!;
  const top = (await page.locator("[data-lesson-back-bar]").boundingBox())!;
  const bar = (await actionBar(page).boundingBox())!;
  expect(rect.y).toBeGreaterThanOrEqual(top.y + top.height - 1);
  expect(rect.y + rect.height).toBeLessThanOrEqual(bar.y + 1);
}
/**
 * Phone contract: the current step (prompt and answer controls) fits between the sticky layers, and moving to
 * the next step neither scrolls the page nor leaves that area; sticky chrome ≤30%; the primary action is fixed
 * at the bottom edge, ≥48px tall; no horizontal overflow.
 */
async function expectPhoneStep(page: Page, stepSelector?: string) {
  if (stepSelector) {
    const step = page.locator(`${stepSelector}:visible`).first();
    await step.focus();
    await expectWithinBars(page, step);
    const next = actionBar(page).locator("[data-action=primary]", { hasText: s.next });
    if (await next.count()) {
      const before = await page.evaluate(() => scrollY);
      await next.click();
      const following = page.locator(`${stepSelector}:visible`).first();
      await expect(following).toBeFocused();
      await expectWithinBars(page, following);
      expect(Math.abs(await page.evaluate(() => scrollY) - before)).toBeLessThanOrEqual(2);
    }
  }
  const layers = await chrome(page);
  expect(layers.action).toBeGreaterThan(0);
  expect(layers.header + layers.lesson + layers.action).toBeLessThanOrEqual(PHONE.height * 0.3);
  const box = (await actionBar(page).boundingBox())!;
  expect(Math.abs(box.y + box.height - PHONE.height)).toBeLessThanOrEqual(1);
  const primary = actionBar(page).locator("[data-action=primary]");
  await expect(primary).toBeInViewport();
  expect((await primary.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
/** A focused control is never under the sticky lesson bar or the fixed action bar (WCAG 2.2 SC 2.4.11). */
async function expectFocusClear(page: Page, selector: string) {
  const target = page.locator(`${selector}:visible`).last();
  await target.focus();
  await expectWithinBars(page, target);
}
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).include("#learning-main").analyze();
  expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

async function openIeltsReading(page: Page, base: "guest" | "home" = "guest") {
  await page.goto(`/${base}/reading`);
  // The library is hydrated and its layout settled once the lesson cards exist; clicking earlier races hydration and the loading line.
  await expect(page.getByRole("button", { name: /^Bắt đầu đọc:/ }).first()).toBeVisible();
  await page.getByRole("radio", { name: reading.ielts }).check({ force: true });
  await page.getByRole("button", { name: `Bắt đầu đọc: ${ieltsReadingLessons[0].title}` }).click();
}
async function openListening(page: Page, base: "guest" | "home" = "guest") {
  await page.goto(`/${base}/listening`);
  await page.getByRole("button", { name: `Bắt đầu nghe: ${listeningLessons[0].title}` }).click();
  await page.getByRole("button", { name: /^Vào bài nghe$/ }).click();
}
const readingTabs = (page: Page) => page.getByRole("navigation", { name: reading.sections });
const questionsTab = (page: Page) => readingTabs(page).getByRole("button", { name: new RegExp(`^${reading.questions}`) });

for (const theme of ["light", "dark"]) test.describe(`phone 375x667 ${theme}`, () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize(PHONE); await prefs(page, theme); });

  test("reading steps stay in place and each tab keeps its scroll position", async ({ page }) => {
    await openIeltsReading(page);
    // The passage tab scrolls; remember a position, visit the questions and return.
    await page.evaluate(() => window.scrollTo({ top: 420, behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(400);
    const passageY = await page.evaluate(() => scrollY);
    // dispatchEvent avoids Playwright's own scroll-into-view of the sticky tab, which a real tap never causes.
    await questionsTab(page).dispatchEvent("click");
    await expect(page.getByText(s.step(1, ieltsReadingLessons[0].questions.length))).toBeVisible();
    await shot(page, `reading-step-375-${theme}-M`);
    await page.getByRole("radio").first().check({ force: true });
    await expectPhoneStep(page, "fieldset[tabindex]");
    await expect(page.getByRole("group", { name: /^2\./ })).toBeFocused();
    await expect(page.getByRole("button", { name: `${s.question(1)}, ${s.answered}` })).toBeVisible();
    await expectFocusClear(page, "input[type=radio]");
    await axe(page);
    await readingTabs(page).getByRole("button", { name: reading.passage }).dispatchEvent("click");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(passageY, -1);
  });

  test("listening quiz and gap steps keep the audio in the action bar", async ({ page }) => {
    await openListening(page);
    const tabs = page.getByRole("navigation", { name: layout.sections });
    await tabs.getByRole("button", { name: layout.quiz }).click();
    const player = page.getByRole("region", { name: layout.dock });
    await expect(player).toBeVisible();
    await expect(player.getByRole("button").first()).toBeInViewport();
    await expectPhoneStep(page, "fieldset[tabindex]");
    await shot(page, `listening-quiz-375-${theme}-M`);
    await axe(page);
    await tabs.getByRole("button", { name: layout.gap }).click();
    await expectPhoneStep(page, "[data-gap-question]");
    await expectFocusClear(page, "[data-gap-question] input");
    await shot(page, `listening-gap-375-${theme}-M`);
  });

  test("TOEIC part 3 steps stay in place with the script player at hand", async ({ page }) => {
    const set = toeicListeningSets.find(item => item.part === 3)!;
    await page.goto("/guest/listening");
    // The click can land before the page has hydrated; retry until the collection really switched.
    await expect(async () => { await page.getByRole("radio", { name: listeningToeicCopy.vi.toeic }).check({ force: true }); }).toPass();
    await page.getByRole("button", { name: `Bắt đầu nghe: ${set.title}` }).click();
    await expect(page.getByRole("region", { name: listeningToeicCopy.vi.playScript })).toBeVisible();
    await expectPhoneStep(page, "fieldset[tabindex]");
    await shot(page, `toeic-part3-375-${theme}-M`);
  });

  test("speaking recorder tab keeps Record in the thumb zone", async ({ page }) => {
    const t = speakingCopy.vi, topic = speakingTopics[0];
    await page.goto("/guest/speaking");
    await page.getByRole("button", { name: `${t.open}: ${topic.title}` }).click();
    await page.getByRole("navigation", { name: layout.sections }).getByRole("button", { name: t.recorder }).click();
    await expectPhoneStep(page);
    await expect(actionBar(page).locator("[data-action=primary]")).toHaveText(t.start);
    await shot(page, `speaking-recorder-375-${theme}-M`);
    await axe(page);
  });

  test("IPA quiz keeps check and next in the action bar", async ({ page }) => {
    await page.goto("/guest/ipa");
    await page.getByRole("button", { name: "Làm bài kiểm tra" }).click();
    await page.getByRole("button", { name: "Bắt đầu" }).click();
    await expect(actionBar(page).getByRole("button", { name: "Kiểm tra đáp án" })).toBeInViewport();
    const layers = await chrome(page);
    expect(layers.header + layers.lesson + layers.action).toBeLessThanOrEqual(PHONE.height * 0.3);
    const box = (await actionBar(page).boundingBox())!;
    expect(Math.abs(box.y + box.height - PHONE.height)).toBeLessThanOrEqual(1);
    await shot(page, `ipa-quiz-375-${theme}-M`);
  });
});

test.describe("desktop 1440x900", () => {
  // Signed-in pages have no guest banner: the whole page fits. Guest pages are checked separately below.
  test.beforeEach(async ({ page, context }) => {
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.setViewportSize(DESKTOP); await prefs(page);
  });

  test("reading session fits the viewport and its panes scroll independently", async ({ page }) => {
    await openIeltsReading(page, "home");
    await expect.poll(() => pageRatio(page)).toBeLessThanOrEqual(1.005);
    const passage = page.getByRole("article", { name: "Bài đọc tiếng Anh" });
    expect(await passage.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
    await passage.evaluate(el => el.scrollTo({ top: 300, behavior: "instant" }));
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(actionBar(page).locator("[data-action=primary]")).toBeInViewport();
    await expect(page.locator("fieldset[tabindex]:visible")).toBeInViewport({ ratio: 1 });
    // Desktop keeps the actions inside the questions pane (sticky to its bottom), never the phone's fixed bar.
    expect(await actionBar(page).evaluate(el => getComputedStyle(el).position)).not.toBe("fixed");
    await shot(page, "reading-1440-light-M");
    await axe(page);
  });

  test("listening keeps the player beside one exercise at a time", async ({ page }) => {
    await openListening(page, "home");
    await expect.poll(() => pageRatio(page)).toBeLessThanOrEqual(1.005);
    const exercises = page.getByRole("navigation", { name: layout.exercises });
    await exercises.getByRole("button", { name: new RegExp(`^${gapFillCopy.vi.inlineTitle}`) }).click();
    await expect(page.getByRole("heading", { name: `${gapFillCopy.vi.inlineTitle} · 5` })).toBeFocused();
    await expect(page.getByRole("heading", { name: listeningCopy.vi.quiz })).toHaveCount(0);
    // The gap navigator shows the real question number; the pane's primary action is visible without scrolling the pane.
    await expect(page.getByText(`${s.question(6)} (1/5)`)).toBeVisible();
    await expect(actionBar(page).locator("[data-action=primary]")).toBeInViewport({ ratio: 1 });
    await expect.poll(() => pageRatio(page)).toBeLessThanOrEqual(1.005);
    await shot(page, "listening-gap-1440-light-M");
    await axe(page);
  });

  test("speaking session fits the viewport", async ({ page }) => {
    const t = speakingCopy.vi, topic = speakingTopics[0];
    await page.goto("/home/speaking");
    await page.getByRole("button", { name: `${t.open}: ${topic.title}` }).click();
    await expect.poll(() => pageRatio(page)).toBeLessThanOrEqual(1.005);
    await shot(page, "speaking-1440-light-M");
  });
});

for (const size of ["M", "L"]) test(`guest desktop session is one viewport tall below the banner at ${size}`, async ({ page }) => {
  await page.setViewportSize(DESKTOP); await prefs(page, "dark", size);
  await openIeltsReading(page);
  const panel = page.locator("[data-fit-viewport]");
  const header = (await page.locator(".learning-header").boundingBox())!;
  // The session never exceeds the space under the header, so after the banner scrolls away nothing else needs scrolling.
  expect((await panel.boundingBox())!.height).toBeLessThanOrEqual(DESKTOP.height - header.height);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  const question = page.locator("fieldset[tabindex]:visible");
  if (size === "M") await expect(question).toBeInViewport({ ratio: 1 });
  else { await question.locator("label").last().scrollIntoViewIfNeeded(); await expect(question.locator("label").last()).toBeInViewport({ ratio: 1 }); }
  await expect(actionBar(page).locator("[data-action=primary]")).toBeInViewport({ ratio: 1 });
  await shot(page, `reading-guest-1440-dark-${size}`);
});

for (const viewport of [{ width: 640, height: 800 }, DESKTOP]) for (const size of ["M", "L"]) test(`the dictionary launcher never covers lesson actions at ${viewport.width}px ${size}`, async ({ page }) => {
  await page.setViewportSize(viewport); await prefs(page, "light", size);
  await openIeltsReading(page);
  if (viewport.width < 761) await questionsTab(page).click();
  const launcher = await revealDictionaryLauncher(page);
  await expect(launcher).toBeVisible();
  const box = (await launcher.boundingBox())!;
  for (const button of await actionBar(page).getByRole("button").all()) {
    const rect = (await button.boundingBox())!;
    const overlap = !(box.x >= rect.x + rect.width || box.x + box.width <= rect.x || box.y >= rect.y + rect.height || box.y + box.height <= rect.y);
    expect(overlap).toBe(false);
  }
  // Crowded screens (guest banner + large text) may scroll, but the panes keep room for the question.
  const options = page.locator("fieldset[tabindex]:visible label");
  await options.last().scrollIntoViewIfNeeded();
  await expect(options.first()).toBeVisible();
  expect((await options.first().boundingBox())!.height).toBeGreaterThan(30);
});

test("large text on a phone keeps actions reachable without horizontal overflow", async ({ page }) => {
  await page.setViewportSize(PHONE); await prefs(page, "dark", "L");
  await openIeltsReading(page);
  await questionsTab(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
  await expect(actionBar(page).locator("[data-action=primary]")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expectFocusClear(page, "input[type=radio]");
  await shot(page, "reading-step-375-dark-L");
});
