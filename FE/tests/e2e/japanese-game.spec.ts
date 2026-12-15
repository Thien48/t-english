import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

async function openGame(page: import('@playwright/test').Page) {
  await page.goto('/guest/japanese');
  await page.getByRole('button', { name: 'Chọn 一', exact: true }).click();
  await page.getByRole('button', { name: 'Chơi game', exact: true }).click();
  await page.getByRole('combobox', { name: 'Âm cần luyện', exact: true }).click();
  await page.getByRole('option', { name: 'On', exact: true }).click();
}

for (const width of [375, 768, 1440]) for (const theme of ['light', 'dark']) for (const size of ['S', 'M', 'L']) {
  test(`Kanji game ${width} ${theme} ${size}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(config => { localStorage.setItem('theme', config.theme); localStorage.setItem('tenglish-text-size', config.size); localStorage.setItem('tenglish-locale', 'vi'); }, { theme, size });
    await openGame(page);
    const game = page.getByRole('region', { name: 'Luyện bắn Kanji', exact: true });
    const capture = async (name: string) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true });
    };
    await capture('setup');
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
    const input = game.getByRole('textbox', { name: 'Đáp án · On', exact: true });
    await expect(input).toBeFocused();
    await expect(game.getByRole('button', { name: /^Nghe / })).toHaveCount(0);
    expect(await input.evaluate(node => getComputedStyle(node).outlineStyle)).toBe('solid');
    await capture('playing');
    await input.fill('ich');
    await page.keyboard.press('Escape');
    await expect(game.getByRole('heading', { name: 'Đã tạm dừng' })).toBeVisible();
    await capture('paused');
    await game.getByRole('button', { name: 'Tiếp tục chơi', exact: true }).click();
    await expect(input).toHaveValue('ich');
    await expect(input).toBeFocused();
    await input.fill('wrong');
    await input.press('Enter');
    await expect(game.getByRole('heading', { name: 'Chưa chính xác', exact: true })).toBeVisible();
    await expect(game.getByRole('heading', { name: 'Đáp án hợp lệ · On', exact: true })).toBeVisible();
    await expect(game.getByRole('button', { name: 'Nghe いち', exact: true })).toBeVisible();
    const boxes = await game.locator('button, input, summary').evaluateAll(nodes => nodes.filter(node => node.getClientRects().length).map(node => ({ w: node.getBoundingClientRect().width, h: node.getBoundingClientRect().height })));
    expect(boxes.every(box => box.w >= 44 && box.h >= 44)).toBe(true);
    await capture('feedback');
    await game.getByRole('button', { name: 'Câu tiếp theo', exact: true }).first().click();
    await expect(game.getByRole('heading', { name: 'Kết quả lượt chơi', exact: true })).toBeFocused();
    await expect(game.getByText('0%', { exact: true })).toBeVisible();
    await capture('results');
    const review = game.locator('[data-review-target]');
    await review.getByText('Xem đáp án và ví dụ', { exact: true }).click();
    await review.getByRole('textbox', { name: 'Nhập ôn lại 一 · On', exact: true }).fill('ichi');
    await review.getByRole('button', { name: 'Kiểm tra', exact: true }).click();
    await expect(review.getByText('Đúng rồi!', { exact: true })).toBeVisible();
    await expect(game.getByText('0%', { exact: true })).toBeVisible();
    await capture('review');
    const a11y = await new AxeBuilder({ page }).include('section[aria-labelledby]').withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(a11y.violations).toEqual([]);
    await game.getByRole('button', { name: 'Chơi lại các câu cần ôn · 1', exact: true }).click();
    await input.fill('ｲﾁ');
    await input.press('Enter');
    await expect(game.getByRole('heading', { name: 'Kết quả lượt chơi', exact: true })).toBeVisible();
    await expect(game.getByText('100%', { exact: true })).toBeVisible();
    await expect(game.getByText(/Kết quả lượt đầu: 0 \/ 1 · 0%/)).toBeVisible();
    await expect(game.getByRole('button', { name: 'Chơi lại các câu cần ôn · 0', exact: true })).toBeDisabled();
    await game.getByRole('button', { name: 'Thoát game', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Chơi game', exact: true })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Bỏ chọn 一', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
}

test('Kanji game timeout, hidden pause, IME and double submit preserve scoring', async ({ page }) => {
  await openGame(page);
  await page.getByRole('combobox', { name: 'Thời gian mỗi câu', exact: true }).click();
  await page.getByRole('option', { name: '15 giây', exact: true }).click();
  await page.clock.install();
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  const input = page.getByRole('textbox', { name: 'Đáp án · On', exact: true });
  await input.fill('ichi');
  await input.dispatchEvent('compositionstart');
  await input.press('Enter');
  await expect(input).toBeVisible();
  await expect(page.getByText('Trúng mục tiêu!', { exact: true })).toHaveCount(0);
  await input.dispatchEvent('compositionend');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(page.getByRole('heading', { name: 'Đã tạm dừng' })).toBeVisible();
  await page.clock.runFor(20000);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); });
  await page.getByRole('button', { name: 'Tiếp tục chơi', exact: true }).click();
  await expect(page.getByRole('timer')).toContainText('15 giây');
  await expect(input).toHaveValue('ichi');
  await page.clock.runFor(15100);
  await expect(page.getByRole('heading', { name: 'Chưa kịp trả lời', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Câu tiếp theo', exact: true }).first().click();
  await expect(page.locator('[data-review-target]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Chơi lại các câu cần ôn · 1', exact: true }).click();
  await input.fill('ichi'); // Common reading only: rare イツ is no longer accepted.
  await input.evaluate(node => { const form = (node as HTMLInputElement).form!; form.requestSubmit(); form.requestSubmit(); });
  await page.clock.runFor(1300); // correct state stays visible for 1.2s
  await expect(page.getByText('100%', { exact: true })).toBeVisible();
  await expect(page.getByText('1 / 1', { exact: true })).toBeVisible();
});

test('Kanji game has an explicit all-catalog choice and no empty start', async ({ page }) => {
  await page.goto('/guest/japanese');
  await page.getByRole('button', { name: 'Chơi game', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Bắt đầu', exact: true })).toBeDisabled();
  await page.getByRole('combobox', { name: 'Chọn bộ chữ', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('combobox', { name: 'Chọn bộ chữ', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('combobox', { name: 'Chọn bộ chữ', exact: true }).click();
  await page.getByRole('listbox').hover();
  await page.getByRole('listbox').evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
  await page.mouse.click(5, 5);
  await expect(page.getByRole('combobox', { name: 'Chọn bộ chữ', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('button', { name: 'Bắt đầu', exact: true })).toBeDisabled();
  await page.getByRole('combobox', { name: 'Chọn bộ chữ', exact: true }).click();
  await page.getByRole('option', { name: 'Toàn bộ catalog · 190', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: '318 mục tiêu' })).toBeVisible();
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await page.getByRole('button', { name: 'Chưa nhớ', exact: true }).click();
  await page.getByRole('button', { name: 'Chơi lại từ đầu', exact: true }).click();
  await expect(page.getByRole('textbox', { name: /Đáp án/ })).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0');
});

test('Kanji game feedback/review audio uses source kana and cleans up independently of score', async ({ page }) => {
  await page.addInitScript(() => {
    const state = { spoken: [] as string[], cancels: 0, japanese: true, failed: false };
    Object.assign(window, { gameSpeech: state });
    class Utterance { lang = ''; voice = null; rate = 1; onstart: (() => void) | null = null; onend = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: Utterance });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => state.japanese ? [{ lang: 'ja-JP', name: 'Japanese fixture' }] : [{ lang: 'en-GB', name: 'English fixture' }],
      cancel: () => { state.cancels++; },
      speak: (utterance: Utterance) => { state.spoken.push(utterance.text); if (state.failed) utterance.onerror?.(); else utterance.onstart?.(); },
    } });
  });
  await openGame(page);
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Nghe / })).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Đáp án · On', exact: true }).fill('wrong');
  await page.getByRole('button', { name: 'Bắn', exact: true }).click();
  await page.getByRole('button', { name: 'Nghe いち', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Nghe いち', exact: true })).toHaveAttribute('aria-pressed', 'true');
  // A playback that replaces another waits a moment after the cancel (use-japanese-speech.ts).
  const spoken = () => page.evaluate(() => (window as unknown as { gameSpeech: { spoken: string[] } }).gameSpeech.spoken);
  await page.getByRole('button', { name: 'Nghe Từ ví dụ 一', exact: true }).click();
  await expect.poll(spoken).toEqual(['いち', 'いち']);
  await page.getByRole('button', { name: 'Nghe Câu ví dụ これは東京一のインドレストランです。', exact: true }).click();
  await expect.poll(spoken).toEqual(['いち', 'いち', 'これはとうきょういちのインドレストランです。']);
  await page.getByRole('button', { name: 'Câu tiếp theo', exact: true }).first().click();
  await expect(page.getByRole('status').filter({ hasText: 'Đang phát âm' })).toHaveCount(0);
  await page.getByText('Xem đáp án và ví dụ', { exact: true }).click();
  await page.evaluate(() => { (window as unknown as { gameSpeech: { failed: boolean } }).gameSpeech.failed = true; });
  await page.getByRole('button', { name: 'Nghe いち', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Không phát được âm thanh' })).toBeVisible();
  await page.evaluate(() => { const state = (window as unknown as { gameSpeech: { failed: boolean; japanese: boolean } }).gameSpeech; state.failed = false; state.japanese = false; });
  await page.getByRole('button', { name: 'Nghe いち', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Chưa có giọng tiếng Nhật' })).toBeVisible();
  await expect(page.getByText('0%', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Thoát game', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Bỏ chọn 一', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('Kanji game account enters with selected pool and excludes missing Kun', async ({ page, context }) => {
  await context.addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
  await page.goto('/home/japanese');
  await page.getByRole('searchbox').fill('駅');
  await page.getByRole('button', { name: 'Chọn 駅', exact: true }).click();
  await page.getByRole('button', { name: 'Chơi game', exact: true }).click();
  await page.getByRole('combobox', { name: 'Âm cần luyện', exact: true }).click();
  await page.getByRole('option', { name: 'Kun', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Bắt đầu', exact: true })).toBeDisabled();
  await page.getByRole('combobox', { name: 'Âm cần luyện', exact: true }).click();
  await page.getByRole('option', { name: 'On', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: '1 mục tiêu' })).toBeVisible();
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(page.locator('[data-game-target]')).toHaveText('駅');
  await page.getByRole('button', { name: 'Thoát game', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Bỏ chọn 駅', exact: true })).toBeVisible();
});

for (const [locale, open, title, start] of [
  ['en', 'Play game', 'Kanji typing shooter', 'Start'],
  ['es', 'Jugar', 'Juego de escritura kanji', 'Empezar'],
  ['ja', 'ゲーム', '漢字タイピング', '開始'],
] as const) test(`Kanji game locale ${locale}`, async ({ page }) => {
  await page.addInitScript(locale => localStorage.setItem('tenglish-locale', locale), locale);
  await page.goto('/guest/japanese');
  await page.locator('[data-kanji-select]').first().click();
  await page.getByRole('button', { name: open, exact: true }).click();
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  await page.getByRole('button', { name: start, exact: true }).click();
  await expect(page.locator('[data-game-target]')).toHaveText('一');
});

test('Kanji game correct hit animates optionally and remains usable on a short mobile viewport', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 480 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGame(page);
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  const input = page.getByRole('textbox', { name: 'Đáp án · On', exact: true });
  await input.fill('ichi');
  await input.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await input.press('Enter');
  await expect(page.getByText('Trúng mục tiêu!', { exact: true })).toBeVisible();
  expect(await page.locator('[data-game-target]').evaluate(node => getComputedStyle(node).animationName)).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.locator('[data-game-target]').evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  await page.screenshot({ path: info.outputPath('hit-short-mobile.png'), fullPage: true });
  await page.clock.runFor(1300); // correct state stays visible for 1.2s
  await expect(page.getByText('100%', { exact: true })).toBeVisible();
});

test('Kanji game keeps a green check visible when the answer is correct', async ({ page }, info) => {
  await openGame(page);
  await page.clock.install();
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  const stage = page.locator('[data-game-stage]');
  const input = page.getByRole('textbox', { name: 'Đáp án · On', exact: true });
  await input.fill('ichi');
  await input.press('Enter');
  await expect(stage).toHaveAttribute('data-result', 'correct');
  await expect(stage.getByRole('status')).toBeVisible();
  await page.screenshot({ path: info.outputPath('game-correct.png') });
  // The correct state stays visible (not a 350ms flash) before advancing.
  await page.clock.runFor(800);
  await expect(stage).toHaveAttribute('data-result', 'correct');
  await page.clock.runFor(600);
  await expect(page.getByText('100%', { exact: true })).toBeVisible();
});

test('Kanji game shows a red cross when the answer is wrong', async ({ page }, info) => {
  await openGame(page);
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  const input = page.getByRole('textbox', { name: 'Đáp án · On', exact: true });
  await input.fill('zzz');
  await input.press('Enter');
  await expect(page.locator('[data-game-stage]')).toHaveAttribute('data-result', 'wrong');
  await page.screenshot({ path: info.outputPath('game-wrong.png') });
});
