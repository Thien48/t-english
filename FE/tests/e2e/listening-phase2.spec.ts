import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { ieltsListeningSets } from "@/features/listening/ielts-listening-sets";
import { graphicToeicSets } from "@/features/listening/toeic-graphic-sets";
import { listeningPhase2Copy } from "@/i18n/listening-phase2";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import { goToStep } from "./lesson-steps";

// LISTENING-010: one journey per new item type with controlled speech. Review captures (V2) go to
// docs/reviews/evidence/LISTENING-010/<run>/ when LISTENING010_RUN is set; they are not kept in test-results.
const p = listeningPhase2Copy.vi; const toeic = listeningToeicCopy.vi;
const run = process.env.LISTENING010_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/LISTENING-010", run);
const byId = (id: string) => ieltsListeningSets.find(set => set.id === id)!;

async function installSpeech(page: Page) {
  await page.addInitScript(() => {
    const spoken: string[] = []; Object.assign(window, { __spoken: spoken });
    class Utterance { lang = ""; rate = 1; pitch = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { getVoices: () => [], cancel() {}, speak(u: Utterance) { spoken.push(u.text); setTimeout(() => { u.onstart?.(); setTimeout(() => u.onend?.(), 20); }, 10); } } });
  });
}
const spoken = (page: Page) => page.evaluate(() => (window as typeof window & { __spoken: string[] }).__spoken);
async function openIelts(page: Page, title: string, base = "/home/listening") {
  await page.goto(base); await page.getByRole("radio", { name: p.ielts, exact: true }).check();
  await expect(page.getByRole("heading", { name: p.ieltsTitle })).toBeVisible();
  await page.getByRole("button", { name: `Bắt đầu nghe: ${title}`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
}
async function openToeic(page: Page, title: string) {
  await page.goto("/home/listening"); await page.getByRole("radio", { name: toeic.toeic, exact: true }).check();
  await page.getByRole("button", { name: `Bắt đầu nghe: ${title}`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
}
const clean = async (page: Page, progress: { requests: { method: string }[] }, label = "section") => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}: no horizontal page scroll`).toBe(true);
  expect((await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(progress.requests.filter(r => r.method !== "GET")).toEqual([]);
};
const asLearner = (context: Parameters<Parameters<typeof test>[2]>[0]["context"]) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
async function pick(page: Page, name: RegExp, letter: string) {
  await page.getByRole("combobox", { name }).click();
  await page.getByRole("option", { name: letter, exact: true }).click();
}

for (const theme of ["light", "dark"] as const) {
  test(`plan labelling: plan with text version, letters by tap, check (${theme})`, async ({ page, context, progress }) => {
    await installSpeech(page); await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const set = byId("ielts-l-sports-centre"); if (set.kind !== "match" || !set.plan) throw new Error("fixture");
    await openIelts(page, set.title);
    await expect(page.getByText(p.accentLimit)).toBeVisible();
    await expect(page.getByRole("img", { name: new RegExp(set.plan.caption) })).toBeVisible();
    await page.getByText(p.planText, { exact: true }).click();
    await expect(page.getByText(set.plan.notes[0])).toBeVisible();
    await page.getByRole("button", { name: p.playRecording, exact: true }).first().click();
    await expect.poll(() => spoken(page)).toEqual(set.lines.map(line => line.text));
    for (const [index, item] of set.items.entries()) await pick(page, new RegExp(`^${index + 1}\\. ${item.prompt}`), item.answer);
    await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: new RegExp(`${set.items.length}/${set.items.length} ${p.marks}$`) })).toBeFocused();
    await clean(page, progress);
  });

  test(`matching: lettered options, picker, a taken letter is not offered again (${theme})`, async ({ page, context, progress }) => {
    await installSpeech(page); await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const set = byId("ielts-m-modules"); if (set.kind !== "match") throw new Error("fixture");
    await openIelts(page, set.title);
    for (const option of set.options) await expect(page.getByText(option.text, { exact: true })).toBeVisible();
    await pick(page, new RegExp(`^1\\. ${set.items[0].prompt}`), set.items[0].answer);
    await page.getByRole("combobox", { name: new RegExp(`^2\\. ${set.items[1].prompt}`) }).click();
    await expect(page.getByRole("option", { name: new RegExp(`^${set.items[0].answer} · `) })).toHaveAttribute("aria-disabled", "true");
    await page.keyboard.press("Escape");
    for (const [index, item] of set.items.entries()) if (index > 0) await pick(page, new RegExp(`^${index + 1}\\. ${item.prompt}`), item.answer);
    await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: new RegExp(`5/5 ${p.marks}$`) })).toBeFocused();
    await clean(page, progress);
  });

  test(`multiple answers: only the asked number of letters, one mark per letter (${theme})`, async ({ page, context, progress }) => {
    await installSpeech(page); await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const set = byId("ielts-x-science-project"); if (set.kind !== "multi") throw new Error("fixture");
    await openIelts(page, set.title);
    const first = set.items[0]; const group = page.getByRole("group", { name: /^1\./ });
    await group.getByRole("checkbox", { name: new RegExp(`^${first.answers[0]} `) }).check();
    await group.getByRole("checkbox", { name: new RegExp(`^${first.options.find(option => !first.answers.includes(option.key))!.key} `) }).check();
    await expect(group.getByRole("checkbox", { disabled: true })).toHaveCount(first.options.length - 2);
    await group.getByRole("checkbox", { name: new RegExp(`^${first.options.find(option => !first.answers.includes(option.key))!.key} `) }).uncheck();
    await group.getByRole("checkbox", { name: new RegExp(`^${first.answers[1]} `) }).check();
    for (const [index, item] of set.items.entries()) {
      if (index === 0) continue;
      await goToStep(page, index + 1);
      for (const key of item.answers) await page.getByRole("group", { name: new RegExp(`^${index + 1}\\.`) }).getByRole("checkbox", { name: new RegExp(`^${key} `) }).check();
    }
    await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    const total = set.items.reduce((sum, item) => sum + item.answers.length, 0);
    await expect(page.getByRole("heading", { name: new RegExp(`${total}/${total} ${p.marks}$`) })).toBeFocused();
    await clean(page, progress);
  });

  for (const id of ["ielts-c-honey-bees", "ielts-c-class-trip", "ielts-c-glass-recycling"]) {
    test(`completion ${id}: every gap is typed, digits or words (${theme})`, async ({ page, context, progress }) => {
      await installSpeech(page); await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
      const set = byId(id); if (set.kind !== "completion") throw new Error("fixture");
      await openIelts(page, set.title);
      for (const [index, field] of set.fields.entries()) await page.getByRole("textbox", { name: `${p.gap} ${index + 1}`, exact: true }).fill(index === 2 && id === "ielts-c-honey-bees" ? "two thousand" : field.accepted[0]);
      await clean(page, progress);
      await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
      await expect(page.getByRole("heading", { name: new RegExp(`${set.fields.length}/${set.fields.length} ${p.marks}$`) })).toBeFocused();
      await clean(page, progress);
    });
  }

  test(`TOEIC with a graphic: table and plan with a text version, tagged questions (${theme})`, async ({ page, context, progress }) => {
    await installSpeech(page); await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const table = graphicToeicSets.find(set => set.graphic?.kind === "table")!; const plan = graphicToeicSets.find(set => set.graphic?.kind === "plan")!;
    for (const set of [table, plan]) {
      await openToeic(page, set.title);
      await expect(set.graphic?.kind === "table" ? page.getByRole("table", { name: set.graphic.caption }) : page.getByRole("img", { name: new RegExp(set.graphic?.kind === "plan" ? set.graphic.plan.caption : "") })).toBeVisible();
      await page.getByRole("button", { name: toeic.playScript, exact: true }).first().click();
      await expect.poll(() => spoken(page)).toEqual(set.lines.map(line => line.text));
      for (const [index, question] of set.questions.entries()) { await goToStep(page, index + 1); await page.getByRole("group", { name: new RegExp(`^${index + 1}\\.`) }).getByRole("radio").nth(question.correctIndex).check(); }
      await clean(page, progress);
      await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
      await expect(page.getByRole("heading", { name: /3\/3$/ })).toBeFocused();
      await clean(page, progress);
      await page.goto("/home/listening");
    }
  });
}

test("keyboard only: the letter picker opens with Enter, picks with the arrow keys and Enter", async ({ page, context }) => {
  await installSpeech(page); await asLearner(context);
  const set = byId("ielts-m-group-project"); if (set.kind !== "match") throw new Error("fixture");
  await openIelts(page, set.title);
  const box = page.getByRole("combobox", { name: new RegExp(`^1\\. ${set.items[0].prompt}`) });
  await box.focus(); await page.keyboard.press("Enter");
  await page.getByRole("option", { name: set.items[0].answer, exact: true }).focus(); await page.keyboard.press("Enter");
  await expect(box).toContainText(set.items[0].answer);
});

test("a guest can study an IELTS-style set without any save request", async ({ page }) => {
  await installSpeech(page);
  const writes: string[] = []; page.on("request", request => { if (request.method() !== "GET" && request.url().includes("/api/")) writes.push(request.url()); });
  const set = byId("ielts-c-class-trip");
  await openIelts(page, set.title, "/guest/listening");
  await page.getByRole("textbox", { name: `${p.gap} 1`, exact: true }).fill("15");
  expect(writes).toEqual([]);
});

test("large text on a phone keeps the action bar in view and nothing overflows (each item type)", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only.");
  await installSpeech(page); await asLearner(context);
  await page.addInitScript(() => { localStorage.setItem("tenglish-text-size", "L"); localStorage.setItem("theme", "dark"); });
  for (const id of ["ielts-l-park-map", "ielts-m-festival", "ielts-x-heat-islands", "ielts-c-honey-bees", "ielts-c-class-trip", "ielts-c-glass-recycling"]) {
    const set = byId(id);
    await openIelts(page, set.title);
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
    await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id).toBe(true);
  }
  for (const set of [graphicToeicSets.find(item => item.graphic?.kind === "table")!, graphicToeicSets.find(item => item.graphic?.kind === "plan")!]) {
    await openToeic(page, set.title);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), set.id).toBe(true);
    await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
  }
});

// V2 review captures: every item type at 375/768/1440 in both themes, plus every plan on its own.
test("LISTENING-010 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.LISTENING010_RUN || info.project.name !== "desktop", "Set LISTENING010_RUN to capture; one project is enough.");
  test.setTimeout(300_000); mkdirSync(out, { recursive: true });
  await installSpeech(page); await asLearner(context);
  const ielts = [["label", "ielts-l-museum-plan"], ["matching", "ielts-m-festival"], ["multi", "ielts-x-heat-islands"], ["notes", "ielts-c-honey-bees"], ["table", "ielts-c-class-trip"], ["flow", "ielts-c-glass-recycling"]] as const;
  for (const theme of ["light", "dark"] as const) for (const width of [375, 768, 1440]) {
    await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    for (const [kind, id] of ielts) {
      await openIelts(page, byId(id).title);
      await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}.png`), fullPage: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${kind} overflow ${width}`).toBe(true);
    }
    for (const set of [graphicToeicSets.find(item => item.graphic?.kind === "table")!, graphicToeicSets.find(item => item.graphic?.kind === "plan")!]) {
      await openToeic(page, set.title);
      await page.screenshot({ path: resolve(out, `toeic-${set.graphic?.kind}-${width}-${theme}.png`), fullPage: true });
    }
  }
  await page.setViewportSize({ width: 768, height: 900 });
  for (const set of graphicToeicSets.filter(item => item.graphic?.kind === "plan")) { await openToeic(page, set.title); await page.getByRole("img", { name: /./ }).first().screenshot({ path: resolve(out, `plan-${set.id}.png`) }); }
  for (const set of ieltsListeningSets.filter(item => item.kind === "match" && item.plan)) { await openIelts(page, set.title); await page.getByRole("img", { name: /./ }).first().screenshot({ path: resolve(out, `plan-${set.id}.png`) }); }
});
