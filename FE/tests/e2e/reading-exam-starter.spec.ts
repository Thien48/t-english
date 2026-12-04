import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { noticeSets, part5Sets, part6Sets, part7Sets, tfngSets } from "@/features/reading/exam-reading-sets";
import { readingExamCopy } from "@/i18n/reading-exam";
import { goToStep } from "./lesson-steps";

// READING-004: journeys per item type. Review captures (V2) go to docs/reviews/evidence/READING-004/<run>/ when
// READING004_RUN is set; they are not kept in test-results.
const e = readingExamCopy.vi;
const run = process.env.READING004_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/READING-004", run);
const asLearner = (context: Parameters<Parameters<typeof test>[2]>[0]["context"]) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);

async function openSet(page: Page, title: string, path = "/home/reading") {
  await page.goto(path); await page.getByRole("radio", { name: e.starter, exact: true }).check();
  await expect(page.getByRole("heading", { name: e.starterTitle })).toBeVisible();
  await page.getByRole("button", { name: `Bắt đầu đọc: ${title}`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
}
const answerAll = async (page: Page, picks: number[]) => {
  // On phones the questions live behind the Passage / Questions switch.
  const tab = page.getByRole("button", { name: /^Câu hỏi/ }); if (await tab.count()) await tab.click();
  for (const [index, pick] of picks.entries()) { await goToStep(page, index + 1); await page.getByRole("group", { name: new RegExp(`^${index + 1}\\.`) }).getByRole("radio").nth(pick).check(); }
};
const clean = async (page: Page, progress: { requests: { method: string }[] }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="exam-reading-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(progress.requests.filter(r => r.method !== "GET")).toEqual([]);
};
const setTheme = (page: Page, theme: string) => page.addInitScript(value => localStorage.setItem("theme", value), theme);

for (const theme of ["light", "dark"] as const) {
  test(`Part 5: ten sentences, tested point named after checking (${theme})`, async ({ page, context, progress }) => {
    await asLearner(context); await setTheme(page, theme);
    const set = part5Sets[3]; await openSet(page, set.title);
    await answerAll(page, set.items.map(item => item.correctIndex)); await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: /10\/10$/ })).toBeFocused();
    await expect(page.getByText(`${e.testedPoint}: ${e.points[set.items[0].point]}`).first()).toBeVisible();
    await clean(page, progress);
  });

  test(`Part 6: numbered blanks, filled text and highlighted sentences (${theme})`, async ({ page, context, progress }) => {
    await asLearner(context); await setTheme(page, theme);
    const set = part6Sets[1]; await openSet(page, set.title);
    await expect(page.getByText(/\(1\) ____/)).toBeVisible();
    await answerAll(page, set.blanks.map(blank => blank.correctIndex)); await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: /4\/4$/ })).toBeFocused();
    await expect(page.locator("mark")).toHaveCount(4);
    await clean(page, progress);
  });

  test(`Part 7 and T/F/NG: evidence highlight links to the review and back (${theme})`, async ({ page, context, progress }) => {
    await asLearner(context); await setTheme(page, theme);
    const set = tfngSets[1]; await openSet(page, set.title);
    await answerAll(page, set.questions.map(question => question.correctIndex)); await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: /5\/5$/ })).toBeFocused();
    const marked = set.questions.filter(question => question.evidence !== null).length;
    await expect(page.locator("mark")).toHaveCount(marked);
    await expect(page.getByText(e.notGiven)).toHaveCount(set.questions.length - marked);
    await page.getByRole("button", { name: e.showEvidence }).first().click();
    await expect(page.locator("mark[data-active]")).toBeVisible();
    const index = set.questions.findIndex(question => question.evidence !== null) + 1;
    await page.getByRole("button", { name: e.goToQuestion(index) }).click();
    await expect(page.locator(`#exam-review-${index} h3`)).toBeFocused();
    await clean(page, progress);
  });
}

test("Part 7 and notice journeys end at full score", async ({ page, context }) => {
  await asLearner(context);
  for (const set of [part7Sets[2], noticeSets[1]]) {
    await openSet(page, set.title);
    await answerAll(page, set.questions.map(question => question.correctIndex));
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: new RegExp(`${set.questions.length}/${set.questions.length}$`) })).toBeFocused();
  }
});

test("a guest can study a starter set without any save request", async ({ page }) => {
  const writes: string[] = []; page.on("request", request => { if (request.method() !== "GET" && request.url().includes("/api/")) writes.push(request.url()); });
  const set = part5Sets[0]; await openSet(page, set.title, "/guest/reading");
  await page.getByRole("group", { name: /^1\./ }).getByRole("radio").first().check();
  expect(writes).toEqual([]);
});

test("large text on a phone keeps the action bar and tabs reachable and nothing overflows", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only.");
  await asLearner(context);
  await page.addInitScript(() => { localStorage.setItem("tenglish-text-size", "L"); localStorage.setItem("theme", "dark"); });
  for (const set of [part5Sets[0], part6Sets[0], tfngSets[2]]) {
    await openSet(page, set.title);
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), set.title).toBe(true);
    if (set.kind !== "part5") {
      await page.getByRole("button", { name: /^Câu hỏi/ }).click();
      await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
    } else await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
  }
});

test("on a phone, 'show the evidence' switches to the passage tab and back", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only.");
  await asLearner(context); const set = tfngSets[0]; await openSet(page, set.title);
  await page.getByRole("button", { name: /^Câu hỏi/ }).click();
  await answerAll(page, set.questions.map(question => question.correctIndex));
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await page.getByRole("button", { name: e.showEvidence }).first().click();
  await expect(page.locator("mark[data-active]")).toBeInViewport();
  const index = set.questions.findIndex(question => question.evidence !== null) + 1;
  await page.getByRole("button", { name: e.goToQuestion(index) }).click();
  await expect(page.locator(`#exam-review-${index} h3`)).toBeFocused();
});

// V2 review captures: every item type at 375/768/1440 in both themes, before and after checking.
test("READING-004 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.READING004_RUN || info.project.name !== "desktop", "Set READING004_RUN to capture; one project is enough.");
  test.setTimeout(300_000); mkdirSync(out, { recursive: true }); await asLearner(context);
  const sets = [["part5", part5Sets[8]], ["part6", part6Sets[4]], ["part7", part7Sets[4]], ["tfng", tfngSets[2]]] as const;
  for (const theme of ["light", "dark"] as const) {
    await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    for (const width of [375, 768, 1440]) for (const [kind, set] of sets) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
      await openSet(page, set.title);
      if (width < 700 && set.kind !== "part5") await page.getByRole("button", { name: /^Câu hỏi/ }).click();
      await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}-questions.png`) });
      const picks = set.kind === "part5" ? set.items.map(item => item.correctIndex) : set.kind === "part6" ? set.blanks.map(blank => blank.correctIndex) : set.questions.map(question => question.correctIndex);
      await answerAll(page, picks);
      await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
      if (set.kind !== "part5" && width < 700) { await page.getByRole("button", { name: e.showEvidence }).first().click(); }
      await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}-checked.png`) });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${kind} overflow ${width}`).toBe(true);
    }
  }
});
