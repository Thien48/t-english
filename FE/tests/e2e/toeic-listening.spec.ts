import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { toeicListeningSets } from "@/features/listening/toeic-listening";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import { goToStep } from "./lesson-steps";

const x = listeningToeicCopy.vi;
// Controlled speech: every utterance starts and ends shortly after speak(); texts are recorded.
async function installSpeech(page: Page) {
  await page.addInitScript(() => {
    const spoken: string[] = []; Object.assign(window, { __spoken: spoken });
    class Utterance { lang = ""; rate = 1; pitch = 1; voice = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { getVoices: () => [], cancel() {}, speak(u: Utterance) { spoken.push(u.text); setTimeout(() => { u.onstart?.(); setTimeout(() => u.onend?.(), 20); }, 10); } } });
  });
}
const spoken = (page: Page) => page.evaluate(() => (window as typeof window & { __spoken: string[] }).__spoken);

test("TOEIC Part 3 conversation: play the script, answer A–D, then see the transcript", async ({ page, context, progress }, testInfo) => {
  await installSpeech(page); await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/listening"); await page.getByRole("radio", { name: x.toeic, exact: true }).check();
  await expect(page.getByRole("heading", { name: x.title })).toBeVisible();
  const set = toeicListeningSets[1]; if (set.part === 2) throw new Error("fixture");
  await page.getByRole("button", { name: `Bắt đầu nghe: ${set.title}`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.getByRole("button", { name: x.playScript, exact: true }).click();
  await expect.poll(() => spoken(page)).toEqual(set.lines.map(line => line.text));
  await expect(page.getByRole("button", { name: x.playScript, exact: true })).toBeEnabled();
  await expect(page.getByText(x.transcriptAfter, { exact: true })).toHaveCount(0);
  for (const [index, q] of set.questions.entries()) { await goToStep(page, index + 1); await page.getByRole("group", { name: `${index + 1}. ${q.prompt}`, exact: true }).getByRole("radio").nth(q.correctIndex).check(); }
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await expect(page.getByRole("heading", { name: new RegExp(`3/3$`) })).toBeFocused();
  await page.getByText(x.transcriptAfter, { exact: true }).click(); await expect(page.getByText(set.lines[0].text)).toBeVisible();
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="toeic-listening-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(progress.requests.filter(r => r.method !== "GET")).toEqual([]);
  await page.getByRole("button", { name: "Về danh sách bài nghe", exact: true }).click();
  await expect(page.getByRole("button", { name: `Bắt đầu nghe: ${set.title}`, exact: true })).toBeFocused();
  if (testInfo.project.name === "mobile") await page.screenshot({ path: testInfo.outputPath("toeic-listening-library.png") });
});
test("TOEIC Part 2 hides responses until checking", async ({ page, context }) => {
  await installSpeech(page); await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/listening"); await page.getByRole("radio", { name: x.toeic, exact: true }).check();
  const set = toeicListeningSets[0]; if (set.part !== 2) throw new Error("fixture");
  await page.getByRole("button", { name: `Bắt đầu nghe: ${set.title}`, exact: true }).click();
  const first = page.getByRole("group", { name: `${x.question} 1`, exact: true });
  await expect(first.getByText(set.items[0].responses[0])).toHaveCount(0);
  await first.getByRole("button", { name: `${x.playItem} 1` }).click();
  await expect.poll(() => spoken(page)).toEqual([set.items[0].prompt, ...set.items[0].responses.map((r, i) => `${"ABC"[i]}. ${r}`)]);
});
