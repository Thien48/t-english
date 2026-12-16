import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { everydayListeningSets } from "@/features/listening/everyday-sets";
import { everydayReadingLessons } from "@/features/reading/everyday-lessons";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import { goToStep } from "./lesson-steps";

const x = listeningToeicCopy.vi;
async function installSpeech(page: Page) {
  await page.addInitScript(() => {
    const spoken: string[] = []; Object.assign(window, { __spoken: spoken });
    class Utterance { lang = ""; rate = 1; pitch = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { getVoices: () => [], cancel() {}, speak(u: Utterance) { spoken.push(u.text); setTimeout(() => { u.onstart?.(); setTimeout(() => u.onend?.(), 20); }, 10); } } });
  });
}
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const theme of ["light", "dark"] as const) test(`everyday listening: own collection, full script, answers and transcript (${theme})`, async ({ page, context }, testInfo) => {
  await installSpeech(page); await page.addInitScript(value => localStorage.setItem("theme", value), theme);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/listening"); await page.getByRole("radio", { name: x.everyday, exact: true }).check();
  await expect(page.getByRole("heading", { name: x.everydayTitle })).toBeVisible(); await expect(page.getByText(x.voice)).toBeVisible();
  await expect(page.getByRole("button", { name: /^Bắt đầu nghe:/ })).toHaveCount(10); expect(await fits(page)).toBe(true);
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="listening-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath(`library-${theme}.png`) });
  const set = everydayListeningSets.find(item => item.part === 4)!;
  await page.getByRole("button", { name: `Bắt đầu nghe: ${set.title}`, exact: true }).click();
  await expect(page.getByText(`${x.everyday} · ${set.level} · ${x.talk}`, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: x.playScript, exact: true }).click();
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __spoken: string[] }).__spoken)).toEqual(set.lines.map(line => line.text));
  for (const [index, q] of set.questions.entries()) { await goToStep(page, index + 1); await page.getByRole("group", { name: `${index + 1}. ${q.prompt}`, exact: true }).getByRole("radio").nth(q.correctIndex).check(); }
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await expect(page.getByRole("heading", { name: /4\/4$/ })).toBeFocused();
  await page.getByText(x.transcriptAfter, { exact: true }).click(); await expect(page.getByText(set.lines[0].text)).toBeVisible();
  expect(await fits(page)).toBe(true); await page.screenshot({ path: testInfo.outputPath(`result-${theme}.png`) });
  await page.getByRole("button", { name: "Về danh sách bài nghe", exact: true }).click();
  await expect(page.getByRole("button", { name: `Bắt đầu nghe: ${set.title}`, exact: true })).toBeFocused();
});

test("a new reading lesson opens with highlighted words and an authored meaning", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/reading"); const lesson = everydayReadingLessons.at(-1)!; const word = lesson.vocabulary.at(-1)!;
  for (const item of everydayReadingLessons) await expect(page.getByRole("button", { name: `Bắt đầu đọc: ${item.title}`, exact: true })).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath("reading-library.png") });
  await page.getByRole("button", { name: `Bắt đầu đọc: ${lesson.title}`, exact: true }).click();
  await page.getByRole("button", { name: word.word, exact: true }).click();
  await expect(page.getByRole("dialog").getByText(word.meaning.vi, { exact: true })).toBeVisible(); expect(await fits(page)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("reading-word.png") });
});
