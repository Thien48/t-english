import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { b1Part5Sets, b1b2Part6Sets, ieltsSets, multiSets } from "@/features/reading/exam-reading-sets";
import { timedMinutes, type ExamReadingSet, type IeltsSet, type TextItem } from "@/features/reading/exam-reading";
import { readingExamCopy } from "@/i18n/reading-exam";
import { readingPhase2Copy } from "@/i18n/reading-exam-phase2";
import { goToStep } from "./lesson-steps";

// READING-005: journeys per item type. Review captures (V2) go to docs/reviews/evidence/READING-005/<run>/ when
// READING005_RUN is set; they are not kept in test-results.
const e = readingExamCopy.vi; const p = readingPhase2Copy.vi;
const run = process.env.READING005_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/READING-005", run);
const asLearner = (context: Parameters<Parameters<typeof test>[2]>[0]["context"]) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
const setTheme = (page: Page, theme: string) => page.addInitScript(value => localStorage.setItem("theme", value), theme);

async function openSet(page: Page, set: ExamReadingSet, { path = "/home/reading", timed = false } = {}) {
  await page.goto(path); await page.getByRole("radio", { name: p.phase2, exact: true }).check();
  await expect(page.getByRole("heading", { name: p.phase2Title })).toBeVisible();
  await page.getByRole("button", { name: timed ? `${p.timed(timedMinutes(set))}: ${set.title}` : `Bắt đầu đọc: ${set.title}`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
}
const questionsTab = async (page: Page) => { const tab = page.getByRole("button", { name: /^Câu hỏi/ }); if (await tab.count()) await tab.click(); };
const pick = (page: Page, n: number, option: number) => page.getByRole("group", { name: new RegExp(`^${n}\\.`) }).getByRole("radio").nth(option).check();
const clean = async (page: Page, progress: { requests: { method: string }[] }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="exam-reading-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(progress.requests.filter(r => r.method !== "GET")).toEqual([]);
};
/** Answers an IELTS set correctly: choices by tap, gaps by typing; returns the number of questions. */
async function answerIelts(page: Page, set: IeltsSet) {
  let n = 0;
  for (const group of set.groups) for (const item of group.items) {
    n++; await goToStep(page, n);
    if (group.type === "completion") await page.getByRole("textbox", { name: p.typeAnswer }).fill((item as TextItem).accepted[0]);
    else await pick(page, n, (item as { answer: number }).answer);
  }
  return n;
}
const check = (page: Page) => page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();

for (const theme of ["light", "dark"] as const) {
  test(`Part 5 B1 and Part 6 sentence insertion end at full score (${theme})`, async ({ page, context, progress }) => {
    await asLearner(context); await setTheme(page, theme);
    const part5 = b1Part5Sets[4]; await openSet(page, part5);
    for (const [index, item] of part5.items.entries()) { await goToStep(page, index + 1); await pick(page, index + 1, item.correctIndex); }
    await clean(page, progress); await check(page);
    await expect(page.getByRole("heading", { name: /10\/10$/ })).toBeFocused();
    await expect(page.getByText(`${e.testedPoint}: ${e.points.passive}`)).toBeVisible();

    const part6 = b1b2Part6Sets[7]; await openSet(page, part6); await questionsTab(page);
    for (const [index, blank] of part6.blanks.entries()) { await goToStep(page, index + 1); await pick(page, index + 1, blank.correctIndex); }
    await clean(page, progress); await check(page);
    await expect(page.getByRole("heading", { name: /4\/4$/ })).toBeFocused();
    await expect(page.locator("mark")).toHaveCount(4);
    await clean(page, progress);
  });

  test(`Part 7 triple passage names the supporting text and links back (${theme})`, async ({ page, context, progress }) => {
    await asLearner(context); await setTheme(page, theme);
    const set = multiSets.find(item => item.passages.length === 3)!; await openSet(page, set);
    await expect(page.getByRole("heading", { name: /^Văn bản 3 ·/ })).toBeAttached();
    await questionsTab(page);
    for (const [index, question] of set.questions.entries()) { await goToStep(page, index + 1); await pick(page, index + 1, question.correctIndex); }
    await clean(page, progress); await check(page);
    await expect(page.getByRole("heading", { name: new RegExp(`${set.questions.length}/${set.questions.length}$`) })).toBeFocused();
    const n = set.questions.findIndex(question => question.evidence.length === 2) + 1; const refs = set.questions[n - 1].evidence;
    const review = page.locator(`#exam-review-${n}`);
    await expect(review).toContainText(`${p.textSays(refs[1].passage + 1)}: “${refs[1].text}”`);
    await review.getByRole("button", { name: e.showEvidence }).click();
    await expect(page.locator(`#evidence-${n}`)).toHaveAttribute("data-active", "");
    await expect(page.locator(`#evidence-${n}`)).toBeInViewport();
    await page.getByRole("button", { name: e.goToQuestion(n) }).first().click();
    await expect(page.locator(`#exam-review-${n} h3`)).toBeFocused();
    await clean(page, progress);
  });

  test(`IELTS: matching by tap and keyboard, typed gaps and a table at every width (${theme})`, async ({ page, context, progress }) => {
    await asLearner(context); await setTheme(page, theme);
    const set = ieltsSets.find(item => item.groups.some(group => group.type === "headings") && item.groups.some(group => group.type === "completion" && group.context?.kind === "table"))
      ?? ieltsSets.find(item => item.groups.some(group => group.type === "completion" && group.context?.kind === "table"))!;
    await openSet(page, set); await questionsTab(page);
    // Keyboard: the first choice group answers with arrow keys, never by dragging.
    await goToStep(page, 1); const first = page.getByRole("group", { name: /^1\./ });
    await first.getByRole("radio").first().focus(); await page.keyboard.press("ArrowDown");
    await expect(first.getByRole("radio").nth(1)).toBeChecked();
    const total = await answerIelts(page, set);
    await clean(page, progress);
    const tableStart = set.groups.slice(0, set.groups.findIndex(group => group.type === "completion" && group.context?.kind === "table")).reduce((sum, group) => sum + group.items.length, 0) + 1;
    await goToStep(page, tableStart); await expect(page.getByRole("table")).toBeVisible();
    await clean(page, progress); await check(page);
    await expect(page.getByRole("heading", { name: new RegExp(`${total}/${total}$`) })).toBeFocused();
    await clean(page, progress);
  });
}

test("timed mode shows the clock, lets the learner hand in early and reports time used", async ({ page, context, progress }) => {
  await asLearner(context);
  const set = ieltsSets[1]; await openSet(page, set, { timed: true });
  const minutes = timedMinutes(set);
  await expect(page.getByText(p.timedNote(minutes, 9, "ielts"))).toBeVisible();
  await expect(page.getByText(new RegExp(`^${minutes - 1}:5\\d$|^${minutes}:00$`))).toBeVisible();
  await questionsTab(page);
  await page.getByRole("button", { name: p.submitNow, exact: true }).click();
  await expect(page.getByRole("heading", { name: /0\/9$/ })).toBeFocused();
  await expect(page.getByText(/^Thời gian đã dùng: \d+:\d\d$/)).toBeVisible();
  await expect(page.getByText(p.noAnswer).first()).toBeVisible();
  await clean(page, progress);
});

test("a guest can study a B1–B2 set without any save request", async ({ page }) => {
  const writes: string[] = []; page.on("request", request => { if (request.method() !== "GET" && request.url().includes("/api/")) writes.push(request.url()); });
  const set = ieltsSets[6]; await openSet(page, set, { path: "/guest/reading" }); await questionsTab(page);
  await page.getByRole("group", { name: /^1\./ }).getByRole("radio").first().check();
  expect(writes).toEqual([]);
});

test("large text on a phone keeps tables, typed answers and actions reachable without page overflow", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only.");
  await asLearner(context);
  await page.addInitScript(() => { localStorage.setItem("tenglish-text-size", "L"); localStorage.setItem("theme", "dark"); });
  for (const set of ieltsSets.filter(item => item.groups.some(group => group.type === "completion" && group.context))) {
    await openSet(page, set);
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
    await questionsTab(page);
    let n = 0; for (const group of set.groups) { if (group.type === "completion" && group.context) break; n += group.items.length; }
    await goToStep(page, n + 1);
    const box = page.getByRole("textbox", { name: p.typeAnswer }); await box.focus();
    await expect(box).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), set.title).toBe(true);
    await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
  }
  const multi = multiSets[8]; await openSet(page, multi);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

// V2 review captures: every new item type at 375/768/1440 in both themes, before and after checking.
test("READING-005 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.READING005_RUN || info.project.name !== "desktop", "Set READING005_RUN to capture; one project is enough.");
  test.setTimeout(600_000); mkdirSync(out, { recursive: true }); await asLearner(context);
  const table = ieltsSets.find(item => item.groups.some(group => group.type === "completion" && group.context?.kind === "table"))!;
  const flow = ieltsSets.find(item => item.groups.some(group => group.type === "completion" && group.context?.kind === "flow"))!;
  const sets = [["part5", b1Part5Sets[0]], ["part6", b1b2Part6Sets[0]], ["multi", multiSets[2]], ["ielts-table", table], ["ielts-flow", flow]] as const;
  for (const theme of ["light", "dark"] as const) {
    await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    for (const width of [375, 768, 1440]) for (const [kind, set] of sets) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
      await openSet(page, set);
      await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}-passage.png`) });
      await questionsTab(page);
      if (set.kind === "ielts") {
        let n = 0; for (const group of set.groups) { if (group.type === "completion" && group.context) break; n += group.items.length; }
        await goToStep(page, n + 1);
        await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}-questions.png`) });
        await answerIelts(page, set);
      } else {
        await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}-questions.png`) });
        const picks = set.kind === "part5" ? set.items.map(item => item.correctIndex) : set.kind === "part6" ? set.blanks.map(blank => blank.correctIndex) : set.kind === "multi" ? set.questions.map(question => question.correctIndex) : [];
        for (const [index, option] of picks.entries()) { await goToStep(page, index + 1); await pick(page, index + 1, option); }
      }
      await check(page);
      if (set.kind !== "part5") await page.getByRole("button", { name: e.showEvidence }).first().click();
      await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}-checked.png`) });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${kind} overflow ${width}`).toBe(true);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSet(page, ieltsSets[0], { timed: true });
  await page.screenshot({ path: resolve(out, "timed-1440-dark.png") });
});
