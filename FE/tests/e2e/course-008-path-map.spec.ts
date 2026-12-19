import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

// COURSE-008: the zigzag path map on the TOEIC path. Explicit viewport matrix on the desktop project.
const axe = async (page: Page) => (await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations;
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const rows = (page: Page) => page.locator('[data-path-task]');

async function open(page: Page, width: number, height: number, theme: string, size = 'M') {
  await page.setViewportSize({ width, height });
  await page.addInitScript(([theme, size]) => {
    localStorage.setItem('theme', theme!); localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish-text-size', size!);
    if (!localStorage.getItem('tenglish.toeicPath')) localStorage.setItem('tenglish.toeicPath', JSON.stringify({ start: 9, done: {} }));
  }, [theme, size] as const);
  await page.goto('/guest/toeic-path');
  await expect(rows(page).first()).toBeVisible();
}
/** The map's keyframe animations that have not finished yet. The project default is reduced motion, where there are none. */
const mapAnimations = (page: Page) => page.locator('ol:has(> [data-path-task])').first().evaluate(list => list.getAnimations({ subtree: true })
  .filter(animation => /map-/.test((animation as CSSAnimation).animationName ?? ''))
  .map(animation => animation.effect!.getComputedTiming()).map(value => ({ end: Number(value.endTime), loops: value.iterations })));
/** Pass the first two sets of the week (Hard, then Easy only) so every state is on screen. */
async function passTwoSets(page: Page) {
  const ids = (await rows(page).evaluateAll(nodes => nodes.map(node => node.getAttribute('data-path-task')!))).filter(id => id.includes('-set-')).map(id => id.replace(/^w\d+-set-/, ''));
  await page.evaluate(([a, b]) => localStorage.setItem('tenglish.wordSets', JSON.stringify({ version: 2, progress: { [a]: { easy: true, hard: true }, [b]: { easy: true } }, learned: {} })), ids);
  await page.reload();
  await expect(rows(page).nth(1)).toHaveAttribute('data-state', 'done');
}

for (const [width, height, size] of [[320, 640, 'M'], [375, 667, 'M'], [375, 667, 'L'], [768, 1024, 'M'], [1440, 900, 'M'], [1440, 900, 'L']] as const) for (const theme of ['light', 'dark'] as const) {
  test(`COURSE-008 map ${width} ${theme} ${size}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix');
    await open(page, width, height, theme, size);
    await passTwoSets(page);
    expect(await noOverflow(page)).toBe(true);
    const list = await rows(page).evaluateAll(nodes => nodes.map(node => {
      const box = (target: Element) => { const r = target.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; };
      return { row: box(node), node: box(node.children[0]), card: box(node.children[1]) };
    }));
    for (const [index, { node, card }] of list.entries()) {
      expect(node.w).toBeGreaterThanOrEqual(44); expect(node.h).toBeGreaterThanOrEqual(44); expect(card.h).toBeGreaterThanOrEqual(44);
      // Zigzag: odd rows lead with the node, even rows end with it; the pair never overlaps.
      if (index % 2) expect(card.r).toBeLessThanOrEqual(node.x); else expect(node.r).toBeLessThanOrEqual(card.x);
      expect(Math.abs(node.y - card.y)).toBeLessThan(2);
    }
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`map-${width}-${theme}-${size}.png`), fullPage: true });
    await rows(page).first().locator('..').screenshot({ path: info.outputPath(`crop-${width}-${theme}-${size}.png`) });
  });
}

for (const [width, height, size] of [[375, 667, 'M'], [375, 667, 'L'], [1440, 900, 'M']] as const) for (const theme of ['light', 'dark'] as const) {
  test(`COURSE-008 course unit uses the same map ${width} ${theme} ${size}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix');
    await page.setViewportSize({ width, height });
    await page.addInitScript(([theme, size]) => {
      localStorage.setItem('theme', theme!); localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish-text-size', size!);
    }, [theme, size] as const);
    await page.goto('/guest/course');
    await page.getByRole('button', { name: /Unit 9/ }).click();
    const tick = page.getByRole('checkbox').first();
    await tick.check();
    await expect(page.locator('[data-finished="ticked"]')).toHaveCount(1);
    await expect(page.locator('[data-path-task][data-state="next"]')).toHaveCount(1);
    expect(await noOverflow(page)).toBe(true);
    await page.waitForTimeout(900);
    expect(await axe(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`course-${width}-${theme}-${size}.png`), fullPage: true });
  });
}

