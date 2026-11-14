# JPN-001 Kanji card UI correction

The user requested catalog UI corrections with unchanged catalog data and dependencies. This report records the implementation and verification without marking the scope or JPN-001 completed.

## Changed files

- [Catalog component](../../FE/src/features/japanese/japanese-catalog.tsx)
- [Catalog and example styles](../../FE/src/features/japanese/japanese-catalog.module.css)
- [Existing example dialog](../../FE/src/features/japanese/kanji-examples.tsx)
- [Audio UI labels](../../FE/src/i18n/japanese-audio.ts)
- [New visual/browser assertions](../../FE/tests/e2e/japanese-card-ui.spec.ts)
- [Updated existing Japanese browser assertions](../../FE/tests/e2e/japanese.spec.ts)
- Harness feature evidence, PROGRESS and session handoff.

## Implemented presentation

Kanji use the main text color at 48–56px depending on text preference. Vietnamese meanings are larger and clearer. On/Kun chips align with the first row of their group, stay 12–13px, include text and use existing theme colors. Reading controls flow horizontally and wrap. Spacing between On and Kun groups is twice the normal group spacing.

Kun rendering preserves bold stems and uses the readable muted text token for okurigana. Source periods and context-bound hyphen forms stay out of the card presentation. A labeled AI badge with a native tooltip replaces the unexplained gray dot. A single review banner appears at the top of the page.

The stretched selection hit area includes card padding. Selection changes both surface/border and a visible tick, exposes aria-pressed and changes the accessible name between Chọn 年 and Bỏ chọn 年. Keyboard focus outlines the whole card. Listening and example controls remain separate hit targets with at least 44px width/height.

The example action now has an opening chevron, aria-expanded, aria-controls and dialog semantics. Its existing native modal keeps examples out of the card grid. The browser checks all visible card heights before and after opening. Word and sentence ruby paragraphs use line-height 2.4. An existing generic paragraph rule had been overriding sentence line-height and is now overridden locally in the dialog.

## Existing audio scope

Audio already exists in [the Japanese plan](../japanese-n5-plan.md) and JPN-001-AC5, following the user's earlier audio request and approval. This UI correction adds no audio provider or business flow. The catalog now labels controls such as Nghe イチ, displays pressed/playing feedback and announces Đang phát âm. The existing missing-Japanese-voice error and retry behavior remain exercised by browser tests. The dialog also exposes its playing state.

## Verification results

Run from FE unless stated otherwise.

| Command | Result |
| --- | --- |
| `npm.cmd test -- --maxWorkers=2` | PASS 183 tests, 39 files |
| `npm.cmd run lint` | PASS |
| `npm.cmd run typecheck` | PASS |
| `npm.cmd run build` | PASS, normal build restored after browser runs |
| `npx.cmd --no-install playwright test tests/e2e/japanese-card-ui.spec.ts tests/e2e/japanese.spec.ts --project=desktop --reporter=line` | PASS 29 cases |
| `npx.cmd --no-install playwright test tests/e2e/japanese-card-ui.spec.ts --project=desktop --output=test-results/card-ui-final --reporter=line` | PASS final 8 cases with strengthened ruby/previous-word overlap checks and current screenshots |
| `npx.cmd --no-install playwright test tests/e2e/japanese.spec.ts --project=desktop --grep 'Japanese reading' --output=test-results/audio-final --reporter=line` | PASS final playing-state case |

Two initial visual-test attempts failed on test setup, first a relative card locator matching all cards, then a mouse coordinate outside the viewport. The tests were corrected to locate and scroll the actual card. Final runs pass. All requested commands ran successfully.

The browser checks page overflow at 375/768/1440px, actual target dimensions, 48–56px Kanji, 12–13px chip text, WCAG AA chip contrast, top alignment, visible keyboard focus, card-padding selection, selected tick/surface/border, dialog aria-expanded, unchanged grid heights, and ruby bounds above both the section heading and preceding word. Reduced motion is enabled by the repository browser configuration.

## Chip contrast

Browser assertions require at least 4.5:1 for every displayed chip, including cards in the selected state. Calculations from the existing opaque token pairs give the following ratios.

| Theme and chip | Text / background | Ratio |
| --- | --- | --- |
| Light On | #187456 / #edf5ee | 5.15:1 |
| Light Kun | #203a34 / #f5f8f4 | 11.43:1 |
| Dark On | #91d6ac / #253e30 | 6.86:1 |
| Dark Kun | #e7eee8 / #1c2e24 | 12.14:1 |

## Choices and limits

Mobile uses one column so the reading buttons have room to sit side by side and wrap while preserving 44px targets. This is a layout choice within the requested UI scope. Cards with different amounts of source content retain their natural height; opening an example does not change those heights. The source for 年 has only ネン and とし, and its screenshots preserve those readings.

No catalog data was edited. Every file in FE/src/features/japanese/data had an identical before/after SHA-256 hash. No dependency was installed for this scope. The complete data hashes are recorded below.

Native tooltip behavior was checked through its title/accessibility markup and visual badge; real screen-reader announcements and physical touch were not tested. Browser checks use Chromium. Real Japanese pronunciation quality, physical device voice availability and other interface locales' visual appearance were not reviewed in this UI scope.

## Screenshot index

