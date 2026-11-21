# Review checklist and test matrix

## Viewport matrix

Required for any new or redesigned screen (capture, open and inspect each image):

| Name | Size (CSS px) | Why |
| --- | --- | --- |
| Small phone | 320×568 | Reflow floor (WCAG 1.4.10) |
| Phone | 375×667 | Project baseline: primary action above the fold, sticky layers ≤ 30% |
| Large phone | 390×844 | Common modern phone, safe areas |
| Phone landscape | 667×375 | Compact height: sticky layers, keyboard, no two panes |
| Tablet portrait | 768×1024 | Medium class, sidebar switch at 761 |
| Tablet landscape | 1024×768 | Expanded class entry, two panes |
| Laptop | 1280×800 | Common laptop |
| Desktop | 1440×900 | Project desktop baseline: no page scroll in task screens |
| Wide | 1920×1080 | Line length and empty-space balance |

Plus, at 375×667 and 1440×900: light and dark theme, text size S/M/L, keyboard-only pass, reduced motion. Playwright projects in this repo already cover desktop/tablet/mobile; set extra sizes with `page.setViewportSize` inside a spec and write images with `info.outputPath(...)`.

Quick overflow check in a spec: `expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)`.

## Per-screen checklist

**Structure**
- [ ] The screen's primary action is identifiable in 3 seconds and reachable without scrolling at 375×667.
- [ ] Compact layout shows the current task first; explanations and secondary info are collapsed, not deleted.
- [ ] Expanded layout uses the width (grid, two panes, side column) instead of a stretched single column; text measure ≤ ~75 characters.
- [ ] Navigation pattern matches the class (overlay menu < 761 px, persistent sidebar ≥ 761 px).

**Touch and input**
- [ ] Targets ≥ 44×44 px with ≥ 8 px spacing; full rows/cards are tappable where they represent one action.
- [ ] No hover-only, drag-only or orientation-only functionality.
- [ ] Inputs: right keyboard type, ≥ 16 px text, submit visible with the on-screen keyboard open.
- [ ] Keyboard path complete, focus visible and not covered by sticky or floating elements.

**Layout safety**
- [ ] No horizontal scroll at 320 px and at 200% zoom; long words wrap (`overflow-wrap: anywhere` for content).
- [ ] Sticky/fixed layers respect safe areas, stay within the sticky budget, and never cover focus, answers or the last line.
- [ ] Floating launchers (dictionary) do not overlap content at any scroll position.
- [ ] Landscape phone: content and primary action usable with compact height.
- [ ] S/M/L text: nothing clipped, no fixed heights on text.

**States and feedback**
- [ ] Loading, empty, error and success states fit every class without layout jump.
- [ ] Feedback appears next to the item and the next action; icon + text; announced to screen readers.
- [ ] Light and dark contrast measured on real rendered colors.

## Reporting format

For each issue: `viewport · screen · problem · evidence (image path) · fix`. Group by severity (blocks the task / slows or confuses / polish). List viewports not checked and why.
