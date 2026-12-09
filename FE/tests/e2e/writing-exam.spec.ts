import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { examWritingTasks } from "@/features/writing/exam-writing-tasks";
import type { LongTask, PictureTask } from "@/features/writing/exam-writing";
import { writingExamCopy } from "@/i18n/writing-exam";
import { writingCopy } from "@/i18n/writing";

// WRITING-003: one journey per task type. Drafts never leave the page, so no request other than GET may happen.
// Review captures (V2) go to docs/reviews/evidence/WRITING-003/<run>/ when WRITING003_RUN is set.
const e = writingExamCopy.vi; const w = writingCopy.vi;
const run = process.env.WRITING003_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/WRITING-003", run);
const byId = <T,>(id: string) => examWritingTasks.find(task => task.id === id) as T;

// The radios are visually hidden inside their pill labels (pointer-events: none), so tap the label like a learner does.
const examLabel = (page: Page) => page.locator("label", { hasText: new RegExp(`^${e.exam}$`) });
async function openTask(page: Page, title: string, base = "/home/writing") {
  await page.goto(base);
  const button = page.getByRole("button", { name: `${e.open}: ${title}`, exact: true });
  // A tap before hydration does not switch the collection, so retry until the exam cards are shown.
  await expect(async () => {
    await examLabel(page).click();
    await expect(button).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await button.click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
}
const clean = async (page: Page, requests: string[], label = "page") => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}: no horizontal page scroll`).toBe(true);
  expect((await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(requests, `${label}: nothing sent`).toEqual([]);
};
const asLearner = (context: Parameters<Parameters<typeof test>[2]>[0]["context"]) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
const watchWrites = (page: Page) => { const writes: string[] = []; page.on("request", request => { if (request.method() !== "GET") writes.push(`${request.method()} ${request.url()}`); }); return writes; };

for (const theme of ["light", "dark"] as const) {
  test(`picture sentences: both words in one sentence, feedback and models (${theme})`, async ({ page, context }) => {
    await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const writes = watchWrites(page);
    const set = byId<PictureTask>("w3-picture-work");
    await openTask(page, set.title);
    await expect(page.getByRole("img", { name: set.items[0].alt })).toBeVisible();
    const answer = page.getByRole("textbox", { name: e.answer, exact: true });
    await answer.fill("A man works on a laptop.");
    await page.getByRole("button", { name: w.check, exact: true }).click();
    await expect(page.getByRole("heading", { name: e.fail })).toBeFocused();
    await expect(page.getByText(e.missingWord("while"))).toBeVisible();
    await expect(page.getByText(set.items[0].models[0])).toBeVisible();
    await clean(page, writes, "picture feedback");
    await page.getByRole("button", { name: e.tryAgain, exact: true }).click();
    await answer.fill("He types on his laptop while she reads the chart.");
    await page.getByRole("button", { name: w.check, exact: true }).click();
    await expect(page.getByRole("heading", { name: e.pass })).toBeFocused();
    await page.getByRole("button", { name: e.next, exact: true }).click();
    await expect(page.getByRole("heading", { name: e.picture(2, 5) })).toBeFocused();
    await clean(page, writes, "next picture");
  });

  test(`essay: planner, live count, draft checks, checklist, model and delete (${theme})`, async ({ page, context }) => {
    await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const writes = watchWrites(page);
    const essay = byId<LongTask>("w3-essay-toeic-remote");
    await openTask(page, essay.title);
    await page.getByText(e.planner, { exact: true }).click();
    await page.getByRole("textbox", { name: new RegExp(e.fields.essay[0].label) }).fill("Office: learning, work-life line");
    const answer = page.getByRole("textbox", { name: e.answer, exact: true });
    await answer.fill(essay.model.join("\n\n"));
    await expect(page.getByText(e.wordStatus(320, 300).split(":")[1].trim(), { exact: false })).toBeVisible();
    await page.getByRole("button", { name: e.checkDraft, exact: true }).click();
    await expect(page.getByText(e.noDraftIssues)).toBeVisible();
    await page.getByText(e.showModel, { exact: true }).click();
    await expect(page.getByText(essay.model[0]).nth(0)).toBeVisible();
    await clean(page, writes, "essay");
    // Keyboard: the checklist is a set of real checkboxes.
    const first = page.getByRole("checkbox").first();
    await first.focus(); await page.keyboard.press("Space");
    await expect(first).toBeChecked();
    await page.getByRole("button", { name: e.deleteDraft, exact: true }).click();
    await expect(answer).toHaveValue("");
    await expect(page.getByText(e.draftDeleted)).toBeVisible();
    expect(await page.evaluate(() => Object.keys(localStorage).filter(key => key.includes("writing") || key.includes("draft")))).toEqual([]);
    expect(writes).toEqual([]);
  });

  test(`Academic Task 1: bar chart with a text table, table and process (${theme})`, async ({ page, context }) => {
    await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const writes = watchWrites(page);
    await openTask(page, byId<LongTask>("w3-chart-transport").title);
    await expect(page.getByRole("img", { name: /Main way of travelling/ })).toBeVisible();
    await page.getByText(e.chartText, { exact: true }).click();
    await expect(page.getByRole("row", { name: /Bicycle 10% 25%/ })).toBeVisible();
    await clean(page, writes, "bar");
    await openTask(page, byId<LongTask>("w3-chart-spending").title);
    await expect(page.getByRole("table", { name: /Share of household spending/ })).toBeVisible();
    await clean(page, writes, "table");
    const process = byId<LongTask>("w3-chart-recycling"); if (process.chart?.kind !== "process") throw new Error("fixture");
    await openTask(page, process.title);
    await expect(page.getByText(process.chart.steps.at(-1)!)).toBeVisible();
    await clean(page, writes, "process");
  });
}

test("email and letter tasks show the incoming email and the bullet points", async ({ page, context }) => {
  await asLearner(context);
  const email = byId<LongTask>("w3-email-supplier");
  await openTask(page, email.title);
  await expect(page.getByText(email.email!.subject)).toBeVisible();
  const letter = byId<LongTask>("w3-letter-sports-centre");
  await openTask(page, letter.title);
  await expect(page.getByRole("listitem").filter({ hasText: /describe the problems/i })).toBeVisible();
});

test("a guest can write an exam task without any save request", async ({ page }) => {
  const writes = watchWrites(page);
  const message = byId<LongTask>("w3-message-dinner");
  await openTask(page, message.title, "/guest/writing");
  await page.getByRole("textbox", { name: e.answer, exact: true }).fill(message.model[0]);
  await page.getByRole("button", { name: e.checkDraft, exact: true }).click();
  await expect(page.getByText(e.noDraftIssues)).toBeVisible();
  expect(writes).toEqual([]);
});

test("large text on a phone: every task type fits and the main action stays in view", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only.");
  await asLearner(context);
  await page.addInitScript(() => { localStorage.setItem("tenglish-text-size", "L"); localStorage.setItem("theme", "dark"); });
  for (const id of ["w3-picture-everyday", "w3-message-late", "w3-email-conference", "w3-letter-reference", "w3-chart-transport", "w3-chart-spending", "w3-chart-recycling", "w3-essay-ielts-museums"]) {
    await openTask(page, byId<{ title: string }>(id).title);
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
    if (id.startsWith("w3-picture")) await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id).toBe(true);
  }
});

// V2 review captures: each task type at 375/768/1440 in both themes, the list, and a checked picture.
test("WRITING-003 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.WRITING003_RUN || info.project.name !== "desktop", "Set WRITING003_RUN to capture; one project is enough.");
  test.setTimeout(300_000); mkdirSync(out, { recursive: true });
  await asLearner(context);
  const kinds = [["picture", "w3-picture-describe"], ["message", "w3-message-dinner"], ["email", "w3-email-office-move"], ["letter", "w3-letter-neighbour"], ["bar", "w3-chart-transport"], ["table", "w3-chart-spending"], ["process", "w3-chart-recycling"], ["essay", "w3-essay-ielts-volunteer"]] as const;
  for (const theme of ["light", "dark"] as const) for (const width of [375, 768, 1440]) {
    await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await page.goto("/home/writing");
    await expect(async () => { await examLabel(page).click(); await expect(page.getByRole("button", { name: new RegExp(`^${e.open}:`) }).first()).toBeVisible({ timeout: 1_000 }); }).toPass({ timeout: 15_000 });
    await page.screenshot({ path: resolve(out, `list-${width}-${theme}.png`), fullPage: true });
    for (const [kind, id] of kinds) {
      await openTask(page, byId<{ title: string }>(id).title);
      if (kind !== "picture") { await page.getByText(e.planner, { exact: true }).click(); await page.getByRole("button", { name: e.checkDraft, exact: true }).click(); }
      else { await page.getByRole("textbox", { name: e.answer, exact: true }).fill("a speaker talk to colleagues"); await page.getByRole("button", { name: w.check, exact: true }).click(); }
      await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}.png`), fullPage: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${kind} overflow ${width}`).toBe(true);
    }
  }
});
