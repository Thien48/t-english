# Input and platform

## Pointer and hover

- Detect capability, not device: `@media (hover: hover) and (pointer: fine)` for hover-only polish (tooltips, row highlights); `@media (pointer: coarse)` for larger spacing. Hybrid laptops and iPads with keyboards report both over time — never hide a control or information behind hover.
- Every hover affordance has a visible or focus equivalent (`:focus-visible`), and touch users get the same action through a tap.
- No `title`-only explanations for essential information; use visible text or a disclosure.
- Drag interactions (reorder, sliders, swipe) need a single-tap or button alternative (WCAG 2.5.7). Swipe gestures are shortcuts, never the only way.

## Keyboard

- Full keyboard path at every width: logical tab order matching visual order after reflow (CSS `order`/grid placement must not scramble it), visible focus ring that is not clipped by `overflow` or covered by sticky layers.
- Shortcuts (1–4 for answers, Enter for next) are optional accelerators, announced in the UI, and ignored while typing in inputs.
- Dialogs: focus moves in, is trapped, Escape closes, focus returns to the trigger.

## On-screen keyboard (phones and tablets)

- Inputs use the right `type` / `inputmode` / `autocomplete` / `enterkeyhint` (`enterkeyhint="done"` for a single answer, `autocapitalize="off"` and `spellcheck={false}` for spelling answers).
- Input font size ≥ 16 px so iOS does not zoom on focus.
- When the keyboard opens, the focused field and its submit button stay visible: avoid `position: fixed` bottom bars that the keyboard covers, or hide them while an input is focused; check with a short viewport (e.g. 375×500) or `window.visualViewport`.

## Viewport, safe areas and orientation

- Use dynamic units: `100dvh` for full-height layouts, `svh` when content must not jump as browser bars show/hide. Never `100vh` for mobile full-height screens.
- Fixed and sticky elements at screen edges pad with `env(safe-area-inset-bottom|left|right)`; the page needs `viewport-fit=cover` only if it draws edge-to-edge.
- Support both orientations (WCAG 1.3.4). Landscape phones have compact height (< 480 px): hide or merge sticky layers, do not show two panes, keep the primary action reachable.
- Split view / small windows: test widths 320–700 px on desktop browsers; layouts must not assume a device.

## Text size, zoom and reflow

- Content reflows at 320 CSS px and at 200% zoom without horizontal page scroll (WCAG 1.4.10, 1.4.4) and survives WCAG 1.4.12 text spacing (line height 1.5, letter 0.12em, word 0.16em).
- Honour the app's S/M/L text size (`--font-size-offset`): no fixed heights on text containers, no clipping; let rows grow.
- Do not lock zoom (`maximum-scale`, `user-scalable=no`).

## Motion, theme and performance

- Animations respect `prefers-reduced-motion`; nothing essential is conveyed only by motion.
- Light and dark themes both meet contrast (4.5:1 text, 3:1 large text and UI boundaries); feedback uses icon + text, not color alone.
- Mobile networks: lazy-load heavy data per view (dynamic `import()` per level/lesson), responsive images (`next/image` with `sizes`), no layout shift when data arrives (reserve space), skeletons only where the wait is real.
- Touch latency: `touch-action: manipulation` on buttons that are tapped quickly; avoid 300 ms double-tap zoom delays.
