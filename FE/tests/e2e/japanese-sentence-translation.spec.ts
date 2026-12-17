import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';

for (const course of ['reading', 'riki']) for (const theme of ['light', 'dark']) {
  test(`Sentence translation ${course} ${theme}`, async ({ page }, info) => {
    await page.addInitScript(theme => {
      localStorage.setItem('tenglish-locale', 'vi');
      localStorage.setItem('theme', theme);
      localStorage.setItem('tenglish-text-size', theme === 'dark' ? 'L' : 'M');
    }, theme);
    await page.goto(`/guest/japanese-${course}`);
    if (course === 'riki') await page.getByRole('button', { name: 'Đọc hiểu', exact: true }).click();
    else await page.getByRole('group', { name: 'Cấp độ JLPT' }).getByRole('button', { name: 'N4', exact: true }).click();
    const mode = page.getByRole('button', { name: 'Dịch từng câu', exact: true });
    await expect(mode).toHaveAttribute('aria-pressed', 'false');
    await mode.focus();
    await page.keyboard.press('Enter');
    await expect(mode).toHaveAttribute('aria-pressed', 'true');
    const first = page.getByRole('button', { name: 'Dịch câu 1', exact: true });
    await first.focus();
    await page.keyboard.press('Space');
    const hide = page.getByRole('button', { name: 'Ẩn dịch câu 1', exact: true });
    await expect(hide).toHaveAttribute('aria-expanded', 'true');
    const translation = page.locator(`[id="${await hide.getAttribute('aria-controls')}"]`);
    await expect(translation).toContainText(course === 'riki' ? 'Xin lỗi, tên anh là gì?' : 'Tuần trước tôi chuyển đến một căn hộ mới.');
    await expect(page.getByRole('button', { name: 'Dịch câu 2', exact: true })).toHaveAttribute('aria-expanded', 'false');
    const passage = page.locator(course === 'riki' ? '#riki-reading-passage' : '#minna-reading-passage').locator('..').locator('..');
    expect(await passage.getByRole('button').evaluateAll(nodes => nodes.filter(node => {
      const r = node.getBoundingClientRect();
      return r.width > 0 && (r.width < 44 || r.height < 44);
    }).map(node => node.textContent))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    await mode.scrollIntoViewIfNeeded();
    const dir = path.resolve('../docs/reviews/evidence/JPN-019/sentence-translation');
    await mkdir(dir, { recursive: true });
    await page.screenshot({ path: path.join(dir, `${course}-${theme}-${info.project.name}.png`) });
    await hide.click();
    await expect(translation).toBeHidden();
    await page.getByRole('button', { name: 'Xem bản dịch', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Ẩn bản dịch', exact: true })).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('button', { name: course === 'riki' ? 'Bài 2' : 'Bài 27', exact: true }).click();
    await expect(mode).toHaveAttribute('aria-pressed', 'false');
  });
}
