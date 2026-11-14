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
    await expect(sheets).toHaveCount(10);
    await expect(page.locator('[data-kanji-select]')).toHaveCount(10);

    const two = page.locator('[data-kanji-sheet="二"]');
    await expect(two.getByRole('heading', { level: 2 })).toContainText('NHỊ');
    await expect(two.locator('[data-sheet-column="on"]')).toContainText('二階');
    await expect(two.locator('[data-sheet-column="kun"]')).toContainText('二人');
    if (width <= 760) {
      // Mobile starts collapsed: one word per reading; the expand control reveals the rest.
      await expect(two.locator('[data-sheet-column="kun"] li:visible')).toHaveCount(1);
      await expect(two.getByText('Âm ít gặp (3)')).toBeHidden();
      const expand = two.getByRole('button', { name: 'Xem đầy đủ' });
      await expect(expand).toHaveAttribute('aria-expanded', 'false');
      expect((await expand.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
      await expand.click();
      await expect(two.getByRole('button', { name: 'Thu gọn' })).toHaveAttribute('aria-expanded', 'true');
      await expect(two.locator('[data-sheet-column="kun"] li:visible')).toHaveCount(2);
    } else {
      await expect(two.getByRole('button', { name: /Xem đầy đủ|Thu gọn/ })).toBeHidden();
    }
    // Rare readings are collapsed, never shown as a missing-example warning.
    await expect(two.getByText('Âm ít gặp (3)')).toBeVisible();
    await expect(page.getByText('chưa tìm thấy ví dụ phù hợp')).toHaveCount(0);
    await expect(page.getByText('Ít dùng ở trình độ N5')).toHaveCount(0);
    // Columns that used to be empty now carry real words and an example (百 Kun もも).
    await page.getByRole('searchbox').fill('百');
    const hundred = page.locator('[data-kanji-sheet="百"]');
    await expect(hundred.locator('[data-sheet-column="kun"]')).toContainText('もも');
    await page.getByRole('searchbox').fill('');
    await expect(sheets).toHaveCount(10);

    // Every word and example has exactly one 44px speaker inside its sheet; no overflow.
    const ok = await sheets.evaluateAll(nodes => nodes.every(sheet => {
      const box = sheet.getBoundingClientRect();
      return [...sheet.querySelectorAll('button[aria-label^="Nghe "]')].every(button => {
        const b = button.getBoundingClientRect();
        return b.width === 0 || (b.width >= 44 && b.height >= 44) && b.right <= box.right + 1 && b.left >= box.left - 1;
      });
    }));
    expect(ok).toBe(true);
    expect(await two.locator('li').count()).toBe(await two.locator('li button[aria-label^="Nghe "]').count());
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    if (width === 1440) {
      // Desktop: On and Kun columns sit side by side at the same top edge.
      const [on, kun] = await Promise.all(['on', 'kun'].map(kind => two.locator(`[data-sheet-column="${kind}"]`).boundingBox()));
      expect(Math.abs((on?.y ?? 0) - (kun?.y ?? 1))).toBeLessThan(2);
    }

    await two.getByRole('button', { name: 'Chọn 二' }).click();
    await expect(two.getByRole('button', { name: 'Bỏ chọn 二' })).toHaveAttribute('aria-pressed', 'true');
    await two.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath(`sheet-${width}-${theme}.png`) });
    const result = await new AxeBuilder({ page }).include('[data-kanji-sheet]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}
