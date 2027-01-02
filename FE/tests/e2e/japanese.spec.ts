import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

for (const width of [375, 768, 1440]) for (const theme of ['light', 'dark']) for (const size of ['S', 'M', 'L']) {
  test(`Japanese sample ${width} ${theme} ${size}`, async ({ page, context }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(({ theme, size }) => {
      localStorage.setItem('theme', theme);
      localStorage.setItem('tenglish-text-size', size);
      localStorage.setItem('tenglish-locale', 'vi');
    }, { theme, size });
    await page.goto('/guest/japanese');
    await expect(page.getByRole('heading', { name: 'Kanji N5', exact: true })).toBeVisible();
    await expect(page.locator('[data-kanji-select]')).toHaveCount(14);
    await expect(page.locator('html')).toHaveAttribute('data-text-size', size);
    const readingBounds = await page.locator('[data-app-card] button[aria-label^="Nghe "]').evaluateAll(buttons => buttons.every(button => {
      const card = button.closest('[data-app-card]')!.getBoundingClientRect();
      const bounds = button.getBoundingClientRect();
      return bounds.width === 0 || (bounds.width >= 44 && bounds.height >= 44 && bounds.right <= card.right + 1 && bounds.left >= card.left - 1);
    }));
    expect(readingBounds).toBe(true);
    const search = page.getByRole('searchbox');
    await search.fill('国');
    await expect(page.getByRole('button', { name: 'Chọn 国' })).toHaveCount(1);
    await page.getByRole('button', { name: 'Chọn kết quả tìm kiếm' }).click();
    await expect(page.getByRole('button', { name: 'Bỏ chọn 国' })).toHaveAttribute('aria-pressed', 'true');
    await search.fill('');
    await expect(page.getByRole('status').filter({ hasText: 'Đã chọn' })).toContainText('1 / 204');
    await search.fill('zzzz');
    await expect(page.getByText('Không tìm thấy chữ phù hợp.')).toBeVisible();
    await search.fill('');
    await search.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Tất cả', exact: true })).toBeFocused();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: info.outputPath('catalog.png'), fullPage: true });
    const sheet = page.locator('[data-kanji-sheet]').first();
    await expect(sheet.getByRole('definition').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('sheet.png') });
    expect((await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    await context.addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
    await page.goto('/home/japanese');
    await expect(page.locator('[data-kanji-select]')).toHaveCount(14);
  });
}

test('home redirects safely when the Spring profile endpoint cannot connect', async ({ page, context }) => {
  const browserErrors: string[] = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  await context.addCookies([
    { name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' },
    { name: 'e2e_backend_down', value: 'true', url: 'http://127.0.0.1:3100' },
  ]);
  await page.goto('/home/japanese');
  await expect(page).toHaveURL(/\/login$/);
  expect(browserErrors).toEqual([]);
});

test('full catalog groups, pagination and filtered selection preserve the exact 116-character scope', async ({ page }) => {
  await page.goto('/guest/japanese');
  await expect(page.getByText('116 chữ · 9 cụm', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Chọn kết quả tìm kiếm', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đã chọn' })).toContainText('116 / 204');
  await page.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Bỏ chọn 日', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-selection-bar]').getByRole('button', { name: 'Bỏ chọn', exact: true }).click();
  await expect(page.locator('[data-kanji-select]')).toHaveCount(19);
  for (let step = 0; step < 6; step++) await page.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(page.locator('[data-kanji-select]')).toHaveCount(10);
  await expect(page.getByRole('button', { name: 'Chọn 大', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Chọn 長', exact: true })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Cụm Kanji' })).toHaveCount(0);
  await page.getByRole('searchbox').fill('会');
  await page.getByRole('button', { name: 'Chọn kết quả tìm kiếm', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Bỏ chọn 会', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status').filter({ hasText: 'Đã chọn' })).toContainText('1 / 204');
  await page.getByRole('searchbox').fill('');
  // JPN-015: the N4 switch shows the 88 kanji of Minna lessons 26-50 in five lesson-range groups.
  const levels = page.getByRole('group', { name: 'Cấp độ JLPT' });
  await levels.getByRole('button', { name: 'N4', exact: true }).click();
  await expect(levels.getByRole('button', { name: 'N4', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Kanji N4', exact: true })).toBeVisible();
  await expect(page.getByText('88 chữ · 5 cụm', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Bài 26–30/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Chọn 場', exact: true })).toBeVisible();
  await levels.getByRole('button', { name: 'N5', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Kanji N5', exact: true })).toBeVisible();
});

test('Japanese reading, word and sentence controls speak exact kana without selecting a card', async ({ page }) => {
  await page.addInitScript(() => {
    const state = { spoken: [] as { text: string; lang: string }[], cancels: 0, japanese: false };
    Object.assign(window, { japaneseSpeechFixture: state });
    class Utterance { lang = ''; rate = 1; voice = null; onstart: (() => void) | null = null; onend = null; onerror = null; constructor(public text: string) {} }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: Utterance });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => state.japanese ? [{ lang: 'ja-JP', name: 'Fixture Japanese' }] : [{ lang: 'en-GB', name: 'Fixture English' }],
      cancel: () => { state.cancels++; },
      speak: (utterance: Utterance) => { state.spoken.push({ text: utterance.text, lang: utterance.lang }); utterance.onstart?.(); },
    } });
  });
  const spoken = () => page.evaluate(() => (window as unknown as { japaneseSpeechFixture: { spoken: { text: string; lang: string }[] } }).japaneseSpeechFixture.spoken);
  await page.goto('/guest/japanese');
  await page.getByRole('searchbox').fill('一');
  // The list card shows one word per reading; the full sheet (second word, example) lives in the dialog.
  await page.getByRole('button', { name: 'Xem đầy đủ 一', exact: true }).click();
  const sheetDialog = page.getByRole('dialog');
  const selection = page.getByRole('button', { name: 'Chọn 一', exact: true });
  const wordIchi = sheetDialog.getByRole('button', { name: 'Nghe 一', exact: true });
  await wordIchi.click();
  await expect(sheetDialog.getByRole('status').filter({ hasText: 'Đang tải giọng tiếng Nhật' })).toBeVisible();
  await expect(page.getByText('Chưa có giọng tiếng Nhật', { exact: false })).toHaveCount(0);
  await page.evaluate(() => { (window as unknown as { japaneseSpeechFixture: { japanese: boolean } }).japaneseSpeechFixture.japanese = true; });
  await expect(wordIchi).toHaveAttribute('aria-pressed', 'true');
  await expect(sheetDialog.getByRole('status').filter({ hasText: 'Đang phát âm' })).toBeVisible();
  await sheetDialog.getByRole('button', { name: 'Nghe 一つ', exact: true }).click();
  await expect(wordIchi).toHaveAttribute('aria-pressed', 'false');
  // Replacing a playback waits a moment after the cancel, so let each one start before the next click.
  await expect.poll(spoken).toEqual([{ text: 'いち', lang: 'ja-JP' }, { text: 'ひとつ', lang: 'ja-JP' }]);
  await expect(selection).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('ひと-', { exact: true })).toHaveCount(0);
  await sheetDialog.locator('[data-sheet-column="on"]').getByRole('button', { name: 'Nghe Ví dụ', exact: true }).click();
  await expect.poll(spoken).toEqual([
    { text: 'いち', lang: 'ja-JP' }, { text: 'ひとつ', lang: 'ja-JP' },
    { text: 'これはとうきょういちのインドレストランです。', lang: 'ja-JP' },
  ]);
  await expect(selection).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => { (window as unknown as { japaneseSpeechFixture: { japanese: boolean } }).japaneseSpeechFixture.japanese = false; });
  await wordIchi.click();
  await expect(sheetDialog.getByRole('status').filter({ hasText: 'Chưa có giọng tiếng Nhật' })).toBeVisible();
});