The final UI run captures 80 images across eight viewport/theme/size configurations. Sixty images cover the requested 375px M/L and 1440px M combinations in both themes. The remaining 20 show supplemental 768px checks. Representative default, dense-reading, focus and open-example screenshots were inspected.

### 1440-dark-M

- [Default](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/01-default.png)
- [One selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/02-one-selected.png)
- [Multiple selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/03-multiple-selected.png)
- [年 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/06-dense-3.png)
- [日 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/06-dense-4.png)
- [中 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/06-dense-8.png)
- [Open example with ruby](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/07-examples.png)
- [No search results](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/08-no-results.png)
- [Keyboard selection focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/04-focus-selection.png)
- [Keyboard audio focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-dark-M-desktop/05-focus-reading.png)

### 1440-light-M

- [Default](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/01-default.png)
- [One selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/02-one-selected.png)
- [Multiple selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/03-multiple-selected.png)
- [年 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/06-dense-3.png)
- [日 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/06-dense-4.png)
- [中 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/06-dense-8.png)
- [Open example with ruby](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/07-examples.png)
- [No search results](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/08-no-results.png)
- [Keyboard selection focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/04-focus-selection.png)
- [Keyboard audio focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-1440-light-M-desktop/05-focus-reading.png)

### 375-dark-L

- [Default](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/01-default.png)
- [One selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/02-one-selected.png)
- [Multiple selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/03-multiple-selected.png)
- [年 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/06-dense-3.png)
- [日 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/06-dense-4.png)
- [中 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/06-dense-8.png)
- [Open example with ruby](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/07-examples.png)
- [No search results](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/08-no-results.png)
- [Keyboard selection focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/04-focus-selection.png)
- [Keyboard audio focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-L-desktop/05-focus-reading.png)

### 375-dark-M

- [Default](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/01-default.png)
- [One selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/02-one-selected.png)
- [Multiple selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/03-multiple-selected.png)
- [年 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/06-dense-3.png)
- [日 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/06-dense-4.png)
- [中 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/06-dense-8.png)
- [Open example with ruby](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/07-examples.png)
- [No search results](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/08-no-results.png)
- [Keyboard selection focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/04-focus-selection.png)
- [Keyboard audio focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-dark-M-desktop/05-focus-reading.png)

### 375-light-L

- [Default](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/01-default.png)
- [One selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/02-one-selected.png)
- [Multiple selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/03-multiple-selected.png)
- [年 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/06-dense-3.png)
- [日 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/06-dense-4.png)
- [中 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/06-dense-8.png)
- [Open example with ruby](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/07-examples.png)
- [No search results](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/08-no-results.png)
- [Keyboard selection focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/04-focus-selection.png)
- [Keyboard audio focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-L-desktop/05-focus-reading.png)

### 375-light-M

- [Default](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/01-default.png)
- [One selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/02-one-selected.png)
- [Multiple selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/03-multiple-selected.png)
- [年 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/06-dense-3.png)
- [日 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/06-dense-4.png)
- [中 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/06-dense-8.png)
- [Open example with ruby](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/07-examples.png)
- [No search results](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/08-no-results.png)
- [Keyboard selection focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/04-focus-selection.png)
- [Keyboard audio focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-375-light-M-desktop/05-focus-reading.png)

### 768-dark-M

- [Default](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/01-default.png)
- [One selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/02-one-selected.png)
- [Multiple selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/03-multiple-selected.png)
- [年 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/06-dense-3.png)
- [日 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/06-dense-4.png)
- [中 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/06-dense-8.png)
- [Open example with ruby](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/07-examples.png)
- [No search results](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/08-no-results.png)
- [Keyboard selection focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/04-focus-selection.png)
- [Keyboard audio focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-dark-M-desktop/05-focus-reading.png)

### 768-light-M

- [Default](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/01-default.png)
- [One selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/02-one-selected.png)
- [Multiple selected](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/03-multiple-selected.png)
- [年 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/06-dense-3.png)
- [日 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/06-dense-4.png)
- [中 with neighboring cards](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/06-dense-8.png)
- [Open example with ruby](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/07-examples.png)
- [No search results](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/08-no-results.png)
- [Keyboard selection focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/04-focus-selection.png)
- [Keyboard audio focus](../../FE/test-results/card-ui-final/japanese-card-ui-Kanji-card-UI-768-light-M-desktop/05-focus-reading.png)

## Identical before/after catalog data hashes

| File | SHA-256 before and after |
| --- | --- |
| LICENSE | 28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5 |
| NOTICE.md | a2e6f45517bb1a1c047628991832244916888a4ced3aa26adeafb89705588557 |
| catalog-source.json | 7a99bbf16bac485487eaaea9741d273e2dc576576ed29ed3ff8126c9b1d16fed |
| catalog-translations.json | 6b7db746bafe11e987193e21afa98a15f1561c682473a6f0a03c3483fe427344 |
| n5-study-groups.json | 1d0d94f8de4bf4572467e30a3df22c890f92dbe6616e3fa6bc5ab751e2ded02d |
| sample-source.json | a6a90d538382ef09e09a1897559a287cd4b230f3056ab78c712798eb9c4a3d88 |
