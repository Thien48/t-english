import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

for (const width of [375, 768, 1440]) for (const theme of ['light', 'dark']) for (const size of ['S', 'M', 'L']) {
  test(`Study table ${width} ${theme} ${size}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(config => {
      localStorage.setItem('theme', config.theme);
      localStorage.setItem('tenglish-text-size', config.size);
      localStorage.setItem('tenglish-locale', 'vi');
    }, { theme, size });
    await page.goto('/guest/japanese');
    await page.getByRole('button', { name: 'Chọn 一', exact: true }).click();
    await page.getByRole('button', { name: 'Bảng ôn tập', exact: true }).click();
    await expect(page.locator('[data-study-row]')).toHaveCount(10);
    const capture = async (name: string, fullPage = false) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage });
    };
    await page.getByRole('table').scrollIntoViewIfNeeded();
    await capture('table');
    await page.getByRole('button', { name: 'Chỉ chữ đã chọn · 1' }).click();
    await expect(page.locator('[data-study-row]')).toHaveCount(1);
    await expect(page.locator('ruby').first()).toBeVisible();
    const bounds = await page.getByRole('table').locator('button, a').evaluateAll(nodes => nodes.map(node => ({ w: node.getBoundingClientRect().width, h: node.getBoundingClientRect().height })));
    for (const box of bounds) { expect(box.w).toBeGreaterThanOrEqual(44); expect(box.h).toBeGreaterThanOrEqual(44); }
    const rubySpacing = await page.getByRole('table').locator('p[lang="ja"]').evaluateAll(nodes => nodes.every(node => parseFloat(getComputedStyle(node).lineHeight) / parseFloat(getComputedStyle(node).fontSize) >= 2));
    expect(rubySpacing).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capture('selected-examples', true);
    const selection = page.getByRole('button', { name: 'Bỏ chọn 一', exact: true });
    await selection.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('table').getByRole('button', { name: 'Nghe イチ', exact: true })).toBeFocused();
    expect(await page.getByRole('table').getByRole('button', { name: 'Nghe イチ', exact: true }).evaluate(node => getComputedStyle(node).outlineStyle)).toBe('solid');
    const results = await new AxeBuilder({ page }).include('table').withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations).toEqual([]);
    await selection.click();
    await expect(page.getByText('Chưa chọn chữ nào. Quay lại danh sách để chọn chữ muốn ôn.')).toBeVisible();
    await capture('empty');
    await page.getByRole('button', { name: 'Về danh sách' }).click();
    await expect(page.locator('[data-kanji-select]')).toHaveCount(10);
    await page.getByRole('button', { name: 'Bảng ôn tập', exact: true }).click();
    await page.getByRole('button', { name: 'Trang sau', exact: true }).click();
    await expect(page.locator('[data-study-row]')).toHaveCount(10);
    await page.getByRole('searchbox').fill('曜');
    await expect(page.locator('[data-study-row]')).toHaveCount(1);
    await expect(page.getByRole('table').getByText('Không có âm đọc.')).toBeVisible();
    await page.getByRole('searchbox').fill('zzzz');
    await expect(page.getByText('Không tìm thấy chữ phù hợp.')).toBeVisible();
  });
}

test('Study table audio uses linked kana and stops on view/paging changes', async ({ page }) => {
  await page.addInitScript(() => {
    const state = { spoken: [] as string[], cancels: 0 };
    Object.assign(window, { studySpeech: state });
    class Utterance { lang = ''; rate = 1; voice = null; onstart: (() => void) | null = null; onend = null; onerror = null; constructor(public text: string) {} }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: Utterance });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => [{ lang: 'ja-JP', name: 'Japanese fixture' }],
      cancel: () => { state.cancels++; },
      speak: (utterance: Utterance) => { state.spoken.push(utterance.text); utterance.onstart?.(); },
    } });
  });
  await page.goto('/guest/japanese');
  await page.getByRole('searchbox').fill('一');
  await page.getByRole('button', { name: 'Bảng ôn tập', exact: true }).click();
  const table = page.getByRole('table');
  await table.getByRole('button', { name: 'Nghe イチ', exact: true }).click();
  await table.getByRole('button', { name: 'Nghe ひとつ', exact: true }).click();
  await table.getByRole('button', { name: 'Nghe Từ ví dụ 一', exact: true }).click();
  await table.getByRole('button', { name: 'Nghe Câu ví dụ これは東京一のインドレストランです。', exact: true }).click();
  expect(await page.evaluate(() => (window as unknown as { studySpeech: { spoken: string[] } }).studySpeech.spoken)).toEqual(['いち', 'ひとつ', 'いち', 'これはとうきょういちのインドレストランです。']);
  await expect(table.getByRole('button', { name: 'Chọn 一', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Danh sách', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đang phát âm' })).toHaveCount(0);
  await page.getByRole('searchbox').fill('');
  await page.getByRole('button', { name: 'Bảng ôn tập', exact: true }).click();
  await table.getByRole('button', { name: 'Nghe イチ', exact: true }).click();
  await page.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đang phát âm' })).toHaveCount(0);
});

test('Study table account selection survives group and view switches', async ({ page, context }) => {
  await context.addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
  await page.goto('/home/japanese');
  await page.getByRole('button', { name: 'Bảng ôn tập', exact: true }).click();
  await page.getByRole('combobox', { name: 'Cụm Kanji', exact: true }).click();
  await page.getByRole('option', { name: '20 · Cụm cuối', exact: true }).click();
  await expect(page.locator('[data-study-row]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Chọn 会', exact: true }).click();
  await page.getByRole('button', { name: 'Danh sách', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Bỏ chọn 会', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Bảng ôn tập', exact: true }).click();
  await page.getByRole('button', { name: 'Chỉ chữ đã chọn · 1' }).click();
  await expect(page.locator('[data-study-row]')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Bỏ chọn 会', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

for (const [locale, name] of [['en', 'Study table'], ['es', 'Tabla de estudio'], ['ja', '学習表']] as const) test(`Study table locale ${locale}`, async ({ page }) => {
  await page.addInitScript(locale => localStorage.setItem('tenglish-locale', locale), locale);
  await page.goto('/guest/japanese');
  await page.getByRole('button', { name, exact: true }).click();
  await expect(page.locator('[data-study-row]')).toHaveCount(10);
  await expect(page.getByRole('table').getByRole('columnheader', { name: 'On', exact: true })).toBeVisible();
});
