import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

// UI-012: TOEIC 650 path layout pilot. Explicit viewport matrix on the desktop project; set UI012_EVIDENCE=<run-id>
// to also write the reviewed captures to docs/reviews/evidence/ui-012/<run-id>/after.
const run = process.env.UI012_EVIDENCE;
const seeded = JSON.stringify({ start: 9, done: { 'w9-grammar': true, 'w9-listening-fox-grapes': true } });
const axe = async (page: Page) => (await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;

async function open(page: Page, { width, height, theme, size = 'M', seed = true }: { width: number; height: number; theme: 'light' | 'dark'; size?: 'M' | 'L'; seed?: boolean }) {
  await page.context().addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
  await page.setViewportSize({ width, height });
  await page.addInitScript(([theme, size, value]) => {
    localStorage.setItem('theme', theme!); localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish-text-size', size!);
    // Seed once per test, so a reload keeps what the test changed.
    if (value && localStorage.getItem('tenglish.toeicPath') === null) localStorage.setItem('tenglish.toeicPath', value);
  }, [theme, size, seed ? seeded : ''] as const);
  await page.goto('/home/toeic-path');
  await expect(page.locator('html')).toHaveAttribute('data-text-size', size);
  await expect(page.locator('html')).toHaveClass(new RegExp(theme));
}
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
function dir(...parts: string[]) { const path = resolve(process.cwd(), '../docs/reviews/evidence/ui-012', run!, 'after', ...parts); mkdirSync(resolve(path, '..'), { recursive: true }); return path; }

for (const [width, height] of [[375, 667], [768, 1024], [1440, 900]] as const) for (const theme of ['light', 'dark'] as const) {
  test(`UI-012 TOEIC path ${width} ${theme}: layout, targets, contrast and captures`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix');
    // Start picker first (no saved start).
    await open(page, { width, height, theme, seed: false });
    await expect(page.getByRole('heading', { level: 2, name: 'Bạn bắt đầu từ đâu?' })).toBeVisible();
    for (const option of await page.getByRole('button', { name: /Tuần \d+$/ }).all()) expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await noOverflow(page)).toBe(true);
    expect(await axe(page)).toEqual([]);
    if (run) await page.screenshot({ path: dir(`start-${width}-${theme}-M.png`), fullPage: true });

    await page.evaluate(value => localStorage.setItem('tenglish.toeicPath', value), seeded);
    await page.reload();
    const heading = page.getByRole('heading', { level: 2, name: 'Tuần 9/52' });
    await expect(heading).toBeVisible();
    await expect(page.getByText(/^2\/\d+ việc/)).toBeVisible();
    const cta = page.getByRole('link', { name: /^Tiếp tục:/ });
    const ctaBox = (await cta.boundingBox())!;
    expect(ctaBox.y + ctaBox.height).toBeLessThanOrEqual(height);
    expect(ctaBox.height).toBeGreaterThanOrEqual(48);
    expect(await noOverflow(page)).toBe(true);

    // Two columns once the content area is wide; one column (week first) otherwise.
    const week = (await page.locator('section[aria-labelledby="toeic-week-title"]').boundingBox())!;
    const overview = (await page.locator('section[aria-labelledby="toeic-stages-title"]').boundingBox())!;
    if (width === 1440) { expect(overview.x).toBeGreaterThan(week.x + week.width - 1); expect(Math.abs(overview.y - week.y)).toBeLessThan(2); }
    else expect(overview.y).toBeGreaterThan(week.y + week.height - 1);

    // Targets: task checkboxes, rows that open a lesson, stage options and week buttons.
    for (const box of await page.locator('[data-path-task] label').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()))) { expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44); }
    // The title link stretches over its card (COURSE-008), so the card is the target.
    for (const link of await page.locator('[data-path-task]').getByRole('link').all()) expect(await link.evaluate(node => { const card = node.closest('div')!; const box = card.getBoundingClientRect(); return parseFloat(getComputedStyle(node, '::after').height) >= box.height - 4 ? box.height : 0; })).toBeGreaterThanOrEqual(44);
    for (const radio of await page.getByRole('radio').all()) expect((await radio.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    for (const button of await page.getByRole('button', { name: /^Tuần \d+,/ }).all()) { const box = (await button.boundingBox())!; expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThanOrEqual(44); }
    // Secondary copy stays at 14px or more.
    for (const text of ['Bộ từ tự đánh dấu xong khi bạn qua bài Dễ (1 sao) hoặc Khó (2 sao). Việc khác, bạn tự đánh dấu.', 'Chọn chặng để xem các tuần', 'Trước điểm bắt đầu']) {
      expect(await page.getByText(text, { exact: true }).evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(14);
    }
    expect(await axe(page)).toEqual([]);
    if (run) { await page.screenshot({ path: dir(`week-${width}-${theme}-M-viewport.png`) }); await page.screenshot({ path: dir(`week-${width}-${theme}-M-full.png`), fullPage: true }); }

    // Pick another stage and look at one of its weeks.
    await page.getByRole('radio', { name: /Cầu nối bài thi/ }).check();
    await expect(page.getByRole('heading', { level: 3, name: 'Các tuần của chặng 1C' })).toBeVisible();
    await page.getByRole('button', { name: /^Tuần 21,/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tuần 21/52' })).toBeFocused();
    await expect(page.getByText('Đang xem tuần 21')).toBeVisible();
    await expect(page.getByRole('link', { name: /^Tiếp tục:/ })).toHaveCount(0);
    expect(await axe(page)).toEqual([]);
    if (run) await page.screenshot({ path: dir(`viewing-${width}-${theme}-M.png`) });
    await page.getByRole('button', { name: 'Về tuần hiện tại' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tuần 9/52' })).toBeVisible();
  });
}

test('UI-012 TOEIC path reflows at 320px and with L text', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix');
  await open(page, { width: 320, height: 640, theme: 'light' });
  await expect(page.getByRole('heading', { level: 2, name: 'Tuần 9/52' })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  for (const [width, height] of [[375, 667], [1440, 900]] as const) for (const theme of ['light', 'dark'] as const) {
    await open(page, { width, height, theme, size: 'L' });
    await expect(page.getByRole('heading', { level: 2, name: 'Tuần 9/52' })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Tiếp tục:/ })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    if (run) await page.screenshot({ path: dir(`week-${width}-${theme}-L-full.png`), fullPage: true });
  }
});

test('UI-012 TOEIC path stage picker and tasks work from the keyboard', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport');
  await open(page, { width: 1440, height: 900, theme: 'light' });
  const first = page.getByRole('radio', { name: /Đời sống và công việc cơ bản/ });
  await expect(first).toBeChecked();
  await first.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /Cầu nối bài thi/ })).toBeChecked();
  await expect(page.getByRole('button', { name: /^Tuần 21,/ })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: /^Tuần 21,/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: 'Tuần 21/52' })).toBeFocused();
  // Tasks tick from the keyboard and keep their state after a reload.
  const grammar = page.getByRole('checkbox', { name: /^Đánh dấu đã xong: / }).first();
  await grammar.focus();
  await page.keyboard.press('Space');
  await expect(grammar).toBeChecked();
  await page.reload();
  await page.getByRole('radio', { name: /Cầu nối bài thi/ }).check();
  await page.getByRole('button', { name: /^Tuần 21, 1\// }).click();
  await expect(page.getByRole('checkbox', { name: /^Đánh dấu đã xong: / }).first()).toBeChecked();
});
