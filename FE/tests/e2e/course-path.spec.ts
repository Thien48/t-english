import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { phase1Units, activityKey } from "@/features/course/phase1-units";
import { coursePathCopy } from "@/i18n/course-path";

// COURSE-001: start unit, the current unit with one Continue action above the fold at 375x667, collapsed stages,
// completion marks from server credits, guest mode without writes. Captures (V2) when COURSE001_RUN is set.
const t = coursePathCopy.vi;
const run = process.env.COURSE001_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/COURSE-001", run);
const asLearner = (context: Parameters<Parameters<typeof test>[2]>[0]["context"]) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
const clean = async (page: Page, label: string) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}: no horizontal page scroll`).toBe(true);
  expect((await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
};
const unitHeading = (page: Page, n: number) => page.getByRole("heading", { level: 2, name: `${t.unit(n)}: ${phase1Units[n - 1].title.vi}` });

for (const theme of ["light", "dark"] as const) {
  test(`pick a start unit, see the unit and open a stage (${theme})`, async ({ page, context }) => {
    await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    await page.goto("/home/course");
    await expect(page.getByRole("heading", { name: t.startTitle })).toBeVisible();
    await clean(page, "start");
    await expect(async () => { await page.getByRole("button", { name: /Unit 9/ }).click(); await expect(unitHeading(page, 9)).toBeVisible({ timeout: 1_000 }); }).toPass({ timeout: 15_000 });
    await expect(unitHeading(page, 9)).toBeFocused();
    await expect(page.locator("[data-action=primary]")).toHaveCount(1);
    await clean(page, "unit");
    await page.getByText(`${t.stage("1A")}:`, { exact: false }).click();
    await page.getByRole("button", { name: new RegExp(phase1Units[2].title.vi) }).click();
    await expect(unitHeading(page, 3)).toBeFocused();
    await clean(page, "stage open");
    await page.reload();
    await expect(unitHeading(page, 9)).toBeVisible();
  });
}

test("the current unit and Continue are on the first screen at 375x667, and Continue opens the lesson", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only.");
  await asLearner(context);
  await page.setViewportSize({ width: 375, height: 667 });
  await page.addInitScript(() => localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 1, marks: {} })));
  await page.goto("/home/course");
  await expect(unitHeading(page, 1)).toBeInViewport();
  const primary = page.locator("[data-action=primary]");
  await expect(primary).toBeInViewport();
  await expect(page.locator("details[open]")).toHaveCount(0);
  await primary.click();
  await expect(page).toHaveURL(/\/home\/word-sets\?set=/);
});

test("lessons credited on another device are marked done", async ({ page, context, progress }) => {
  await asLearner(context);
  const reading = phase1Units[0].lessons.find(lesson => lesson.slot === "reading")!;
  progress.lessonCredits.push({ lessonKey: activityKey(reading) });
  await page.addInitScript(() => localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 1, marks: {} })));
  await page.goto("/home/course");
  const card = page.getByRole("region", { name: `${t.unit(1)}: ${phase1Units[0].title.vi}` });
  await expect(card.getByText(t.doneCount(1, phase1Units[0].lessons.length), { exact: false })).toBeVisible();
});

test("keyboard: grammar is ticked with Space and the count goes up", async ({ page, context }) => {
  await asLearner(context);
  await page.addInitScript(() => localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 1, marks: {} })));
  await page.goto("/home/course");
  const box = page.getByRole("checkbox").first();
  await box.focus(); await page.keyboard.press("Space");
  await expect(box).toBeChecked();
  await expect(page.getByText(t.doneCount(1, phase1Units[0].lessons.length), { exact: false }).first()).toBeVisible();
});

test("a guest sees the path, ticks are not saved and nothing is sent", async ({ page }) => {
  const writes: string[] = []; page.on("request", request => { if (request.url().includes("/api/v1/me/")) writes.push(`${request.method()} ${request.url()}`); });
  await page.goto("/guest/course");
  await expect(async () => { await page.getByRole("button", { name: /Unit 1(?!\d)/ }).click(); await expect(unitHeading(page, 1)).toBeVisible({ timeout: 1_000 }); }).toPass({ timeout: 15_000 });
  await expect(page.getByText(t.guestNote)).toBeVisible();
  await page.getByRole("checkbox").first().check();
  expect(await page.evaluate(() => localStorage.getItem("tenglish.coursePath"))).toBeNull();
  expect(writes).toEqual([]);
});

test("the course is in the navigation", async ({ page, context }) => {
  await asLearner(context);
  await page.goto("/home/english");
  const menu = page.locator(".mobile-menu-button");
  if (await menu.isVisible()) await menu.click();
  await page.locator('a[href="/home/course"]:visible').first().click();
  await expect(page).toHaveURL(/\/home\/course$/);
});

test("COURSE-001 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.COURSE001_RUN || info.project.name !== "desktop", "Set COURSE001_RUN to capture; one project is enough.");
  test.setTimeout(300_000); mkdirSync(out, { recursive: true });
  await asLearner(context);
  for (const theme of ["light", "dark"] as const) for (const width of [375, 768, 1440]) for (const size of ["M", ...(width !== 768 ? ["L"] : [])]) {
    await page.addInitScript(([th, s]) => { localStorage.setItem("theme", th); localStorage.setItem("tenglish-text-size", s); }, [theme, size]);
    await page.setViewportSize({ width, height: width < 700 ? 667 : 900 });
    await page.addInitScript(() => localStorage.removeItem("tenglish.coursePath"));
    await page.goto("/home/course");
    await expect(page.getByRole("heading", { name: t.startTitle })).toBeVisible();
    await page.screenshot({ path: resolve(out, `start-${width}-${theme}-${size}.png`) });
    await page.evaluate(() => localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 9, marks: {} })));
    await page.addInitScript(() => localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 9, marks: {} })));
    await page.goto("/home/course");
    await expect(unitHeading(page, 9)).toBeVisible();
    await page.screenshot({ path: resolve(out, `unit-${width}-${theme}-${size}-fold.png`) });
    await page.getByText(`${t.stage("1B")}:`, { exact: false }).click();
    await page.screenshot({ path: resolve(out, `unit-${width}-${theme}-${size}-full.png`), fullPage: true });
  }
});

// COURSE-003: stage 1C by exam focus, the unit 28 mock entry and the track recommendation.
for (const theme of ["light", "dark"] as const) {
  test(`stage 1C: switch focus, keep marks, open the mock from unit 28 (${theme})`, async ({ page, context }) => {
    await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    await page.addInitScript(() => { if (!localStorage.getItem("tenglish.coursePath")) localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 21, marks: {} })); });
    await page.goto("/home/course");
    await expect(page.getByRole("heading", { level: 2, name: /^Unit 21:/ })).toBeVisible();
    await expect(page.getByText(t.focusDefault)).toBeVisible();
    const grammarBox = page.getByRole("checkbox").first();
    await grammarBox.check();
    await page.locator("label", { hasText: /^IELTS$/ }).click();
    await expect(page.getByRole("radio", { name: "IELTS" })).toBeChecked();
    await expect(grammarBox).toBeChecked();
    await clean(page, "1C ielts");
    await page.getByText(`${t.stage("1C")}:`, { exact: false }).click();
    await page.getByRole("button", { name: /Bài thi thử chặng 1/ }).click();
    await expect(page.getByRole("heading", { level: 3, name: t.trackTitle })).toBeVisible();
    await expect(page.getByText(t.track.ielts)).toBeVisible();
    await expect(page.getByText(t.noPromise)).toBeVisible();
    await clean(page, "unit 28");
    await expect(page.locator("[data-action=primary]")).toContainText(t.mock("ielts"));
    await page.getByRole("link", { name: t.mock("ielts"), exact: true }).click();
    await expect(page).toHaveURL(/\/home\/tests/);
    await expect(page.getByRole("radio", { name: "IELTS", exact: false }).first()).toBeChecked();
  });
}

test("a guest can follow stage 1C without saving anything", async ({ page }) => {
  const writes: string[] = []; page.on("request", request => { if (request.url().includes("/api/v1/me/")) writes.push(request.url()); });
  await page.goto("/guest/course");
  await expect(async () => { await page.getByRole("button", { name: /Unit 21/ }).click(); await expect(page.getByRole("heading", { level: 2, name: /^Unit 21:/ })).toBeVisible({ timeout: 1_000 }); }).toPass({ timeout: 15_000 });
  await page.locator("label", { hasText: /^IELTS$/ }).click();
  await expect(page.getByRole("radio", { name: "IELTS" })).toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem("tenglish.coursePath"))).toBeNull();
  expect(writes).toEqual([]);
});
test("COURSE-003 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.COURSE003_RUN || info.project.name !== "desktop", "Set COURSE003_RUN to capture; one project is enough.");
  test.setTimeout(300_000);
  const dir = resolve(__dirname, "../../../docs/reviews/evidence/COURSE-003", process.env.COURSE003_RUN ?? "local"); mkdirSync(dir, { recursive: true });
  await asLearner(context);
  for (const theme of ["light", "dark"] as const) for (const width of [375, 768, 1440]) for (const size of ["M", ...(width !== 768 ? ["L", "S"] : [])]) for (const [unit, focus] of [[21, "toeic"], [28, "ielts"]] as const) {
    await page.addInitScript(([th, s, u, f]) => { localStorage.setItem("theme", th); localStorage.setItem("tenglish-text-size", s); localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: u, focus: f, marks: {} })); }, [theme, size, unit, focus] as const);
    await page.setViewportSize({ width, height: width < 700 ? 667 : 900 });
    await page.goto("/home/course");
    await expect(page.getByRole("heading", { level: 2, name: new RegExp(`^Unit ${unit}:`) })).toBeVisible();
    await page.screenshot({ path: resolve(dir, `unit${unit}-${focus}-${width}-${theme}-${size}-fold.png`) });
    await page.screenshot({ path: resolve(dir, `unit${unit}-${focus}-${width}-${theme}-${size}-full.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
