import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

// JPN-007: Japanese <-> Vietnamese translator with synthetic API fixtures (no MyMemory traffic).
const axe = async (page: Page) => (await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const smallTargets = (page: Page) => page.locator('main form button, main [role="combobox"], main a[href^="https://mymemory"]').evaluateAll(nodes => nodes
  .filter(node => { const box = node.getBoundingClientRect(); return box.width > 0 && (box.width < 44 || box.height < 44); })
  .map(node => node.textContent || node.getAttribute('aria-label')));

async function translator(page: Page, { status = 200 }: { status?: number } = {}) {
  const posts: unknown[] = [];
  await page.route('**/api/v1/auth/csrf', route => route.fulfill({ status: 200, json: { token: 'fixture-csrf', headerName: 'X-XSRF-TOKEN' }, headers: { 'Cache-Control': 'no-store' } }));
  await page.route('**/api/v1/translate/reading', async route => {
    expect(route.request().headers()['x-xsrf-token']).toBe('fixture-csrf');
    const { text } = route.request().postDataJSON() as { text: string };
    return route.fulfill({ status: 200, json: { reading: `Romaji ${text}` }, headers: { 'Cache-Control': 'no-store' } });
  });
  await page.route('**/api/v1/translate', async route => {
    const request = route.request();
    expect(request.method()).toBe('POST');
    expect(request.headers()['x-xsrf-token']).toBe('fixture-csrf');
    const body = request.postDataJSON() as { text: string; direction: 'ja-vi' | 'vi-ja' };
    posts.push(body);
    if (status !== 200) return route.fulfill({ status, contentType: 'application/problem+json', body: JSON.stringify({ status, title: 'Error' }) });
    const translation = body.direction === 'ja-vi' ? `ăn (${body.text})` : '私はご飯を食べます';
    return route.fulfill({ status: 200, json: { ...body, translation, source: 'MyMemory', sourceUrl: 'https://mymemory.translated.net/' }, headers: { 'Cache-Control': 'no-store' } });
  });
  return posts;
}

async function open(page: Page, path: string, theme: 'light' | 'dark', size: 'M' | 'L' = 'M') {
  await page.addInitScript(([value, textSize]) => {
    localStorage.setItem('theme', value!); localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish-text-size', textSize!);
  }, [theme, size] as const);
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1, name: 'Dịch tiếng Nhật' })).toBeVisible();
}

for (const [width, height] of [[375, 667], [768, 1024], [1440, 900]] as const) for (const theme of ['light', 'dark'] as const) {
  test(`JPN-007 translator ${width} ${theme}: both directions, forms, targets and contrast`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix');
    await page.setViewportSize({ width, height });
    const posts = await translator(page);
    await open(page, '/guest/japanese-translate', theme);
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page)).toEqual([]);
    expect(await axe(page)).toEqual([]);

    await page.getByRole('textbox', { name: 'Văn bản Tiếng Nhật' }).fill('食べます');
    // Romaji appears while typing, before any translation request.
    await expect(page.getByText('Romaji 食べます')).toBeVisible();
    expect(posts).toHaveLength(0);
    await page.getByRole('button', { name: 'Dịch', exact: true }).click();
    await expect(page.getByText('ăn (食べます)')).toBeVisible();
    const forms = page.getByRole('region', { name: '食べます たべます' });
    await expect(forms.getByRole('row', { name: /Thể て 食べて たべて/ })).toBeVisible();
    await expect(forms.getByRole('row', { name: /Thể điều kiện \(ば\) 食べれば/ })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page)).toEqual([]);
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`translate-${width}-${theme}.png`), fullPage: true });

    // Two panes side by side only when there is room.
    const [left, right] = await page.locator('main form [data-translate-pane]').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()));
    if (width === 1440) expect(Math.abs(left.y - right.y)).toBeLessThan(2); else expect(right.y).toBeGreaterThan(left.y + left.height - 1);

    await page.getByRole('button', { name: 'Đổi chiều: dịch Tiếng Việt sang Tiếng Nhật' }).click();
    await expect(page.getByRole('textbox', { name: 'Văn bản Tiếng Việt' })).toHaveValue('ăn (食べます)');
    await page.getByRole('textbox', { name: 'Văn bản Tiếng Việt' }).fill('Tôi ăn cơm');
    await page.getByRole('button', { name: 'Dịch', exact: true }).click();
    await expect(page.getByText('私はご飯を食べます')).toBeVisible();
    await expect(page.getByText('Các thể chỉ có khi dịch từ tiếng Nhật.')).toBeVisible();
    expect(posts).toEqual([{ text: '食べます', direction: 'ja-vi' }, { text: 'Tôi ăn cơm', direction: 'vi-ja' }]);
  });
}

test('JPN-007 translator: adjective forms, disabled levels and keyboard', async ({ page }) => {
  await translator(page);
  await open(page, '/guest/japanese-translate', 'light');
  const level = page.getByRole('combobox', { name: 'Trình độ' });
  await level.focus();
  await level.press('Enter');
  await expect(page.getByRole('option', { name: 'N4 · sẽ có sau' })).toHaveAttribute('data-disabled', '');
  await page.keyboard.press('Escape');
  await expect(level).toHaveText(/N5/);
  const input = page.getByRole('textbox', { name: 'Văn bản Tiếng Nhật' });
  await input.fill('元気');
  await input.press('Control+Enter');
  await expect(page.getByRole('row', { name: /Phủ định 元気じゃない げんきじゃない 元気じゃありません げんきじゃありません/ })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
});

test('JPN-007 translator: provider errors are explained and nothing overflows at 320px with L text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await translator(page, { status: 503 });
  await open(page, '/guest/japanese-translate', 'dark', 'L');
  await page.getByRole('textbox', { name: 'Văn bản Tiếng Nhật' }).fill('こんにちは');
  await page.getByRole('button', { name: 'Dịch', exact: true }).click();
  await expect(page.getByRole('main').getByRole('alert')).toHaveText('Dịch vụ dịch đang không phản hồi. Hãy thử lại sau.');
  expect(await noOverflow(page)).toBe(true);
  expect(await axe(page)).toEqual([]);
});

test('JPN-007 translator is in the signed-in Japanese navigation', async ({ page }) => {
  await page.context().addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
  await translator(page);
  await open(page, '/home/japanese-translate', 'light');
  await expect(page.getByRole('link', { name: /Dịch/ }).first()).toBeVisible();
  await page.getByRole('textbox', { name: 'Văn bản Tiếng Nhật' }).fill('行きます');
  await page.getByRole('button', { name: 'Dịch', exact: true }).click();
  await expect(page.getByRole('row', { name: /Thể て 行って いって/ })).toBeVisible();
});
