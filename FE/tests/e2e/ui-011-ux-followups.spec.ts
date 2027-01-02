import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { messages, type Locale } from '@/i18n/messages';
import { learningSections } from '@/features/home/navigation';
import { floatingDictionaryCopy } from '@/i18n/floating-dictionary';
import { listeningLessons } from '@/features/listening/catalog';
import { readingLessons } from '@/features/reading/catalog';
import { writingLessons } from '@/features/writing/lessons';

// UI-011 (docs/reviews/ux-review-2026-11-20.md): today-first home, compact headers, localized grouped navigation,
// one primary action per card with a local "finished" mark, and a dictionary launcher that never covers content.
// Explicit viewports, so the spec runs once in the desktop project.

const matrix = [
  [320, 568], [375, 667], [390, 844], [667, 375], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
] as const;
const axe = async (page: Page) => (await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()).violations;

async function signIn(page: Page, context: import('@playwright/test').BrowserContext, locale: Locale = 'vi', extra: Record<string, string> = {}) {
  await context.addCookies([{ name: 'e2e_admin', value: '2', url: 'http://127.0.0.1:3100' }]);
  await page.addInitScript(([value, more]) => {
    localStorage.setItem('tenglish-locale', value);
    localStorage.setItem('tenglish.toeicPath', JSON.stringify({ start: 1, done: {} }));
    for (const [key, item] of Object.entries(more)) localStorage.setItem(key, item);
  }, [locale, extra] as const);
}

/** The lesson card holding this title (its nearest "card" ancestor, not the `.cards` grid). */
const cardOf = (page: Page, title: string) => page.locator('main').getByRole('heading', { level: 2, name: title, exact: true }).locator('xpath=ancestor::*[contains(@class,"card")][1]');

/**
 * Where the dictionary entry sits: it must be a header control (not fixed over main), fully on screen, ≥44px, and
 * clear of the other header controls. Returns problems as text.
 */
function dictionaryPlacement(page: Page, name: string) {
  return page.evaluate(label => {
    const problems: string[] = [];
    const header = document.querySelector('.learning-header')!; const headerBox = header.getBoundingClientRect();
    const button = [...header.querySelectorAll('button')].find(el => el.getAttribute('aria-label') === label);
    if (!button) return ['no header dictionary button'];
    const box = button.getBoundingClientRect();
    if (box.width < 44 || box.height < 44) problems.push(`size ${box.width}x${box.height}`);
    if (box.top < 0 || box.left < 0 || box.right > innerWidth || box.bottom > headerBox.bottom + 0.5) problems.push('outside the header/viewport');
    for (const other of header.querySelectorAll('a,button,[role="combobox"]')) {
      if (other === button || other.contains(button) || button.contains(other) || !other.checkVisibility({ checkVisibilityCSS: true })) continue;
      const r = other.getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (Math.min(r.right, box.right) - Math.max(r.left, box.left) > 0.5 && Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top) > 0.5) problems.push(`overlaps ${(other.getAttribute('aria-label') || other.textContent || other.tagName).trim().slice(0, 30)}`);
    }
    // Nothing from the dictionary floats over the page any more.
    if (document.querySelector('aside[aria-label] [class*="launcher"], [class*="edgeTab"]')) problems.push('floating launcher still rendered');
    return problems;
  }, name);
}

