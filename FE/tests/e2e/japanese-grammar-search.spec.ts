import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

// JPN-006: grammar search with JLPT level and grammar type filters on the guest Japanese grammar page.
const axe = (page: Page) => new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const smallTargets = (page: Page) => page.locator('main [role="search"] :is(button, input[type="search"], label:has(input[type="radio"])), main [aria-labelledby="minna-grammar-results"] button')
  .evaluateAll(nodes => nodes.filter(node => {
    const box = node.getBoundingClientRect();
    return box.width > 0 && (box.width < 44 || box.height < 44);
  }).map(node => node.textContent || node.getAttribute('aria-label')));

for (const width of [375, 768, 1440]) for (const theme of ['light', 'dark'] as const) {
  test(`grammar search ${width}px ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit width matrix');
    await page.setViewportSize({ width, height: width === 375 ? 667 : 1000 });
    await page.addInitScript(value => { localStorage.setItem('theme', value); localStorage.setItem('tenglish-locale', 'vi'); }, theme);
    await page.goto('/guest/japanese-grammar');
    const search = page.getByRole('search', { name: 'Tìm ngữ pháp' });
    await expect(search).toBeVisible();
    expect(await smallTargets(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`search-idle-${width}-${theme}.png`) });

    // Search by pattern: results replace the section view.
    await search.getByRole('searchbox', { name: 'Tìm mẫu câu' }).fill('てください');
    const results = page.getByRole('region', { name: 'Kết quả tìm kiếm' });
    await expect(results.getByText(/\/ 138 mẫu ngữ pháp/)).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Mục lục ngữ pháp' })).toHaveCount(0);
    // The data writes "V て ください"; search ignores the spaces.
    await expect(results.getByRole('listitem').first()).toContainText(/て\s*ください/);
    expect(await smallTargets(page)).toEqual([]);
    expect(await noOverflow(page)).toBe(true);
    await page.screenshot({ path: info.outputPath(`search-results-${width}-${theme}.png`), fullPage: true });
    expect((await axe(page)).violations).toEqual([]);

    // Type filter (AppSelect) and level radio group, keyboard reachable.
    await search.getByRole('combobox', { name: 'Loại ngữ pháp' }).click();
    await page.getByRole('option', { name: /Thể て/ }).click();
    await expect(results.getByRole('listitem').first()).toContainText('Thể て');
    // Radix returns focus to the select trigger after it closes; wait for that, or Space would reopen the list.
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(search.getByRole('combobox', { name: 'Loại ngữ pháp' })).toBeFocused();
    await search.getByRole('radio', { name: 'N3' }).focus();
    await page.keyboard.press('Space');
    await expect(search.getByRole('radio', { name: 'N3' })).toBeChecked();
    await expect(results.getByText(/Chưa có mẫu ngữ pháp cấp N3/)).toBeVisible();
    await page.screenshot({ path: info.outputPath(`search-empty-level-${width}-${theme}.png`) });
    expect((await axe(page)).violations).toEqual([]);

    // Clear returns to the sections; opening a result's group lands on that section.
    await results.getByRole('button', { name: 'Xóa tìm kiếm' }).click();
    await expect(page.getByRole('navigation', { name: 'Mục lục ngữ pháp' })).toBeVisible();
    await search.getByRole('searchbox', { name: 'Tìm mẫu câu' }).fill('bài 18');
    await results.getByRole('button', { name: 'Mở cả nhóm' }).first().click();
    await expect(page.getByRole('navigation', { name: 'Mục lục ngữ pháp' })).toBeVisible();
    await expect(page.locator('section[id^="grammar-"] h2')).toBeFocused();
  });
}

test('grammar search at large text on a phone', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit width matrix');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.addInitScript(() => { localStorage.setItem('tenglish-text-size', 'L'); localStorage.setItem('tenglish-locale', 'vi'); });
  await page.goto('/guest/japanese-grammar');
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'L');
  await page.getByRole('searchbox', { name: 'Tìm mẫu câu' }).fill('muon');
  await expect(page.getByRole('region', { name: 'Kết quả tìm kiếm' }).getByRole('listitem').first()).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  expect(await smallTargets(page)).toEqual([]);
  await page.screenshot({ path: info.outputPath('search-results-375-L.png'), fullPage: true });
});
