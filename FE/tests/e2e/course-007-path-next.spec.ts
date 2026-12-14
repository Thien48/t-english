import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

// COURSE-007: a word set passed in Hard completes its path task, the set opened from the path offers the next task,
// and the path week is drawn as a map (done / up next / upcoming).
const axe = async (page: import('@playwright/test').Page) => (await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()).violations;

for (const theme of ['light', 'dark'] as const) {
  test(`path map and next step after a passed word set (${theme})`, async ({ page }, info) => {
    await page.addInitScript(value => { localStorage.setItem('theme', value); localStorage.setItem('tenglish-locale', 'vi'); }, theme);
    await page.goto('/guest/toeic-path');
    await page.getByRole('button', { name: /Biết cơ bản/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tuần 9/52' })).toBeVisible();

    const rows = page.locator('[data-path-task]');
    await expect(rows.first()).toHaveAttribute('data-state', 'next');
    await expect(rows.first().getByText('Làm tiếp')).toBeVisible();
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`map-before-${theme}.png`), fullPage: true });

    // Pass the first word set of the week in Hard only (as in the user's report) and open it from the path.
    const setTask = page.locator('[data-path-task*="-set-"]').first();
    const setId = (await setTask.getAttribute('data-path-task'))!.replace(/^w\d+-set-/, '');
    await page.evaluate(id => localStorage.setItem('tenglish.wordSets', JSON.stringify({ version: 2, progress: { [id]: { hard: true } }, learned: {} })), setId);
    await page.reload();
    await expect(page.locator(`[data-path-task$="-set-${setId}"]`)).toHaveAttribute('data-state', 'done');
    await page.screenshot({ path: info.outputPath(`map-after-${theme}.png`), fullPage: true });

    await page.locator(`[data-path-task$="-set-${setId}"]`).getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1, name: /^A2 · / })).toBeVisible();
    const block = page.locator('section[data-path-next="toeic"]');
    await expect(block.getByRole('heading', { level: 2, name: 'Tiếp theo trong lộ trình' })).toBeVisible();
    await expect(block.getByRole('link', { name: 'Về lộ trình' })).toHaveAttribute('href', '/guest/toeic-path');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`next-step-${theme}.png`), fullPage: true });

    // The next task is the second word set: it opens on the same page and keeps the path context.
    const next = block.getByRole('link').first();
    const nextHref = await next.getAttribute('href');
    expect(nextHref).toMatch(/^\/guest\/word-sets\?set=a2-/);
    const nextId = decodeURIComponent(nextHref!.split('set=')[1]);
    const firstTitle = await page.locator('h1').innerText();
    await next.click();
    await expect(page).toHaveURL(/\/guest\/word-sets$/);
    await expect(page.locator('h1')).not.toHaveText(firstTitle);
    await expect(page.getByRole('heading', { level: 1, name: /^A2 · / })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem('tenglish.pathReturn'))).toContain(nextId);
  });
}
