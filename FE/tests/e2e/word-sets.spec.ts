import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

// Word sets are static data: the guest route needs no API and works without storage.
for (const theme of ['light', 'dark'] as const) {
  test(`word sets: level, topic set and easy practice (${theme})`, async ({ page }, info) => {
    await page.addInitScript(value => { localStorage.setItem('theme', value); localStorage.setItem('tenglish-locale', 'vi'); }, theme);
    await page.goto('/guest/word-sets');
    await expect(page.getByRole('heading', { level: 1, name: 'Từ vựng A1–C2 & TOEIC' })).toBeVisible();
    await page.getByRole('button', { name: /^TOEIC/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: /Văn phòng & giấy tờ/ })).toBeVisible();
    await page.getByRole('button', { name: /^A1/ }).click();
    const firstSet = page.locator('[data-word-set="a1-pronouns-1"]');
    await expect(firstSet).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    await page.screenshot({ path: info.outputPath(`levels-${theme}.png`) });

    await firstSet.click();
    await expect(page.getByRole('heading', { level: 1, name: /A1 · Đại từ · Bộ 1/ })).toBeFocused();
    await page.getByRole('button', { name: /Luyện tập Dễ/ }).click();
    await expect(page.getByText(/^Câu 1 \/ \d+$/)).toBeVisible();
    // Answer whatever is asked; a choice item takes key 1, a fill item takes a guess.
    const fill = page.getByLabel('Từ cần điền');
    if (await fill.isVisible()) { await fill.fill('zzz'); await page.getByRole('button', { name: 'Kiểm tra' }).click(); }
    else await page.keyboard.press('1');
    await expect(page.getByRole('status').filter({ hasText: /Chính xác!|Chưa đúng\./ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Câu tiếp|Xem kết quả/ })).toBeFocused();
    expect((await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    await page.screenshot({ path: info.outputPath(`practice-${theme}.png`) });
  });
}

test('word sets: hard practice shows the 45-second clock and restarts after a wrong answer', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tenglish-locale', 'vi'));
  await page.goto('/guest/word-sets');
  await page.locator('[data-word-set="a1-pronouns-1"]').click();
  await page.getByRole('button', { name: /Luyện tập Khó/ }).click();
  await expect(page.getByText(/Còn (45|44) giây/)).toBeVisible();
  const fill = page.getByLabel('Từ cần điền');
  if (await fill.isVisible()) { await fill.fill('zzz'); await page.getByRole('button', { name: 'Kiểm tra' }).click(); }
  else {
    // Pick an option that is not the answer: answer one, and if it was right keep going until one is wrong.
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('4');
      if (await page.getByRole('button', { name: 'Làm lại từ đầu' }).isVisible()) break;
      const next = page.getByRole('button', { name: /Câu tiếp/ });
      if (await next.isVisible()) await next.click();
      const input = page.getByLabel('Từ cần điền');
      if (await input.isVisible()) { await input.fill('zzz'); await page.getByRole('button', { name: 'Kiểm tra' }).click(); break; }
    }
  }
  const restart = page.getByRole('button', { name: 'Làm lại từ đầu' });
  await expect(restart).toBeFocused();
  await restart.click();
  await expect(page.getByText(/Lần thử 2/)).toBeVisible();
  await expect(page.getByText(/^Câu 1 \/ \d+$/)).toBeVisible();
});
