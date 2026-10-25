import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { quizLexicon } from "@/features/ipa/quiz-lexicon";
import { containsSound } from "@/features/ipa/quiz";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";

async function questionDetails(page: Page, wrong: boolean) {
  const prompt = (await page.getByRole("heading", { level: 1 }).textContent())!;
  const symbol = ipaLessonGroups.flatMap(group => group.lessons).find(lesson => prompt.includes(lesson.symbol))!.symbol;
  const names = await page.getByRole("radio").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label")!.replace(/^Chọn /, "")));
  const options = names.map(name => quizLexicon.find(entry => entry.word === name)!);
  const correct = options.find(option => containsSound(option, symbol) === prompt.startsWith("Từ nào"))!;
  return { prompt, symbol, chosen: wrong ? options.find(option => option.word !== correct.word)! : correct };
}

for (const theme of ["light", "dark"] as const) test(`balanced IPA quiz, wrong-answer practice, Guide and playback in ${theme}`, async ({ page, context, progress, completions }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => {
    localStorage.setItem("theme", value);
    class Utterance { lang = ""; rate = 1; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak() {}, cancel() {} } });
  }, theme);
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: "Làm bài quiz" }).click();
  await expect(page.getByRole("checkbox", { name: /Nhận diện âm/ })).toBeChecked();
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  const missedPrompts: string[] = [];
  const groups = new Set<string>();
  for (let index = 0; index < 10; index++) {
    const question = await questionDetails(page, index < 3);
    groups.add((await page.locator(".ipa-quiz-question > p").first().textContent())!.split(" · ")[0]);
    await expect(page.getByRole("heading", { name: question.prompt, exact: true })).toBeFocused();
    await expect(page.getByRole("button", { name: "Kiểm tra đáp án" })).toBeDisabled();
    if (index < 3) missedPrompts.push(question.prompt);
    if (index === 0) {
      const audio = page.getByRole("button", { name: `Nghe phát âm từ ${question.chosen.word}`, exact: true });
      await audio.click();
      await expect(audio).toBeDisabled();
      await expect(page.getByRole("status")).toContainText(`Đang phát: ${question.chosen.word}`);
      await page.getByRole("button", { name: "Dừng phát" }).click();
      // Test native radio keyboard navigation as well as direct selection.
      await page.getByRole("radio").first().focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("radio").nth(1)).toBeChecked();
    }
    await page.getByRole("radio", { name: `Chọn ${question.chosen.word}`, exact: true }).check();
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await expect(page.getByRole("status")).toBeFocused();
    if (index === 0) {
      const guideButton = page.getByRole("button", { name: `Guide âm ${question.symbol}`, exact: true });
      await guideButton.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(guideButton).toBeFocused();
      expect((await new AxeBuilder({ page }).include(".ipa-quiz-question").analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath("quiz-question.png"), fullPage: true });
    }
    await page.getByRole("button", { name: index === 9 ? "Xem kết quả" : "Câu tiếp theo", exact: true }).click();
  }
  expect(groups.size).toBe(8);
  await expect(page.getByText("7/10 đúng", { exact: true })).toBeVisible();
  await expect(page.locator(".ipa-skill-report > div")).toHaveCount(8);
  expect((await new AxeBuilder({ page }).include(".ipa-result-card").analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Luyện lại 3 câu sai" }).click();
  await expect(page.getByText("Ôn câu sai · Câu 1/3", { exact: true })).toBeVisible();
  for (let index = 0; index < 3; index++) {
    const question = await questionDetails(page, false);
    expect(missedPrompts).toContain(question.prompt);
    await page.getByRole("radio", { name: `Chọn ${question.chosen.word}`, exact: true }).check();
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await page.getByRole("button", { name: index === 2 ? "Xem kết quả" : "Câu tiếp theo", exact: true }).click();
  }
  await expect(page.getByText("3/3 đúng", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Luyện lại.*câu sai/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Làm đề mới" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Thoát quiz" }).click();
  await expect(page.getByRole("heading", { name: "IPA Pronunciation Lab" })).toBeVisible();
  expect(progress.requests.filter(request => request.method !== "GET")).toEqual([]);
  expect(completions.requests.filter(request => request.method === "PUT")).toEqual([]);
});
