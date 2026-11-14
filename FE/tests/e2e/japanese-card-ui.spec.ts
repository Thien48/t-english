import { test, expect } from './fixtures';

const configurations = [
  { width: 375, theme: 'light', size: 'M' }, { width: 375, theme: 'dark', size: 'M' },
  { width: 375, theme: 'light', size: 'L' }, { width: 375, theme: 'dark', size: 'L' },
  { width: 1440, theme: 'light', size: 'M' }, { width: 1440, theme: 'dark', size: 'M' },
  { width: 768, theme: 'light', size: 'M' }, { width: 768, theme: 'dark', size: 'M' },
];

for (const config of configurations) test(`Kanji card UI ${config.width} ${config.theme} ${config.size}`, async ({ page }, info) => {
  await page.setViewportSize({ width: config.width, height: 1000 });
  await page.addInitScript(config => {
    localStorage.setItem('theme', config.theme);
    localStorage.setItem('tenglish-text-size', config.size);
    localStorage.setItem('tenglish-locale', 'vi');
  }, config);
  await page.goto('/guest/japanese');
  await expect(page.locator('html')).toHaveAttribute('data-text-size', config.size);
  const capture = async (name: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (!name.includes('examples')) await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: !name.includes('examples') });
  };
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture('01-default');
  const selection = page.locator('[data-kanji-select]').first();
  const card = page.locator('[data-app-card]').first();
  const initialColors = await card.evaluate(node => ({ background: getComputedStyle(node).backgroundColor, border: getComputedStyle(node).borderColor }));
  await card.scrollIntoViewIfNeeded();
  // The stretched selection hit area covers the bottom padding, not only the glyph.
  const rect = await card.boundingBox();
  await page.mouse.click(rect!.x + rect!.width - 6, rect!.y + rect!.height - 6);
  await expect(selection).toHaveAttribute('aria-label', 'Bỏ chọn 一');
  await expect(selection).toHaveAttribute('aria-pressed', 'true');
  await expect(selection.getByText('✓', { exact: true })).toBeVisible();
  const selectedColors = await card.evaluate(node => ({ background: getComputedStyle(node).backgroundColor, border: getComputedStyle(node).borderColor }));
  expect(selectedColors.background).not.toBe(initialColors.background);
  expect(selectedColors.border).not.toBe(initialColors.border);
  await capture('02-one-selected');
  await page.locator('[data-kanji-select]').nth(1).click();
  await capture('03-multiple-selected');

  const measurements = await page.locator('[data-app-card]').evaluateAll(cards => {
    const luminance = (color: string) => {
      const values = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(value => { const channel = value / 255; return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4; });
      return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
    };
    return cards.map(card => {
      const kanji = card.querySelector('[lang="ja"]')!;
      const select = card.querySelector('[data-kanji-select]')!;
      const kanjiSize = parseFloat(getComputedStyle(kanji).fontSize);
      const chips = [...card.querySelectorAll('[data-reading-group] > strong')].map(chip => {
        const css = getComputedStyle(chip), fg = luminance(css.color), bg = luminance(css.backgroundColor);
        return { fontSize: parseFloat(css.fontSize), contrast: (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05) };
      });
      const targets = [select, ...card.querySelectorAll('button')].map(node => ({ width: node.getBoundingClientRect().width, height: node.getBoundingClientRect().height }));
      const groups = [...card.querySelectorAll('[data-reading-group]')].map(group => {
        const chip = group.querySelector('strong')!.getBoundingClientRect();
        const button = group.querySelector('button')?.getBoundingClientRect();
        return !button || Math.abs(chip.top - button.top) < 2;
      });
      return { kanjiSize, chips, targets, groups };
    });
  });
  for (const measurement of measurements) {
    expect(measurement.kanjiSize).toBeGreaterThanOrEqual(48);
    expect(measurement.kanjiSize).toBeLessThanOrEqual(56);
    for (const chip of measurement.chips) { expect(chip.fontSize).toBeGreaterThanOrEqual(12); expect(chip.fontSize).toBeLessThanOrEqual(13); expect(chip.contrast).toBeGreaterThanOrEqual(4.5); }
    for (const target of measurement.targets) { expect(target.width).toBeGreaterThanOrEqual(44); expect(target.height).toBeGreaterThanOrEqual(44); }
    expect(measurement.groups.every(Boolean)).toBe(true);
  }
  await info.attach('card-ui-metrics', { body: JSON.stringify(measurements), contentType: 'application/json' });
  await selection.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(selection).toBeFocused();
  expect(await selection.evaluate(node => getComputedStyle(node, '::after').outlineStyle)).toBe('solid');
  await capture('04-focus-selection');
  const reading = page.getByRole('button', { name: 'Nghe イチ', exact: true });
  await page.keyboard.press('Tab');
  await expect(reading).toBeFocused();
  expect(await reading.evaluate(node => getComputedStyle(node).outlineStyle)).toBe('solid');
  await capture('05-focus-reading');

  for (const group of ['3 · Số lớn, tiền, năm', '4 · Ngày, ngũ hành', '8 · Vị trí, kích thước']) {
    await page.getByRole('combobox', { name: 'Cụm Kanji', exact: true }).click();
    await page.getByRole('option', { name: group, exact: true }).click();
    await capture(`06-dense-${group.split(' ')[0]}`);
  }
  const exampleCard = page.locator('[data-app-card]').filter({ has: page.getByRole('button', { name: 'Chọn 中', exact: true }) });
  const trigger = exampleCard.getByRole('button', { name: 'Xem ví dụ', exact: true });
  const before = await page.locator('[data-app-card]').evaluateAll(cards => cards.map(card => card.getBoundingClientRect().height));
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('button[aria-controls="kanji-examples-kanji-4e2d"]')).toHaveAttribute('aria-expanded', 'true');
  const after = await page.locator('[data-app-card]').evaluateAll(cards => cards.map(card => card.getBoundingClientRect().height));
  expect(after).toEqual(before);
  const rubyLayout = await page.getByRole('dialog').locator('ruby').evaluateAll(rubies => rubies.map(ruby => {
    const paragraph = ruby.closest('p')!;
    const css = getComputedStyle(paragraph);
    const heading = paragraph.closest('section')!.querySelector('h3')!.getBoundingClientRect();
    const rt = ruby.querySelector('rt')!.getBoundingClientRect();
    const previousWord = paragraph.previousElementSibling?.querySelector('ruby')?.getBoundingClientRect();
    return { ratio: parseFloat(css.lineHeight) / parseFloat(css.fontSize), rtTop: rt.top, headingBottom: heading.bottom, previousWordBottom: previousWord?.bottom ?? 0 };
  }));
  expect(rubyLayout.length).toBeGreaterThan(0);
  for (const ruby of rubyLayout) { expect(ruby.ratio).toBeGreaterThanOrEqual(2); expect(ruby.rtTop).toBeGreaterThanOrEqual(ruby.headingBottom); expect(ruby.rtTop).toBeGreaterThanOrEqual(ruby.previousWordBottom); }
  await capture('07-examples');
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('searchbox').fill('zzzzzz');
  await capture('08-no-results');
});