// COURSE-005 (part 1): the IELTS 6.5 track, units 29–72, variant switch and the descriptor self-review.
for (const theme of ["light", "dark"] as const) {
  test(`IELTS track: switch variant, open the self-review, reach the timed practice (${theme})`, async ({ page, context }) => {
    await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    await page.addInitScript(() => { if (!localStorage.getItem("tenglish.coursePath")) localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 49, focus: "ielts", marks: {} })); });
    await page.goto("/home/course");
    await expect(page.getByRole("heading", { level: 2, name: /^Unit 49:/ })).toBeVisible();
    await expect(page.getByText(t.variantDefault)).toBeVisible();
    await page.locator("label", { hasText: /^General Training$/ }).click();
    await expect(page.getByRole("radio", { name: "General Training" })).toBeChecked();
    await page.getByRole("link", { name: t.selfReviewLabel }).click();
    await expect(page.getByText(t.noBand)).toBeVisible();
    await expect(page.getByRole("link", { name: t.descriptorsLink.writing })).toHaveAttribute("href", /ielts\.org/);
    await clean(page, "self-review open");
    await page.getByText(`${t.stage("2I-c")}:`, { exact: false }).click();
    await page.getByRole("button", { name: /Đề luyện 1/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: /^Unit 65:/ })).toBeFocused();
    await clean(page, "unit 65");
    await page.getByRole("link", { name: t.practiceTest, exact: true }).click();
    await expect(page).toHaveURL(/\/home\/tests/);
  });
}

