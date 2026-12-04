import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { dictationSets, formSets, photoSets } from "@/features/listening/exam-starter-sets";
import { listeningExamCopy } from "@/i18n/listening-exam";
import { goToStep } from "./lesson-steps";

// LISTENING-009: journeys per new item type with controlled speech. Review captures (V2) go to
// docs/reviews/evidence/LISTENING-009/<run>/ when LISTENING009_RUN is set; they are not kept in test-results.
const x = listeningExamCopy.vi;
const run = process.env.LISTENING009_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/LISTENING-009", run);

async function installSpeech(page: Page) {
  await page.addInitScript(() => {
    const spoken: string[] = []; Object.assign(window, { __spoken: spoken });
    class Utterance { lang = ""; rate = 1; pitch = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { getVoices: () => [], cancel() {}, speak(u: Utterance) { spoken.push(u.text); setTimeout(() => { u.onstart?.(); setTimeout(() => u.onend?.(), 20); }, 10); } } });
  });
}
const spoken = (page: Page) => page.evaluate(() => (window as typeof window & { __spoken: string[] }).__spoken);
async function openSet(page: Page, title: string) {
  await page.goto("/home/listening"); await page.getByRole("radio", { name: x.starter, exact: true }).check();
  await expect(page.getByRole("heading", { name: x.starterTitle })).toBeVisible();
  await page.getByRole("button", { name: `Bắt đầu nghe: ${title}`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
}
const clean = async (page: Page, progress: { requests: { method: string }[] }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="exam-listening-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(progress.requests.filter(r => r.method !== "GET")).toEqual([]);
};
const asLearner = (context: Parameters<Parameters<typeof test>[2]>[0]["context"]) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);

for (const theme of ["light", "dark"] as const) {
  test(`dictation: play, type digits or words, check (${theme})`, async ({ page, context, progress }) => {
    await installSpeech(page); await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const set = dictationSets[0]; await openSet(page, set.title);
    await page.getByRole("button", { name: `${x.playItem} 1`, exact: true }).click();
    await expect.poll(() => spoken(page)).toEqual([set.items[0].say]);
    const answers = ["twelve", "15", "twenty five", "40", "one hundred and five"];
    for (const [index, answer] of answers.entries()) { await goToStep(page, index + 1); await page.getByRole("group", { name: new RegExp(`^${index + 1}\\.`) }).getByRole("textbox").fill(answer); }
    await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: /5\/5$/ })).toBeFocused();
    await clean(page, progress);
  });

  test(`photographs: statements are spoken, not printed (${theme})`, async ({ page, context, progress }) => {
    await installSpeech(page); await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const set = photoSets[2]; const item = set.items[0]; await openSet(page, set.title);
    const first = page.getByRole("group", { name: `1. ${x.photo}`, exact: true });
    await expect(first.getByRole("img", { name: `${x.sceneLabel} 1` })).toBeVisible();
    await expect(first.getByText(item.statements[3], { exact: false })).toHaveCount(0);
    await first.getByRole("button", { name: `${x.playStatements} 1`, exact: true }).click();
    await expect.poll(() => spoken(page)).toEqual(item.statements.map((text, i) => `${"ABCD"[i]}. ${text}`));
    for (const [index, photo] of set.items.entries()) { await goToStep(page, index + 1); await page.getByRole("group", { name: `${index + 1}. ${x.photo}`, exact: true }).getByRole("radio").nth(photo.correctIndex).check(); }
    await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: /2\/2$/ })).toBeFocused();
    await clean(page, progress);
  });

  test(`form completion: word limit, evidence, transcript (${theme})`, async ({ page, context, progress }) => {
    await installSpeech(page); await asLearner(context); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    const set = formSets[0]; await openSet(page, set.title);
    await page.getByRole("button", { name: x.playRecording, exact: true }).click();
    await expect.poll(() => spoken(page)).toEqual(set.lines.map(line => line.text));
    for (const [index, field] of set.fields.entries()) {
      await goToStep(page, index + 1);
      await page.getByRole("group", { name: new RegExp(`^${index + 1}\\. ${field.label}`) }).getByRole("textbox").fill(index === 2 ? "monthly membership please" : field.accepted[0]);
    }
    await clean(page, progress);
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    await expect(page.getByRole("heading", { name: /5\/6$/ })).toBeFocused();
    await expect(page.getByText(x.overLimit, { exact: false })).toBeVisible();
    await page.getByText("Lời thoại", { exact: true }).click(); await expect(page.getByText(set.lines[0].text).first()).toBeVisible();
    await clean(page, progress);
  });
}

test("a guest can study a starter set without any save request", async ({ page }) => {
  await installSpeech(page);
  const writes: string[] = []; page.on("request", request => { if (request.method() !== "GET" && request.url().includes("/api/")) writes.push(request.url()); });
  await page.goto("/guest/listening"); await page.getByRole("radio", { name: x.starter, exact: true }).check();
  await page.getByRole("button", { name: `Bắt đầu nghe: ${dictationSets[0].title}`, exact: true }).click();
  await page.getByRole("group", { name: /^1\./ }).getByRole("textbox").fill("12");
  expect(writes).toEqual([]);
});

test("large text on a phone keeps the action bar in view and nothing overflows (each item type)", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only.");
  await installSpeech(page); await asLearner(context);
  await page.addInitScript(() => { localStorage.setItem("tenglish-text-size", "L"); localStorage.setItem("theme", "dark"); });
  for (const title of [dictationSets[3].title, photoSets[5].title, formSets[5].title]) {
    await openSet(page, title);
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
    await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), title).toBe(true);
    const input = page.getByRole("textbox").first();
    if (await input.count()) { await input.focus(); await expect(input).toBeInViewport(); }
  }
});

// V2 review captures: every item type at 375/768/1440 in both themes and at the L text size.
test("LISTENING-009 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.LISTENING009_RUN || info.project.name !== "desktop", "Set LISTENING009_RUN to capture; one project is enough.");
  test.setTimeout(240_000); mkdirSync(out, { recursive: true });
  await installSpeech(page); await asLearner(context);
  const sets = [["dictation", dictationSets[1].title], ["photo", photoSets[4].title], ["form", formSets[4].title]] as const;
  for (const theme of ["light", "dark"] as const) for (const width of [375, 768, 1440]) for (const [kind, title] of sets) {
    await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await openSet(page, title);
    await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}.png`) });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${kind} overflow ${width}`).toBe(true);
  }
  // Every illustration is reviewed on its own (V3 includes image rights: all scenes are original SVG).
  await page.setViewportSize({ width: 768, height: 900 });
  for (const set of photoSets) {
    await openSet(page, set.title);
    for (const [index, item] of set.items.entries()) { await goToStep(page, index + 1); await page.getByRole("img", { name: `${x.sceneLabel} ${index + 1}` }).screenshot({ path: resolve(out, `scene-${item.scene}.png`) }); }
  }
});
