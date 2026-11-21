import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { quizLexicon } from "@/features/ipa/quiz-lexicon";
import { containsSound } from "@/features/ipa/quiz";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";

async function questionDetails(page: Page, wrong: boolean) {
  const prompt = (await page.getByRole("heading", { level: 1 }).textContent())!;
  const group = ipaLessonGroups.find(candidate => candidate.lessons.some(lesson => prompt.includes(lesson.symbol)))!;
  const symbol = group.lessons.find(lesson => prompt.includes(lesson.symbol))!.symbol;
  const names = await page.getByRole("radio").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label")!.replace(/^Chọn /, "")));
  const options = names.map(name => quizLexicon.find(entry => entry.word === name)!);
  const correct = options.find(option => containsSound(option, symbol) === prompt.startsWith("Bạn nghe"))!;
  return { prompt, symbol, group: group.slug, correct, chosen: wrong ? options.find(option => option.word !== correct.word)! : correct };
}
function escapeRegex(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

test("lesson-card quiz keeps all ten questions on the selected sound and its contrast", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: "Kiểm tra âm /iː/", exact: true }).click();
  await expect(page.getByText("Tập trung vào âm /iː/ và phân biệt với /ɪ/.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  for (let index = 0; index < 10; index++) {
    const question = await questionDetails(page, false);
    expect(question.symbol).toBe("/iː/");
    const contrastCount = question.prompt.startsWith("Bạn nghe") ? 3 : 1;
    const optionWords = await page.getByRole("radio").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label")!.replace(/^Chọn /, "")));
    expect(optionWords.map(word => quizLexicon.find(entry => entry.word === word)!).filter(option => containsSound(option, "/ɪ/") && !containsSound(option, "/iː/")).length).toBe(contrastCount);
    await page.getByRole("radio", { name: `Chọn ${question.correct.word}`, exact: true }).check();
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await expect(page.getByRole("status")).toContainText("/ɪ/");
    await page.getByRole("button", { name: index === 9 ? "Xem kết quả" : "Câu sau", exact: true }).click();
  }
  await expect(page.getByText("10/10 đúng", { exact: true })).toBeVisible();
});

test("the /eɪ/ video quiz contrasts /iː/ while keeping /eɪ/ as the target", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ipa");
  await page.getByRole("tab", { name: /Diphthongs/ }).click();
  await page.getByRole("button", { name: "Kiểm tra âm /eɪ/", exact: true }).click();
  await expect(page.getByText("Tập trung vào âm /eɪ/ và phân biệt với /iː/.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  for (let index = 0; index < 10; index++) {
    const question = await questionDetails(page, false);
    expect(question.symbol).toBe("/eɪ/");
    const contrastCount = question.prompt.startsWith("Bạn nghe") ? 3 : 1;
    expect(question.chosen).toBe(question.correct);
    const optionWords = await page.getByRole("radio").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label")!.replace(/^Chọn /, "")));
    expect(optionWords.map(word => quizLexicon.find(entry => entry.word === word)!).filter(option => containsSound(option, "/iː/") && !containsSound(option, "/eɪ/")).length).toBe(contrastCount);
    await page.getByRole("radio", { name: `Chọn ${question.correct.word}`, exact: true }).check();
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await expect(page.getByRole("status")).toContainText("/iː/");
    await page.getByRole("button", { name: index === 9 ? "Xem kết quả" : "Câu sau", exact: true }).click();
  }
  await expect(page.getByText("10/10 đúng", { exact: true })).toBeVisible();
});

for (const theme of ["light", "dark"] as const) test(`balanced IPA quiz, wrong-answer practice, Guide and playback in ${theme}`, async ({ page, context, progress, completions }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => {
    localStorage.setItem("theme", value);
    class Utterance { lang = ""; rate = 1; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak() {}, cancel() {} } });
  }, theme);
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: "Làm bài kiểm tra" }).click();
  await expect(page.getByRole("checkbox", { name: /Nghe và nhận diện/ })).toBeChecked();
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  const missedPrompts: string[] = [];
  const groups = new Set<string>();
  for (let index = 0; index < 10; index++) {
    const question = await questionDetails(page, index < 3);
    groups.add(question.group);
    await expect(page.getByRole("heading", { name: question.prompt, exact: true })).toBeFocused();
    await expect(page.getByRole("button", { name: "Kiểm tra đáp án" })).toBeDisabled();
    if (index < 3) missedPrompts.push(question.prompt);
    if (index === 0) {
      await page.screenshot({ path: testInfo.outputPath("quiz-question-initial.png"), fullPage: true });
      const questionAudio = page.getByRole("button", { name: "Nghe câu hỏi", exact: true });
      if (await questionAudio.count()) {
        await questionAudio.click();
        await expect(questionAudio).toBeDisabled();
        await expect(page.getByText(/Đang phát:/)).toHaveCount(0);
      }
      // Test native radio keyboard navigation as well as direct selection.
      await page.getByRole("radio").first().focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("radio").nth(1)).toBeChecked();
      await page.getByRole("button", { name: "Câu sau", exact: true }).click();
      await page.getByRole("button", { name: "Câu trước", exact: true }).click();
      await expect(page.getByRole("radio").nth(1)).toBeChecked();
    }
    await page.getByRole("radio", { name: `Chọn ${question.chosen.word}`, exact: true }).check();
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await expect(page.getByRole("status")).toBeFocused();
    if (index === 0 && theme === "dark") {
      await expect(page.locator(".ipa-answer-option.wrong")).toHaveCSS("color", "rgb(102, 23, 33)");
      await expect(page.locator(".ipa-answer-option.wrong small")).toHaveCSS("color", "rgb(166, 38, 52)");
    }
    if (index === 0) {
      const wordAudio = page.getByRole("button", { name: `Nghe phát âm từ ${question.chosen.word}`, exact: true });
      await wordAudio.click();
      await expect(wordAudio).toBeDisabled();
      await expect(page.getByText(/Đang phát:/)).toHaveCount(0);
      const guideButton = page.getByRole("button", { name: new RegExp(`^Guide âm ${escapeRegex(question.symbol)} cho từ`) }).first();
      await guideButton.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(guideButton).toBeFocused();
      expect((await new AxeBuilder({ page }).include(".ipa-quiz-question").analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath("quiz-question-feedback.png"), fullPage: true });
    }
    await page.getByRole("button", { name: index === 9 ? "Xem kết quả" : "Câu sau", exact: true }).click();
  }
  expect(groups.size).toBe(8);
  await expect(page.getByText("7/10 đúng", { exact: true })).toBeVisible();
  await expect(page.locator(".ipa-skill-report > div")).toHaveCount(8);
  expect((await new AxeBuilder({ page }).include(".ipa-result-card").analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Luyện lại 3 câu sai" }).click();
  await expect(page.getByText(/Ôn câu sai · Câu 1 \/ 3/)).toBeVisible();
  for (let index = 0; index < 3; index++) {
    const question = await questionDetails(page, false);
    expect(missedPrompts).toContain(question.prompt);
    await page.getByRole("radio", { name: `Chọn ${question.chosen.word}`, exact: true }).check();
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await page.getByRole("button", { name: index === 2 ? "Xem kết quả" : "Câu sau", exact: true }).click();
  }
  await expect(page.getByText("3/3 đúng", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Luyện lại.*câu sai/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Làm đề mới" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Thoát quiz" }).click();
  await expect(page.getByRole("heading", { name: "IPA Pronunciation Lab" })).toBeVisible();
  expect(progress.requests.filter(request => request.method !== "GET")).toEqual([]);
  expect(completions.requests.filter(request => request.method === "PUT")).toEqual([]);
});