test('COURSE-008 Tab follows the line and a tick finishes the row', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Week 26 grammar has no Grammar-course point, so it is a row read on the path itself (weeks with a point open the course).
  await page.addInitScript(() => { if (!localStorage.getItem('tenglish.toeicPath')) localStorage.setItem('tenglish.toeicPath', JSON.stringify({ start: 26, done: {} })); });
  await open(page, 1440, 900, 'light');
  const manual = page.locator('[data-path-task$="-grammar"]');
  const box = manual.getByRole('checkbox');
  await box.focus();
  await page.keyboard.press('Space');
  await expect(manual).toHaveAttribute('data-finished', 'ticked');
  // The whole sequence, its delays included, ends within 0.8 s and nothing loops.
  const timing = await mapAnimations(page);
  expect(timing.length).toBeGreaterThan(0);
  for (const value of timing) { expect(value.end).toBeLessThanOrEqual(800); expect(value.loops).toBe(1); }
  await page.keyboard.press('Tab');
  await expect(manual.locator('summary')).toBeFocused();
  await page.reload();
  await expect(manual).toHaveAttribute('data-state', 'done');
  expect(await manual.getAttribute('data-finished')).toBeNull();
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) test(`COURSE-008 a set passed from the path is shown arriving on return (${reducedMotion})`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion });
  await open(page, page.viewportSize()!.width, page.viewportSize()!.height, 'light');
  const set = page.locator('[data-path-task*="-set-"]').first();
  const id = (await set.getAttribute('data-path-task'))!;
  await set.getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1, name: /^A2 · / })).toBeVisible();
  await page.evaluate(value => {
    localStorage.setItem('tenglish.wordSets', JSON.stringify({ version: 2, progress: { [value]: { easy: true } }, learned: {} }));
    window.dispatchEvent(new Event('tenglish-word-sets-change'));
  }, id.replace(/^w\d+-set-/, ''));
  await page.getByRole('link', { name: 'Về lộ trình' }).click();
  const row = page.locator(`[data-path-task="${id}"]`);
  await expect(row).toHaveAttribute('data-finished', 'returned');
  const timing = await mapAnimations(page);
  // Reduced motion: the end state at once. Otherwise the same 0.8 s sequence after a 0.25 s pause for the page to settle.
  if (reducedMotion === 'reduce') expect(timing).toEqual([]);
  else { expect(timing.length).toBeGreaterThan(0); for (const value of timing) { expect(value.end).toBeLessThanOrEqual(1050); expect(value.loops).toBe(1); } }
  await expect(row).toBeInViewport();
  await expect(page.locator('[data-path-task][data-state="next"]')).toBeInViewport({ ratio: 0.9 });
});

for (const locale of ['en', 'es', 'ja'] as const) test(`COURSE-008 narrow map in ${locale}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(value => { localStorage.setItem('tenglish-locale', value); localStorage.setItem('tenglish-text-size', 'L'); localStorage.setItem('tenglish.toeicPath', JSON.stringify({ start: 9, done: {} })); }, locale);
  await page.goto('/guest/toeic-path');
  await expect(rows(page).first()).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  for (const card of await rows(page).evaluateAll(nodes => nodes.map(node => { const box = node.children[1].firstElementChild!; return box.scrollWidth <= box.clientWidth; }))) expect(card).toBe(true);
  expect(await axe(page)).toEqual([]);
  await page.screenshot({ path: info.outputPath(`map-320-${locale}-L.png`), fullPage: true });
});

test('COURSE-008 a card keeps its height when its task is finished, and the focus ring clears the halo', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.addInitScript(() => { localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish.toeicPath', JSON.stringify({ start: 1, done: {} })); });
  await page.goto('/guest/toeic-path');
  const first = rows(page).first(); const box = first.getByRole('checkbox');
  const heights = () => rows(page).evaluateAll(nodes => nodes.slice(0, 3).map(node => Math.round(node.getBoundingClientRect().height)));
  const before = await heights();
  await page.keyboard.press('Tab'); await box.focus();
  const ring = await first.locator('label').evaluate(node => { const style = getComputedStyle(node); return { width: style.outlineWidth, offset: parseFloat(style.outlineOffset) }; });
  expect(ring.width).toBe('2px'); expect(ring.offset).toBeGreaterThanOrEqual(6);
  await page.keyboard.press('Space');
  await expect(first).toHaveAttribute('data-finished', 'ticked');
  await page.waitForTimeout(900);
  expect(await heights()).toEqual(before);
});

test('COURSE-008 the circle of a word set opens the set', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport');
  await open(page, 1440, 900, 'light');
  for (const at of [0, 1]) {
    const node = (await rows(page).nth(at).locator(':scope > span').first().boundingBox())!;
    const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href') ?? null, [node.x + node.width / 2, node.y + node.height / 2]);
    expect(hit).toContain('/guest/word-sets?set=');
  }
});

for (const [width, height, theme] of [[375, 667, 'light'], [1440, 900, 'dark']] as const) test(`COURSE-008 a finished course unit leads on to the next ${width}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport matrix');
  await page.setViewportSize({ width, height });
  await page.addInitScript(theme => { localStorage.setItem('theme', theme); localStorage.setItem('tenglish-locale', 'vi'); }, theme);
  await page.goto('/guest/course');
  const start = page.getByRole('button', { name: /Unit 1(?!\d)/ });
  await start.click();
  // Everything that completes on its own is finished in this browser; the rest is ticked below.
  await rows(page).evaluateAll(nodes => {
    const ids = nodes.map(node => node.getAttribute('data-path-task')!.match(/^u1-([a-z]+)-(.+)$/)!);
    localStorage.setItem('tenglish.wordSets', JSON.stringify({ version: 2, progress: Object.fromEntries(ids.filter(id => id[1] === 'vocabulary').map(id => [id[2], { easy: true }])), learned: {} }));
    localStorage.setItem('tenglish.finishedLessons', JSON.stringify(Object.fromEntries(ids.filter(id => ['listening', 'reading', 'speaking', 'writing'].includes(id[1])).map(id => [`${id[1]}:${id[2]}`, true]))));
  });
  await page.reload();
  await start.click();
  for (const box of await rows(page).getByRole('checkbox').all()) await box.check();
  const go = page.getByRole('button', { name: 'Sang unit 2' });
  await expect(go).toBeVisible();
  await expect(rows(page).last()).toHaveAttribute('data-state', 'done');
  expect(await noOverflow(page)).toBe(true);
  expect(await axe(page)).toEqual([]);
  await go.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath(`next-unit-${width}.png`) });
  await go.click();
  await expect(page.getByRole('heading', { level: 2, name: /^Unit 2:/ })).toBeFocused();
});
