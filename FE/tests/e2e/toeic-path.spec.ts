import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const axe = async (page: import('@playwright/test').Page) => (await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()).violations;

for (const theme of ['light', 'dark'] as const) {
  test(`TOEIC path: start, current week and deep links (${theme})`, async ({ page }, info) => {
    await page.addInitScript(value => { localStorage.setItem('theme', value); localStorage.setItem('tenglish-locale', 'vi'); }, theme);
    await page.goto('/guest/toeic-path');
    await expect(page.getByRole('heading', { level: 1, name: 'Lộ trình TOEIC 650' })).toBeVisible();
    expect(await axe(page)).toEqual([]);
    await page.getByRole('button', { name: /Biết cơ bản/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tuần 9/52' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`week-${theme}.png`), fullPage: true });

    // Continue opens the first word set of the week, ready to practise.
    await page.getByRole('link', { name: /^Tiếp tục:/ }).click();
    await expect(page).toHaveURL(/\/guest\/word-sets$/);
    await expect(page.getByRole('heading', { level: 1, name: /^A2 · / })).toBeVisible();
    await expect(page.getByRole('button', { name: /Luyện tập Dễ/ })).toBeVisible();

    // The TOEIC listening set opens directly from a later week.
    await page.goto('/guest/toeic-path');
    // The week grid shows the current stage; pick stage 1C to reach week 21.
    await page.getByRole('radio', { name: /Cầu nối bài thi/ }).check();
    await page.getByRole('button', { name: /^Tuần 21,/ }).click();
    await page.getByRole('link', { name: 'Part 2 · Question–response at the office', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Question–response at the office/ }).first()).toBeVisible();
  });
}

test('TOEIC path keeps the current week and Continue above the fold at 375x667 (signed in)', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport');
  await context.addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
  await page.addInitScript(() => { localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish.toeicPath', JSON.stringify({ start: 1, done: {} })); });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/home/toeic-path');
  const cta = page.getByRole('link', { name: /^Tiếp tục:/ });
  await expect(cta).toBeVisible();
  const box = (await cta.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(667);
  await page.screenshot({ path: info.outputPath('mobile-week.png') });
  await page.getByRole('link', { name: 'Nguyên âm đơn', exact: true }).click();
  await expect(page.getByRole('tab', { name: /Monophthongs/ })).toHaveAttribute('aria-selected', 'true');
  // The English home shows the path with this week's progress.
  await page.goto('/home/english');
  await expect(page.getByRole('link', { name: 'Tiếp tục: Tuần 1' })).toBeVisible();
});
