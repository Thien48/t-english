import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

// JPN-016: Minna reading comprehension passages for lessons 26-50.
const axe = (page: Page) => new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const smallTargets = (page: Page) => page.locator('main button').evaluateAll(nodes => nodes.filter(node => {
  const box = node.getBoundingClientRect();
  return box.width > 0 && (box.width < 44 || box.height < 44);
}).map(node => node.textContent || node.getAttribute('aria-label')));

for (const theme of ['light', 'dark'] as const) for (const size of ['M', 'L'] as const) {
  test(`Japanese reading ${theme} ${size}`, async ({ page }, info) => {
    await page.addInitScript(({ theme, size }) => {
      localStorage.setItem('theme', theme);
      localStorage.setItem('tenglish-text-size', size);
      localStorage.setItem('tenglish-locale', 'vi');
    }, { theme, size });
    await page.goto('/guest/japanese-reading');
    await expect(page.getByRole('heading', { level: 1, name: 'Đọc hiểu' })).toBeVisible();
    await expect(page.locator('.learning-sidebar a[aria-current="page"]')).toHaveAttribute('href', '/guest/japanese-reading');
    const levels = page.getByRole('group', { name: 'Cấp độ JLPT' });
    await expect(levels.getByRole('button', { name: 'N5', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Bài 1', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await levels.getByRole('button', { name: 'N4', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Bài 26', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Bài 1', exact: true })).toHaveCount(0);
    await expect(page.locator('main ruby').first()).toBeVisible();

    const toggle = page.getByRole('button', { name: 'Xem bản dịch' });
    await toggle.click();
    await expect(page.getByRole('button', { name: 'Ẩn bản dịch' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText('Bản dịch tiếng Việt')).toBeVisible();

    const questions = page.locator('main section').filter({ has: page.locator(':scope > h3') });
    await expect(questions).toHaveCount(3);
    for (let index = 0; index < 3; index++) {
      await questions.nth(index).getByRole('button').first().click();
      await expect(questions.nth(index).getByText(/^(Đúng|Chưa đúng)$/)).toBeVisible();
    }
    await expect(page.getByText(/^Bạn đúng \d\/3 câu$/)).toBeVisible();
    expect(await smallTargets(page)).toEqual([]);
    expect(await noOverflow(page)).toBe(true);
    expect((await axe(page)).violations).toEqual([]);
    await page.screenshot({ path: info.outputPath(`reading-${theme}-${size}.png`), fullPage: true });

    await page.getByRole('button', { name: 'Bài tiếp theo' }).click();
    await expect(page.getByRole('button', { name: 'Bài 27', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { level: 2, name: /マンション/ })).toBeFocused();
  });
}
