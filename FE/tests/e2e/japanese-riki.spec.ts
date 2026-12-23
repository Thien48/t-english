import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

// JPN-018: Riki N5 course (vocabulary, grammar, reading by lesson).
const axe = (page: Page) => new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const smallTargets = (page: Page) => page.locator('main button').evaluateAll(nodes => nodes.filter(node => {
  const box = node.getBoundingClientRect();
  return box.width > 0 && (box.width < 44 || box.height < 44);
}).map(node => node.textContent || node.getAttribute('aria-label')));
const checks = async (page: Page) => {
  expect(await smallTargets(page)).toEqual([]);
  expect(await noOverflow(page)).toBe(true);
  expect((await axe(page)).violations).toEqual([]);
};

for (const theme of ['light', 'dark'] as const) for (const size of ['M', 'L'] as const) {
  test(`Riki N5 course ${theme} ${size}`, async ({ page }, info) => {
    if (info.project.name === 'mobile') await page.setViewportSize({ width: 375, height: 667 });
    await page.addInitScript(({ theme, size }) => {
      localStorage.setItem('theme', theme);
      localStorage.setItem('tenglish-text-size', size);
      localStorage.setItem('tenglish-locale', 'vi');
    }, { theme, size });
    await page.goto('/guest/japanese-riki');
    await expect(page.getByRole('heading', { level: 1, name: 'Khóa Riki N5' })).toBeVisible();
    await expect(page.locator('.learning-sidebar a[aria-current="page"]')).toHaveAttribute('href', '/guest/japanese-riki');
    await expect(page.getByRole('button', { name: 'Bài 1', exact: true })).toHaveAttribute('aria-pressed', 'true');
    const parts = page.getByRole('group', { name: 'Phần học' });
    await expect(parts.getByRole('button', { name: /Từ vựng/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { level: 3, name: '私' })).toBeVisible();
    await checks(page);
    await page.screenshot({ path: info.outputPath(`riki-vocabulary-${theme}-${size}.png`), fullPage: true });

    const field = page.getByRole('searchbox');
    await field.fill('truong cap 3');
    await expect(page.getByRole('heading', { level: 3, name: '高校', exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Bài 15', exact: true }).click();
    await expect(field).toHaveValue('');
    await field.fill('truong cap 3');
    await expect(page.getByRole('heading', { level: 3, name: '高校', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(1);
    await checks(page);
    await field.press('Escape');
    await expect(field).toHaveValue('');
    await page.getByRole('button', { name: 'Bài 1', exact: true }).click();

    await parts.getByRole('button', { name: /Ngữ pháp/ }).click();
    await expect(page.getByRole('heading', { level: 3, name: /N1 は N2 です/ })).toBeVisible();
    await checks(page);

    await page.getByRole('button', { name: 'Bài 9', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: /Bài 9/ })).toBeFocused();
    // Grammar kanji carry furigana, like the reading passages.
    await expect(page.locator('article p[lang="ja"] ruby').first()).toBeVisible();
    await checks(page);
    await page.screenshot({ path: info.outputPath(`riki-grammar-${theme}-${size}.png`), fullPage: true });
    await parts.getByRole('button', { name: /Đọc hiểu/ }).click();
    await expect(page.locator('#riki-reading-passage')).toBeVisible();
    await page.getByRole('button', { name: 'Xem bản dịch' }).click();
    const questions = page.locator('main section').filter({ has: page.locator(':scope > h3', { hasText: /Câu \d\/4/ }) });
    await expect(questions).toHaveCount(4);
    for (let index = 0; index < 4; index++) {
      await questions.nth(index).getByRole('button').first().click();
      await expect(questions.nth(index).getByText(/^(Đúng|Chưa đúng)$/)).toBeVisible();
    }
    await expect(page.getByText(/^Bạn đúng \d\/4 câu$/)).toBeVisible();
    await page.getByRole('button', { name: 'Xem đáp án' }).first().click();
    await expect(page.getByRole('button', { name: 'Ẩn đáp án' })).toHaveAttribute('aria-expanded', 'true');
    await checks(page);
    await page.screenshot({ path: info.outputPath(`riki-reading-${theme}-${size}.png`), fullPage: true });

    await page.getByRole('button', { name: 'Bài tiếp theo' }).click();
    await expect(page.getByRole('button', { name: 'Bài 10', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Xem đáp án' })).toHaveCount(0);

    await parts.getByRole('button', { name: /Kanji/ }).click();
    await expect(page.getByRole('group', { name: 'Chữ học trong bài' })).toBeVisible();
    await checks(page);
    await page.screenshot({ path: info.outputPath(`riki-kanji-${theme}-${size}.png`), fullPage: true });

    // Exercises: lesson 22 has none yet; lesson 1 homework has an instruction, a listening item and its transcript.
    await parts.getByRole('button', { name: /Bài tập/ }).click();
    await page.getByRole('button', { name: 'Bài 22', exact: true }).click();
    await expect(page.getByText('Bài này chưa có bài tập kèm đáp án.')).toBeVisible();
    await page.getByRole('button', { name: 'Bài 1', exact: true }).click();
    const sets = page.getByRole('group', { name: 'Bộ bài tập' });
    await sets.getByRole('button', { name: /Về nhà/ }).click();
    await expect(page.getByText('Bài 3: Nghe và chọn đúng sai.')).toBeVisible();
    const listening = page.locator('main section').filter({ has: page.locator(':scope > h3', { hasText: /^Câu 1\// }) });
    await expect(listening.getByRole('button', { name: 'Nghe câu 1' })).toBeVisible();
    await listening.getByRole('button', { name: 'O', exact: true }).click();
    await expect(listening.getByText('Lời thoại')).toBeVisible();
    await checks(page);
    await page.screenshot({ path: info.outputPath(`riki-exercises-${theme}-${size}.png`), fullPage: true });

    // Tests: lesson 1 opens the kanji test for lessons 1-3; the mid-course test shows a reading passage instruction.
    await parts.getByRole('button', { name: /Kiểm tra/ }).click();
    const tests = page.getByRole('group', { name: 'Chọn đề kiểm tra' });
    await expect(tests.getByRole('button', { name: /Kanji · Bài 1–3/ })).toHaveAttribute('aria-pressed', 'true');
    const firstTest = page.locator('main section').filter({ has: page.locator(':scope > h3', { hasText: /^Câu 1\/20/ }) });
    await firstTest.getByRole('button', { name: /ひとつ/ }).click();
    await expect(firstTest.getByText('Đúng', { exact: true })).toBeVisible();
    await checks(page);
    await page.screenshot({ path: info.outputPath(`riki-tests-${theme}-${size}.png`), fullPage: true });
  });
}
