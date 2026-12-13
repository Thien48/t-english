import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { floatingDictionaryCopy } from '@/i18n/floating-dictionary';

// Japanese vocabulary, grammar, practice and stroke order from the user's Minna no Nihongo lesson material.
const axe = (page: Page, include: string) => new AxeBuilder({ page }).include(include).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const smallTargets = (page: Page, selector: string) => page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
  const box = node.getBoundingClientRect();
  return box.width > 0 && (box.width < 44 || box.height < 44);
}).map(node => node.textContent || node.getAttribute('aria-label')));

for (const width of [375, 768, 1440]) for (const theme of ['light', 'dark'] as const) {
  test(`Japanese lesson screens ${width}px ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit width matrix');
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(value => { localStorage.setItem('theme', value); localStorage.setItem('tenglish-locale', 'vi'); }, theme);

    // Vocabulary: categories, conjugation table, masking and phrase situations.
    await page.goto('/guest/japanese-vocabulary');
    await expect(page.getByRole('heading', { level: 1, name: 'Từ vựng Minna theo nhóm' })).toBeVisible();
    await expect(page.locator('.learning-sidebar a[aria-current="page"]')).toHaveAttribute('href', '/guest/japanese-vocabulary');
    // The merged "all words" list opens first; the category tabs narrow it.
    await expect(page.getByRole('button', { name: /Tất cả từ/ })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: /^Danh từ/ }).click();
    // UI-015: rows are paged (10 per page) with a range label; verbs: 138 curated N5 words plus the Minna II passes (JPN-014).
    await expect(page.getByText('952 / 952 từ')).toBeVisible();
    await expect(page.locator('[data-minna-word]')).toHaveCount(10);
    await expect(page.getByText('Hiển thị 1–10 / 952 từ')).toBeVisible();
    await page.getByRole('button', { name: /Động từ/ }).click();
    await expect(page.getByText('330 / 330 từ')).toBeVisible();
    await page.getByRole('searchbox', { name: 'Tìm từ' }).fill('viết');
    const card = page.locator('[data-minna-word="書きます"]');
    await card.getByRole('button', { name: 'Xem cách chia' }).click();
    await expect(card.getByRole('row', { name: /Thể ない/ })).toContainText('書かない');
    expect(await smallTargets(page, 'main button, main input[type="search"]')).toEqual([]);
    expect(await noOverflow(page)).toBe(true);
    await card.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath(`vocabulary-${width}-${theme}.png`) });
    expect((await axe(page, 'main')).violations).toEqual([]);
    await page.getByRole('searchbox', { name: 'Tìm từ' }).fill('');
    await page.getByRole('button', { name: /Câu giao tiếp/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Chào hỏi' })).toBeVisible();

    // Grammar: contents, conjugator and per-form tables.
    await page.goto('/guest/japanese-grammar');
    await expect(page.getByRole('navigation', { name: 'Mục lục ngữ pháp' }).getByRole('button')).toHaveCount(17);
    await page.getByRole('combobox', { name: 'Động từ' }).click();
    await page.getByRole('option', { name: /^飲みます（のみます）/ }).click();
    await expect(page.locator('dd', { hasText: '飲んで' })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    await page.screenshot({ path: info.outputPath(`grammar-${width}-${theme}.png`) });
    expect((await axe(page, 'main')).violations).toEqual([]);

    // Practice: setup, one answered question with icon + text feedback, then results.
    await page.goto('/guest/japanese-practice');
    await page.getByRole('button', { name: 'Bỏ chọn', exact: true }).click();
    await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Hãy chọn ít nhất 1 bài.' })).toBeVisible();
    await page.getByRole('button', { name: 'Bài 1', exact: true }).click();
    expect(await smallTargets(page, 'main button')).toEqual([]);
    await page.screenshot({ path: info.outputPath(`practice-setup-${width}-${theme}.png`), fullPage: true });
    expect((await axe(page, 'main')).violations).toEqual([]);
    await page.getByRole('button', { name: '10 câu' }).click();
    await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
    await expect(page.getByRole('heading', { level: 2, name: /Câu 1 \/ 10/ })).toBeFocused();
    await page.keyboard.press('2');
    await expect(page.getByText(/^(Chính xác!|Chưa đúng\.)$/)).toBeVisible();
    await expect(page.getByRole('button', { name: /Câu tiếp/ })).toBeFocused();
    expect(await noOverflow(page)).toBe(true);
    await page.screenshot({ path: info.outputPath(`practice-question-${width}-${theme}.png`) });
    expect((await axe(page, 'main')).violations).toEqual([]);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 2, name: /Câu 2 \/ 10/ })).toBeFocused();
    await page.getByRole('button', { name: 'Thoát' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Kết quả' })).toBeVisible();
    await page.screenshot({ path: info.outputPath(`practice-result-${width}-${theme}.png`) });

    // Stroke order lives in the full kanji sheet; reduced motion is not forced, so playback auto-starts.
    await page.goto('/guest/japanese');
    await page.getByRole('searchbox').fill('駅');
    await page.locator('[data-kanji-sheet="駅"]').getByRole('button', { name: 'Xem đầy đủ 駅' }).click();
    const dialog = page.getByRole('dialog', { name: /駅/ });
    const strokes = dialog.locator('[data-stroke-order="駅"]');
    await expect(strokes.getByRole('heading', { name: 'Thứ tự nét · 14 nét' })).toBeVisible();
    await expect(strokes.getByRole('listitem')).toHaveCount(14);
    await strokes.getByRole('button', { name: 'Hiện toàn bộ' }).click();
    await expect(strokes.getByRole('img', { name: 'Nét 14 / 14' })).toBeVisible();
    const canvas = strokes.getByLabel('Ô luyện viết');
    await canvas.scrollIntoViewIfNeeded();
    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20); await page.mouse.down(); await page.mouse.move(box.x + 80, box.y + 40, { steps: 4 }); await page.mouse.up();
    await expect(strokes.getByText('Đã viết 1/14 nét')).toBeVisible();
    await strokes.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath(`strokes-${width}-${theme}.png`) });
    expect((await axe(page, 'dialog')).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });
}

test('lesson screens work with large text, reduced motion and the account route', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'Large-text phone layout');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => { localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish-text-size', 'L'); });
  for (const path of ['/guest/japanese-vocabulary', '/guest/japanese-grammar', '/guest/japanese-practice']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-text-size', 'L');
    expect(await noOverflow(page), path).toBe(true);
  }
  await page.screenshot({ path: info.outputPath('practice-large-text.png'), fullPage: true });
  // Reduced motion: the stroke player waits for an explicit play.
  await page.goto('/guest/japanese');
  await page.getByRole('searchbox').fill('川');
  await page.locator('[data-kanji-sheet="川"]').getByRole('button', { name: 'Xem đầy đủ 川' }).click();
  const strokes = page.getByRole('dialog', { name: /川/ }).locator('[data-stroke-order="川"]');
  await expect(strokes.getByRole('button', { name: /Phát/ })).toHaveAttribute('aria-pressed', 'false');
  await expect(strokes.getByRole('img', { name: 'Nét 0 / 3' })).toBeVisible();
  await strokes.getByRole('button', { name: /Phát/ }).click();
  // An explicit play still draws progressively: the first stroke is in progress before the last one is done.
  await expect(strokes.getByRole('img', { name: 'Nét 1 / 3' })).toBeVisible();
  await expect(strokes.getByRole('img', { name: 'Nét 3 / 3' })).toBeVisible({ timeout: 15000 });
});

test('header course selector keeps the Japanese course on lesson routes', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tenglish-locale', 'vi'));
  await page.goto('/guest/japanese-grammar');
  await expect(page.getByRole('combobox', { name: 'Đổi khóa học' })).toContainText('Tiếng Nhật');
  // The English floating dictionary is hidden throughout the Japanese course.
  for (const name of [floatingDictionaryCopy.vi.open, floatingDictionaryCopy.vi.reveal]) await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
});