test("COURSE-005 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.COURSE005_RUN || info.project.name !== "desktop", "Set COURSE005_RUN to capture; one project is enough.");
  test.setTimeout(300_000);
  const dir = resolve(__dirname, "../../../docs/reviews/evidence/COURSE-005", process.env.COURSE005_RUN ?? "local"); mkdirSync(dir, { recursive: true });
  await asLearner(context);
  for (const theme of ["light", "dark"] as const) for (const width of [375, 768, 1440]) for (const size of ["M", ...(width !== 768 ? ["L", "S"] : [])]) for (const [unit, variant] of [[29, "academic"], [57, "general_training"], [65, "academic"]] as const) {
    await page.addInitScript(([th, s, u, v]) => { localStorage.setItem("theme", th); localStorage.setItem("tenglish-text-size", s); localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: u, focus: "ielts", variant: v, marks: {} })); }, [theme, size, unit, variant] as const);
    await page.setViewportSize({ width, height: width < 700 ? 667 : 900 });
    await page.goto("/home/course");
    await expect(page.getByRole("heading", { level: 2, name: new RegExp(`^Unit ${unit}:`) })).toBeVisible();
    if (unit !== 29) await page.getByText(t.descriptorsTitle).click();
    await page.screenshot({ path: resolve(dir, `unit${unit}-${variant}-${width}-${theme}-${size}-fold.png`) });
    await page.screenshot({ path: resolve(dir, `unit${unit}-${variant}-${width}-${theme}-${size}-full.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
// COURSE-004 (part 1): the TOEIC 650 track, units 29–52 from the TOEIC path weeks, part strategy and the optional
// Speaking & Writing strand with its own self-assessment.
for (const theme of ["light", "dark"] as const) {
  test(`TOEIC track: strategy panel, strand self-assessment, timed practice (${theme})`, async ({ page, context }) => {
    await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    await page.addInitScript(() => { if (!localStorage.getItem("tenglish.coursePath")) localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 29, focus: "toeic", marks: {} })); });
    await page.goto("/home/course");
    await expect(page.getByRole("heading", { level: 2, name: /^Unit 29:/ })).toBeVisible();
    await page.getByRole("link", { name: /^Chiến lược:/ }).click();
    await expect(page.locator("#course-strategy")).toHaveAttribute("open", "");
    const strand = page.getByRole("region", { name: t.strandTitle });
    await strand.getByText(t.strandChecks.speaking[0]).click();
    await expect(strand.getByRole("checkbox", { name: t.strandChecks.speaking[0] })).toBeChecked();
    await clean(page, "unit 29");
    await page.getByText(`${t.stage("2T-b")}:`, { exact: false }).click();
    await page.getByRole("button", { name: /Bài kiểm tra đầu vào/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: /^Unit 41:/ })).toBeFocused();
    await expect(page.getByText(t.timedNote)).toBeVisible();
    await clean(page, "unit 41");
    await page.locator("[data-action=primary]").click();
    await expect(page).toHaveURL(/\/home\/tests\?mock=toeic/);
  });
}

test("COURSE-004 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.COURSE004_RUN || info.project.name !== "desktop", "Set COURSE004_RUN to capture; one project is enough.");
  test.setTimeout(300_000);
  const dir = resolve(__dirname, "../../../docs/reviews/evidence/COURSE-004", process.env.COURSE004_RUN ?? "local"); mkdirSync(dir, { recursive: true });
  await asLearner(context);
  for (const theme of ["light", "dark"] as const) for (const width of [375, 768, 1440]) for (const size of ["M", ...(width !== 768 ? ["L", "S"] : [])]) for (const unit of [29, 41, 51] as const) {
    await page.addInitScript(([th, s, u]) => { localStorage.setItem("theme", th); localStorage.setItem("tenglish-text-size", s); localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: u, focus: "toeic", marks: {} })); }, [theme, size, unit] as const);
    await page.setViewportSize({ width, height: width < 700 ? 667 : 900 });
    await page.goto("/home/course");
    await expect(page.getByRole("heading", { level: 2, name: new RegExp(`^Unit ${unit}:`) })).toBeVisible();
    if (unit === 29) await page.getByText(t.strategyPanel).click();
    await page.screenshot({ path: resolve(dir, `unit${unit}-${width}-${theme}-${size}-fold.png`) });
    await page.screenshot({ path: resolve(dir, `unit${unit}-${width}-${theme}-${size}-full.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
