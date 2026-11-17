import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';

// Kanji study sheets: identity | On | Kun columns, one speaker per word and per example, rare readings collapsed.
for (const width of [375, 768, 1440]) for (const theme of ['light', 'dark'] as const) {
  test(`Kanji sheets ${width}px ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit width matrix');
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(value => { localStorage.setItem('theme', value); localStorage.setItem('tenglish-locale', 'vi'); }, theme);
    await page.goto('/guest/japanese');
    const sheets = page.locator('[data-kanji-sheet]');
    await expect(sheets).toHaveCount(20);
    await expect(page.locator('[data-kanji-select]')).toHaveCount(20);

    const two = page.locator('[data-kanji-sheet="二"]');
    await expect(two.getByRole('heading', { level: 3 })).toContainText('NHỊ');
    // Compact tile: kanji, Hán Việt, meaning and the two readings only; words and examples live in the dialog.
    await expect(two.getByRole('definition')).toHaveText(['に', 'ふた']);
    await expect(two.locator('[data-sheet-column]')).toHaveCount(0);
    await expect(two.getByText('Ví dụ', { exact: true })).toHaveCount(0);
    // Tiles are grouped under their study-group heading.
    await expect(page.getByRole('heading', { level: 2, name: /^1 Số 1-5 · 5$/ })).toBeVisible();
    await expect(page.getByText('Ít dùng ở trình độ N5')).toHaveCount(0);

    // The corner icon opens the complete sheet in a modal dialog; Escape closes it and restores focus.
    const expand = two.getByRole('button', { name: 'Xem đầy đủ 二', exact: true });
    expect((await expand.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    await expand.click();
    const dialog = page.getByRole('dialog', { name: /二/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Đóng' })).toBeFocused();
    await expect(dialog.locator('[data-sheet-column="on"]')).toContainText('二階');
    await expect(dialog.locator('[data-sheet-column="kun"]')).toContainText('二人');
    await expect(dialog.getByText('Ví dụ', { exact: true })).toHaveCount(2);
    await expect(dialog.getByText('Âm ít gặp (3)')).toBeVisible();
    await expect(dialog.getByText('chưa tìm thấy ví dụ phù hợp')).toHaveCount(0);
    expect(await dialog.locator('[data-sheet-column] li').count()).toBe(await dialog.locator('[data-sheet-column] li button[aria-label^="Nghe "]').count());
    const dialogOk = await dialog.evaluate(node => {
      const box = node.getBoundingClientRect();
      // Centred horizontally with a visible margin on every width.
      return Math.abs(box.left + box.width / 2 - innerWidth / 2) < 2 && box.left >= 8 && box.top >= 8 && [...node.querySelectorAll('button')].every(button => {
        const b = button.getBoundingClientRect();
        return b.width >= 44 && b.height >= 44 && b.right <= box.right + 1;
      });
    });
    expect(dialogOk).toBe(true);
    await page.screenshot({ path: info.outputPath(`dialog-${width}-${theme}.png`) });
    expect((await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(expand).toBeFocused();

    // Columns that used to be empty now carry real words (百 Kun もも).
    await page.getByRole('searchbox').fill('百');
    await expect(page.locator('[data-kanji-sheet="百"] dd').last()).toHaveText('もも');
    await page.getByRole('searchbox').fill('');
    await expect(sheets).toHaveCount(20);

    // Every tile control is a 44px target inside its tile; no overflow.
    const ok = await sheets.evaluateAll(nodes => nodes.every(sheet => {
      const box = sheet.getBoundingClientRect();
      return [...sheet.querySelectorAll('button')].every(button => {
        const b = button.getBoundingClientRect();
        return b.width >= 44 && b.height >= 44 && b.right <= box.right + 1 && b.left >= box.left - 1;
      });
    }));
    expect(ok).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    // Groups per row: two side by side on desktop, one on tablets and phones; tiles stay compact (≥3 per row).
    const groupTops = await page.locator('[aria-labelledby^="kanji-group-"]').evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().top)));
    expect(groupTops.filter(top => top === groupTops[0]).length).toBe(width === 1440 ? 2 : 1);
    const tops = await sheets.evaluateAll(nodes => nodes.slice(0, 5).map(node => Math.round(node.getBoundingClientRect().top)));
    expect(tops.filter(top => top === tops[0]).length).toBeGreaterThanOrEqual(3);

    // Tapping the tile opens the full sheet; the circle selects without opening.
    const three = page.locator('[data-kanji-sheet="三"]');
    await three.click();
    await expect(page.getByRole('dialog', { name: /三/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await three.getByRole('button', { name: 'Chọn 三' }).click();
    await expect(three.getByRole('button', { name: 'Bỏ chọn 三' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await three.getByRole('button', { name: 'Bỏ chọn 三' }).click();
    // One action selects the whole visible page.
    await page.getByRole('button', { name: 'Chọn cả trang', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Đã chọn' })).toContainText('20 / 104');
    await expect(page.getByRole('button', { name: 'Chọn cả trang', exact: true })).toBeDisabled();
    await page.locator('[data-selection-bar]').getByRole('button', { name: 'Bỏ chọn', exact: true }).click();

    await two.getByRole('button', { name: 'Chọn 二' }).click();
    await expect(two.getByRole('button', { name: 'Bỏ chọn 二' })).toHaveAttribute('aria-pressed', 'true');
    await two.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath(`sheet-${width}-${theme}.png`) });
    const result = await new AxeBuilder({ page }).include('[data-kanji-sheet]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}

test('sticky selection bar starts the game without scrolling back up', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/guest/japanese');
  await expect(page.locator('[data-selection-bar]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Chọn cả trang', exact: true }).click();
  const bar = page.locator('[data-selection-bar]');
  // Scroll to the last tile: the bar stays pinned inside the viewport.
  await page.locator('[data-kanji-sheet]').last().scrollIntoViewIfNeeded();
  const box = await bar.boundingBox();
  expect(box && box.y + box.height <= 800 && box.y >= 0).toBe(true);
  await page.screenshot({ path: info.outputPath('selection-bar.png') });
  for (const button of await bar.getByRole('button').all()) expect((await button.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  // The pager shares the pinned dock: next page from the bottom of the list, then back at the first tile.
  const pager = page.getByRole('navigation', { name: 'Trang' });
  const pagerBox = (await pager.boundingBox())!;
  expect(pagerBox.y + pagerBox.height <= 800 && pagerBox.y >= 0).toBe(true);
  await pager.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(pager).toContainText('2 / 6');
  expect(await page.locator('[data-kanji-sheet]').first().evaluate(node => node.getBoundingClientRect().top >= 0)).toBe(true);
  await page.locator('[data-kanji-sheet]').last().scrollIntoViewIfNeeded();
  await bar.getByRole('button', { name: 'Chơi game · 20', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Luyện bắn Kanji' })).toBeVisible();
});
