import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

// VOCAB-019: varied questions and the meaning card of a sentence word. Explicit viewport matrix on the desktop project.
const axe = async (page: Page) => (await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations;
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const next = (page: Page) => page.locator('main').getByRole('button', { name: /^(Câu tiếp|Next|Siguiente|次へ|次の問題)/ });

async function start(page: Page, { width, height, theme = 'light', size = 'M', locale = 'vi', set = 'b1-people-1', mode = 0 }: { width: number; height: number; theme?: string; size?: string; locale?: string; set?: string; mode?: 0 | 1 }) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(([theme, size, locale]) => {
    localStorage.setItem('theme', theme!); localStorage.setItem('tenglish-locale', locale!); localStorage.setItem('tenglish-text-size', size!);
    // The same questions on every run.
    let seed = 7; Math.random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  }, [theme, size, locale] as const);
  await page.goto(`/guest/word-sets?set=${set}`);
  await page.getByRole('button', { name: mode ? /Luyện tập Khó|Hard practice|difícil|むずかしい練習/ : /Luyện tập Dễ|Easy practice|fácil|やさしい練習/ }).first().click();
  await expect(page.locator('#word-set-question')).toBeVisible();
}
/** Easy: answers anything until a question of this sort is on screen. */
async function goTo(page: Page, reached: () => Promise<boolean>) {
  for (let i = 0; i < 60; i++) {
    if (await reached()) return;
    const input = page.locator('#word-set-fill');
    if (await input.isVisible()) { await input.fill('zzz'); await input.press('Enter'); } else await page.keyboard.press('1');
    // Enter on the focused button moves on.
    await expect(page.locator('main').getByRole('status').filter({ hasText: /\S/ }).first()).toBeVisible();
    await page.keyboard.press('Enter');
  }
  throw new Error('No such question');
}
const gapWithOptions = (page: Page) => async () => await page.locator('[data-sentence]').isVisible() && await page.locator('#word-set-fill').count() === 0;

for (const [width, height, size, theme] of [[320, 640, 'M', 'light'], [320, 640, 'L', 'dark'], [375, 667, 'M', 'light'], [375, 667, 'M', 'dark'], [768, 1024, 'M', 'light'], [1440, 900, 'M', 'light'], [1440, 900, 'L', 'dark']] as const) {
  test(`VOCAB-019 sentence question ${width} ${size} ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix');
    await start(page, { width, height, size, theme });
    await goTo(page, gapWithOptions(page));
    expect(await noOverflow(page)).toBe(true);
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`gap-${width}-${size}-${theme}.png`), fullPage: true });
    const words = page.locator('[data-sentence]').getByRole('button');
    const word = words.last();
    await word.click();
    const card = page.locator('[data-word-card]');
    await expect(card).toBeVisible();
    // The card stays inside the page and leaves the pressed word in sight.
    const [a, b] = [(await word.boundingBox())!, (await card.boundingBox())!];
    expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
    expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(width);
    expect((await card.getByRole('button').boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await noOverflow(page)).toBe(true);
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`card-${width}-${size}-${theme}.png`), fullPage: true });
    // A press outside closes it; the keyboard opens it again and Escape gives focus back.
    await page.locator('#word-set-question').click();
    await expect(card).toBeHidden();
    await word.focus(); await page.keyboard.press('Enter');
    await expect(card).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden(); await expect(word).toBeFocused();
    await page.keyboard.press('1');
    await expect(next(page)).toBeFocused();
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`answered-${width}-${size}-${theme}.png`), fullPage: true });
  });
}

test('VOCAB-019 a true or false question and the example after an answer', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport');
  await start(page, { width: 375, height: 667 });
  await goTo(page, async () => page.getByRole('heading', { name: 'Từ này có nghĩa như dưới đây không?' }).isVisible());
  await expect(page.getByRole('button', { name: 'Đúng' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('check-375.png'), fullPage: true });
  await page.keyboard.press('2');
  await expect(page.locator('[data-sentence]')).toBeVisible();
  expect(await axe(page)).toEqual([]);
  await page.screenshot({ path: info.outputPath('check-answered-375.png'), fullPage: true });
});

for (const locale of ['en', 'es', 'ja'] as const) test(`VOCAB-019 sentence question in ${locale}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport');
  await start(page, { width: 320, height: 640, size: 'L', locale });
  await goTo(page, gapWithOptions(page));
  await page.locator('[data-sentence]').getByRole('button').first().click();
  await expect(page.locator('[data-word-card]')).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  expect(await axe(page)).toEqual([]);
  await page.screenshot({ path: info.outputPath(`card-320-L-${locale}.png`), fullPage: true });
});

test('VOCAB-019 Hard has 30 questions with the clock, and hover lights up a word', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Needs a mouse');
  await start(page, { width: 1440, height: 900, mode: 1 });
  await expect(page.getByText('Câu 1 / 30')).toBeVisible();
  await expect(page.getByText(/Còn (45|44|43) giây/)).toBeVisible();
  await page.getByRole('button', { name: 'Thoát' }).click();
  await page.getByRole('button', { name: /Luyện tập Dễ/ }).click();
  await expect(page.getByText('Câu 1 / 20')).toBeVisible();
  await goTo(page, gapWithOptions(page));
  const word = page.locator('[data-sentence]').getByRole('button').first();
  const colour = () => word.evaluate(node => getComputedStyle(node).color);
  const rest = await colour();
  await word.hover();
  await expect.poll(colour).not.toBe(rest);
});