test.describe('UI-011 UX review follow-ups', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix'));

  test('AC1/AC3: the English home leads with today and the sidebar is grouped and localized', async ({ page, context }, info) => {
    await signIn(page, context);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/home/english');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { level: 2, name: 'Lộ trình TOEIC 650' })).toBeVisible();
    await expect(main.getByRole('link', { name: /^Tiếp tục: Tuần 1/ })).toBeVisible();
    await expect(main.getByRole('list', { name: /việc/i }).getByRole('link')).not.toHaveCount(0);
    // No skill list repeating the sidebar (phones have no sidebar and show it: UI-10).
    for (const slug of ['listening', 'reading', 'writing', 'speaking']) await expect(main.locator(`a[href="/home/${slug}"]:visible`)).toHaveCount(0);
    const sidebar = page.locator('.learning-sidebar');
    const vi = messages.vi;
    await expect(sidebar.locator('.learning-nav-group')).toHaveText([vi.learningPathGroup, vi.learningSkills, vi.learningVocabularyGroup, vi.learningTools]);
    await page.screenshot({ path: info.outputPath('home-1440-vi.png') });

    // No English navigation labels outside English; the two vocabulary entries have distinct names.
    const englishLabels = new Set(learningSections.filter(item => item.available).map(item => messages.en[item.labelKey]));
    for (const locale of ['vi', 'es', 'ja'] as const) {
      // A fresh page per locale: the sign-in init script would reset the locale on reload.
      const view = await context.newPage();
      await view.addInitScript(value => localStorage.setItem('tenglish-locale', value), locale);
      await view.setViewportSize({ width: 1440, height: 900 });
      await view.goto('/home/english');
      const side = view.locator('.learning-sidebar');
      await expect(side.locator('.learning-nav-group').first()).toHaveText(messages[locale].learningPathGroup);
      const labels = await side.locator('nav a strong').allTextContents();
      await view.close();
      const english = labels.filter(label => englishLabels.has(label) && label !== messages[locale].learningJapaneseLabel);
      expect(english, `${locale} English labels`).toEqual([]);
      const t = messages[locale];
      expect(t.learningVocabularyLabel).not.toBe(t.learningWordSetsLabel);
      expect(labels).toEqual(expect.arrayContaining([t.learningVocabularyLabel, t.learningWordSetsLabel]));
    }
  });

  test('AC2: skill pages show a title and one line, with the first lesson on the first phone screen', async ({ page, context }, info) => {
    await signIn(page, context);
    for (const size of ['M', 'L'] as const) {
      await page.addInitScript(value => localStorage.setItem('tenglish-text-size', value), size);
      await page.setViewportSize({ width: 375, height: 667 });
      for (const section of ['listening', 'reading', 'writing', 'speaking']) {
        await page.goto(`/home/${section}`);
        const header = page.locator('main section > header').first();
        await expect(header.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(header.locator('p')).toHaveCount(1);
        await expect(header.locator('.eyebrow')).toHaveCount(0);
        const firstTitle = page.locator('main h2').first();
        await expect(firstTitle).toBeVisible();
        const box = (await firstTitle.boundingBox())!;
        if (size === 'M') expect(box.y + box.height, `${section}: first lesson title on the first screen`).toBeLessThanOrEqual(667);
        // Explanations stay available below the lessons.
        await expect(page.locator('main [data-info-note]')).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.screenshot({ path: info.outputPath(`${section}-375-${size}.png`) });
      }
    }
  });

  test('AC4: listening cards have one primary action, ordered extra modes and local finished marks', async ({ page, context }, info) => {
    const listening = listeningLessons[0]; const reading = readingLessons[0]; const writing = writingLessons[0];
    await signIn(page, context, 'vi', { 'tenglish.finishedLessons': JSON.stringify({ [`listening:${listening.id}`]: true, [`reading:${reading.id}`]: true, [`writing:${writing.id}`]: true }) });
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/home/listening');
    const card = cardOf(page, listening.title);
    await expect(card.getByText('Đã học')).toBeVisible();
    await expect(page.locator('main').getByText('Đã học')).toHaveCount(1);
    const more = card.locator('details');
    await expect(card.locator(':scope button:visible')).toHaveCount(1);
    await expect(card.getByRole('button', { name: `Bắt đầu nghe: ${listening.title}` })).toBeVisible();
    await more.locator('summary').click();
    const modes = (await more.getByRole('button').allTextContents()).map(text => text.trim());
    expect(modes.slice(0, 1)).toEqual(['Nghe điền từ']);
    expect(modes).toEqual(modes.length === 3 ? ['Nghe điền từ', 'Chép chính tả', 'Nói theo (shadowing)'] : ['Nghe điền từ']);
    for (const target of await more.getByRole('button').all()) {
      const box = (await target.boundingBox())!; expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await page.screenshot({ path: info.outputPath('listening-card-modes-375.png') });

    for (const [section, title] of [['reading', reading.title], ['writing', writing.title.vi]] as const) {
      await page.goto(`/home/${section}`);
      const finished = cardOf(page, title);
      await expect(finished.getByText('Đã học')).toBeVisible();
    }

    // IPA control labels are localized (VI and JA).
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/home/ipa');
    const main = page.locator('main');
    await expect(main.getByRole('button', { name: /^Hướng dẫn âm / }).first()).toBeVisible();
    await expect(main.getByRole('button', { name: /^Kiểm tra âm / }).first()).toBeVisible();
    await expect(main.getByRole('button', { name: /^(Guide|Quiz)$/ })).toHaveCount(0);
    await page.screenshot({ path: info.outputPath('ipa-1440-vi.png') });
    // A fresh page: the sign-in init script would reset the locale on reload.
    const ja = await context.newPage();
    await ja.addInitScript(() => localStorage.setItem('tenglish-locale', 'ja'));
    await ja.setViewportSize({ width: 1440, height: 900 });
    await ja.goto('/home/ipa');
    const jaMain = ja.locator('main');
    await expect(jaMain.getByRole('button', { name: /のクイズ$/ }).first()).toBeVisible();
    expect((await jaMain.locator('button:visible').allTextContents()).map(text => text.trim()).filter(text => /^(Guide|Quiz|done)$/.test(text))).toEqual([]);
    await ja.screenshot({ path: info.outputPath('ipa-1440-ja.png') });
  });

  test('AC5: the dictionary opens from the header and covers no content at 320-1920px, top and end of page', async ({ page, context }, info) => {
    test.setTimeout(240_000);
    await signIn(page, context);
    const label = floatingDictionaryCopy.vi.open;
    const failures: string[] = [];
    for (const size of ['M', 'L'] as const) {
      await page.addInitScript(value => localStorage.setItem('tenglish-text-size', value), size);
      for (const [width, height] of size === 'M' ? matrix : matrix.filter(([w]) => w === 320 || w === 375 || w === 1440)) {
        await page.setViewportSize({ width, height });
        for (const section of ['english', 'listening', 'reading', 'writing', 'speaking', 'ipa', 'word-sets', 'toeic-path']) {
          await page.goto(`/home/${section}`);
          await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}x${height} ${size} ${section} overflow`).toBe(true);
          if (['english', 'listening', 'reading', 'ipa'].includes(section)) await page.screenshot({ path: info.outputPath(`matrix-${width}x${height}-${size}-${section}.png`) });
          for (const position of ['top', 'end'] as const) {
            if (position === 'end') { await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(150); }
            for (const problem of await dictionaryPlacement(page, label)) failures.push(`${width}x${height} ${size} ${section} ${position} · ${problem}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`axe on changed screens (${theme})`, async ({ page, context }, info) => {
      await signIn(page, context, 'vi', { theme });
      for (const [width, height] of [[375, 667], [1440, 900]] as const) {
        await page.setViewportSize({ width, height });
        for (const section of ['english', 'listening', 'reading', 'writing', 'speaking', 'ipa']) {
          await page.goto(`/home/${section}`);
          await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
          expect(await axe(page), `${section} ${width} ${theme}`).toEqual([]);
        }
        await page.goto('/home/english');
        await page.screenshot({ path: info.outputPath(`home-${width}-${theme}.png`) });
      }
    });
  }
});
