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
    await expect(page.getByRole('checkbox')).toHaveCount(10);
    await expect(page.locator('html')).toHaveAttribute('data-text-size', size);
    const search = page.getByRole('searchbox');
    await search.fill('国');
    await expect(page.getByRole('checkbox')).toHaveCount(1);
    await page.getByRole('button', { name: 'Chọn kết quả tìm kiếm' }).click();
    await search.fill('');
    await expect(page.getByRole('checkbox', { name: 'Đã chọn 国' })).toBeChecked();
    await search.fill('zzzz');
    await expect(page.getByText('Không tìm thấy chữ phù hợp.')).toBeVisible();
    await search.fill('');
    await search.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Chọn kết quả tìm kiếm' })).toBeFocused();
    await page.screenshot({ path: info.outputPath('catalog.png'), fullPage: true });
    await page.locator('summary').first().click();
    await expect(page.locator('ruby').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('examples.png'), fullPage: true });
    expect((await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    await context.addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
    await page.goto('/home/japanese');
    await expect(page.getByRole('checkbox')).toHaveCount(10);
  });
}
