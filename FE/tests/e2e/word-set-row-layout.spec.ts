import { expect, test } from './fixtures';

// Regression: a long word (physiological, C2) used to wrap as "physiologi / cal" and its IPA + CEFR badge ran into the
// part-of-speech pill ("Danh từ") in the single-line row. The row must keep the word on one line and never overlap cells.
const overlaps = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) =>
  a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;

for (const size of ['md', 'lg'] as const) for (const width of [375, 768, 1024, 1100, 1280, 1440, 1920]) {
  test(`word set row: long word and badges do not wrap or overlap (${width}px, text ${size})`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Widths are set explicitly; one project is enough.');
    await page.addInitScript(value => { localStorage.setItem('tenglish-locale', 'vi'); localStorage.setItem('tenglish-text-size', value); }, size);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/guest/word-sets?set=c2-body-health-1');
    const word = page.locator('[lang="en"]', { hasText: /^physiological$/ }).first();
    await expect(word).toBeVisible();
    const row = page.getByRole('listitem').filter({ has: word });

    // One line: the word's text must not be split across lines.
    const lines = await word.evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); return new Set([...range.getClientRects()].map(r => Math.round(r.top))).size; });
    expect(lines, 'word wraps onto several lines').toBe(1);

    // No two visible cells of the row may overlap.
    const boxes = await row.locator('xpath=.//*[self::span or self::button or self::label][not(.//span) or self::label][not(contains(@class,"sr-only"))]').evaluateAll(els => els
      .map(el => { const r = el.getBoundingClientRect(); return { name: (el.textContent || el.getAttribute('aria-label') || el.className).trim().slice(0, 24), x: r.x, y: r.y, width: r.width, height: r.height }; })
      .filter(box => box.width > 0 && box.height > 0));
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) expect(overlaps(boxes[i], boxes[j]), `${boxes[i].name} overlaps ${boxes[j].name}`).toBe(false);

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow').toBe(true);
  });
}
