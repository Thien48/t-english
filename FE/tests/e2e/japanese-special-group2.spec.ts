import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

// The "Nhóm II đặc biệt" reminder opens from a button in every section that conjugates by group.
for (const [width, height, size] of [[375, 667, 'M'], [375, 667, 'L'], [768, 1024, 'M'], [1440, 900, 'M']] as const) for (const theme of ['light', 'dark'] as const) {
  test(`special group II reminder ${width} ${size} ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix');
    await page.setViewportSize({ width, height });
    await page.addInitScript(([value, textSize]) => {
      localStorage.setItem('theme', value); localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish-text-size', textSize);
    }, [theme, size] as const);
    const toggle = page.locator('main summary', { hasText: 'Nhóm II đặc biệt' });
    const line = page.locator('main details').getByRole('listitem').filter({ hasText: 'Câu nhớ:' });
    const check = async (name: string) => {
      await expect(line).toBeHidden();
      await toggle.focus();
      await page.keyboard.press('Enter');
      await expect(line).toBeVisible();
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect((await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
      await toggle.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath(`${name}-${width}-${size}-${theme}.png`) });
    };
    await page.goto('/guest/japanese-grammar');
    const contents = page.getByRole('navigation', { name: 'Mục lục ngữ pháp' });
    await contents.getByRole('button', { name: /^Thể て/ }).click();
    await check('grammar-te');
    await contents.getByRole('button', { name: /^Thể thông thường/ }).click();
    await check('grammar-plain');
    await contents.getByRole('button', { name: /^Thể mệnh lệnh/ }).click();
    await check('grammar-imperative');
    await expect(page.locator('main details').getByRole('listitem').filter({ hasText: 'Cách chia:' })).toContainText('ろ・るな (おきます → おきろ・おきるな)');
    await page.goto('/guest/japanese-vocabulary');
    await page.getByRole('searchbox').fill('借ります');
    await page.getByRole('button', { name: 'Xem cách chia' }).click();
    await check('vocabulary');
  });
}
