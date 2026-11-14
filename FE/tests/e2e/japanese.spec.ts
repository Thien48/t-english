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
    await expect(page.locator('[data-kanji-select]')).toHaveCount(10);
    await expect(page.locator('html')).toHaveAttribute('data-text-size', size);
    const readingBounds = await page.locator('[data-app-card] button[aria-label^="Nghe "]').evaluateAll(buttons => buttons.every(button => {
      const card = button.closest('[data-app-card]')!.getBoundingClientRect();
      const bounds = button.getBoundingClientRect();
      return bounds.width >= 44 && bounds.height >= 44 && bounds.right <= card.right + 1 && bounds.left >= card.left - 1;
    }));
    expect(readingBounds).toBe(true);
    const search = page.getByRole('searchbox');
    await search.fill('国');
    await expect(page.getByRole('button', { name: 'Chọn 国' })).toHaveCount(1);
    await page.getByRole('button', { name: 'Chọn kết quả tìm kiếm' }).click();
    await expect(page.getByRole('button', { name: 'Bỏ chọn 国' })).toHaveAttribute('aria-pressed', 'true');
    await search.fill('');
    await expect(page.getByRole('status').filter({ hasText: 'Đã chọn' })).toContainText('1 / 97');
    await search.fill('zzzz');
    await expect(page.getByText('Không tìm thấy chữ phù hợp.')).toBeVisible();
    await search.fill('');
    await search.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('combobox', { name: 'Cụm Kanji', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Chọn kết quả tìm kiếm' })).toBeFocused();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: info.outputPath('catalog.png'), fullPage: true });
    await page.getByRole('button', { name: 'Xem ví dụ' }).first().click();
    await expect(page.locator('ruby').first()).toBeVisible();
    await expect(page.getByRole('dialog')).toBeVisible();
    const bounds = await page.getByRole('dialog').boundingBox();
    expect(Math.abs(bounds!.x + bounds!.width / 2 - width / 2)).toBeLessThan(2);
    await expect(page.getByRole('button', { name: 'Đóng' })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('examples.png') });
    expect((await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Xem ví dụ' }).first()).toBeFocused();
    expect((await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    await context.addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
    await page.goto('/home/japanese');
    await expect(page.locator('[data-kanji-select]')).toHaveCount(10);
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

test('full catalog groups, pagination and filtered selection preserve the exact 97-character scope', async ({ page }) => {
  await page.goto('/guest/japanese');
  await expect(page.getByText('Bộ kanji N5 tuyển chọn · 97', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Chọn kết quả tìm kiếm', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đã chọn' })).toContainText('97 / 97');
  await page.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Bỏ chọn 百', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Bỏ chọn tất cả', exact: true }).click();
  await page.getByRole('combobox', { name: 'Cụm Kanji', exact: true }).click();
  await page.getByRole('option', { name: '20 · Cụm cuối', exact: true }).click();
  await expect(page.locator('[data-kanji-select]')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Chọn 間', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Chọn 会', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Chọn kết quả tìm kiếm', exact: true }).click();
  await page.getByRole('searchbox').fill('会');
  await expect(page.getByRole('button', { name: 'Bỏ chọn 会', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status').filter({ hasText: 'Đã chọn' })).toContainText('2 / 97');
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
  await page.goto('/guest/japanese');
  await page.getByRole('searchbox').fill('一');
  const selection = page.getByRole('button', { name: 'Chọn 一', exact: true });
  await page.getByRole('button', { name: 'Nghe イチ', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đang tải giọng tiếng Nhật' })).toBeVisible();
  await expect(page.getByText('Chưa có giọng tiếng Nhật', { exact: false })).toHaveCount(0);
  await page.evaluate(() => { (window as unknown as { japaneseSpeechFixture: { japanese: boolean } }).japaneseSpeechFixture.japanese = true; });
  await expect(page.getByRole('button', { name: 'Nghe イチ', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status').filter({ hasText: 'Đang phát âm' })).toBeVisible();
  await page.getByRole('button', { name: 'Nghe ひとつ', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Nghe イチ', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await expect(selection).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('ひと-', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Xem ví dụ' }).click();
  await page.getByRole('button', { name: 'Nghe Từ ví dụ 一', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('status').filter({ hasText: 'Đang phát âm' })).toBeVisible();
  await page.getByRole('button', { name: 'Nghe Câu ví dụ これは東京一のインドレストランです。', exact: true }).click();
  const spoken = await page.evaluate(() => (window as unknown as { japaneseSpeechFixture: { spoken: { text: string; lang: string }[] } }).japaneseSpeechFixture.spoken);
  expect(spoken).toEqual([
    { text: 'いち', lang: 'ja-JP' }, { text: 'ひとつ', lang: 'ja-JP' },
    { text: 'いち', lang: 'ja-JP' }, { text: 'これはとうきょういちのインドレストランです。', lang: 'ja-JP' },
  ]);
  await page.keyboard.press('Escape');
  await expect(selection).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => { (window as unknown as { japaneseSpeechFixture: { japanese: boolean } }).japaneseSpeechFixture.japanese = false; });
  await page.getByRole('button', { name: 'Nghe イチ', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Chưa có giọng tiếng Nhật' })).toBeVisible();
});
