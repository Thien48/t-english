import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { japaneseKanaCopy } from '@/i18n/japanese-kana';
import { optionFeedbackCopy } from '@/i18n/option-feedback';

// CONTENT-018: a wrong pick shows why that option is wrong, then why the key is right.
const copy = optionFeedbackCopy.vi;
const q = japaneseKanaCopy.vi.quiz;
const checks = async (page: Page) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
};

for (const theme of ['light', 'dark'] as const) test(`option feedback after a wrong pick (${theme})`, async ({ page }, info) => {
  await page.addInitScript(theme => {
    localStorage.setItem('theme', theme);
    localStorage.setItem('tenglish-locale', 'vi');
    Math.random = () => 0.42;
  }, theme);
  const both = async (name: string) => {
    await expect(page.getByText(copy.whyWrong).first()).toBeVisible();
    await expect(page.getByText(copy.whyRight).first()).toBeVisible();
    await checks(page);
    await page.screenshot({ path: info.outputPath(`${name}-${theme}.png`), fullPage: true });
  };

  // Comprehension (Minna reading): lesson 1, question 1 - the first option shown is not the key.
  await page.goto('/guest/japanese-reading');
  const question = page.locator('main section').filter({ has: page.locator(':scope > h3') }).first();
  await question.getByRole('button').first().click();
  await expect(question.getByText('Chưa đúng', { exact: true })).toBeVisible();
  await both('reading');

  // Riki test: the key of question 1 is ひとつ.
  await page.goto('/guest/japanese-riki');
  await page.getByRole('group', { name: 'Phần học' }).getByRole('button', { name: /Kiểm tra/ }).click();
  const first = page.locator('main section').filter({ has: page.locator(':scope > h3', { hasText: /^Câu 1\/20/ }) });
  await first.getByRole('button').filter({ hasNotText: 'ひとつ' }).first().click();
  await both('riki-test');

  // Minna practice: answer questions until one pick is wrong.
  await page.goto('/guest/japanese-practice');
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  for (let n = 0; n < 10; n++) {
    await page.keyboard.press('1');
    await expect(page.getByText(/^(Chính xác!|Chưa đúng\.)$/)).toBeVisible();
    if (await page.getByText(copy.whyWrong).count()) break;
    await page.keyboard.press('Enter');
  }
  await both('practice');

  // Kana practice (generated): the note names the kana of the picked reading.
  await page.goto('/guest/japanese-kana');
  await page.getByRole('button', { name: q.tab }).click();
  await page.getByRole('button', { name: q.start }).click();
  const feedback = page.getByText(/^Chưa đúng/);
  for (let n = 0; n < 20; n++) {
    await page.getByRole('group', { name: q.prompt }).getByRole('button').first().click();
    await expect(page.getByRole('button', { name: q.next })).toBeFocused();
    if (await feedback.count()) break;
    await page.keyboard.press('Enter');
  }
  await expect(feedback).toBeVisible();
  await checks(page);
  await page.screenshot({ path: info.outputPath(`kana-${theme}.png`), fullPage: true });

  // English grammar drill: the Vietnamese note of the picked option, labelled as AI-written.
  await page.goto('/guest/grammar');
  await page.getByRole('button', { name: 'Mở: Thì hiện tại hoàn thành' }).click();
  await page.getByRole('button', { name: /Luyện tập · 8 bài tập/ }).click();
  await page.getByRole('radio', { name: 'Did' }).check({ force: true });
  await page.getByRole('button', { name: 'Kiểm tra' }).click();
  await expect(page.getByText(`(${copy.aiWritten})`)).toBeVisible();
  await both('english-grammar');
});
