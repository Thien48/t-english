# Layout and shared controls

Paths below are relative to the repository root.

## Foundation

- Shared tokens: `FE/src/app/design-tokens.css`; global layout/styles: `FE/src/app/globals.css`. Use `--bg`, `--surface`, `--soft`, `--line`, `--text`, `--muted`, `--accent`, `--action`, `--on-action` and `--focus-ring` according to their purpose. Verify contrast of mixed/translucent colors over their actual backgrounds.
- Reuse spacing, radius, text and `--control-height` tokens. The existing `--text-sm` is below the 14px secondary-copy target; do not assume a token automatically satisfies a criterion. If the scope requires an unavailable size, choose an existing suitable token or propose a scoped token addition; do not silently retune every screen.
- `FE/src/components/text-size-provider.tsx` manages S/M/L; layout must honor `--font-size-offset` and `data-text-size`. Avoid fixed card heights, truncating required definitions, or shrinking text to force a fit.
- Use `AppCard` for shared content surfaces and `AppSelect` for single-choice dropdowns. Keep chips/segmented controls semantic radio groups when they represent filters. Retain visible keyboard focus, Escape/outside dismissal and focus restoration.

## Floating dictionary

Owner: `FE/src/features/vocabulary/components/floating-dictionary.tsx` and its CSS module. This is a shared launcher, not a page-local control.

- Place the launcher with safe-area clearance, e.g. `bottom: calc(16px + env(safe-area-inset-bottom))`. Reserve page-end padding at least its height plus spacing and safe area. Padding alone does not prevent overlap at intermediate scroll positions; inspect those too.
- On mobile, use the existing downward-scroll hide/upward-scroll restore behavior where applicable. Preserve a discoverable way back and keyboard access; do not leave an invisible clickable region or trap focus.
- Inspect the launcher against the final passage line, answer rows, list edges, footers and open dialogs. It must not cover required content or actions. Modal top-layer behavior and z-index are not interchangeable.

## Density and responsive layout

- Lesson-list cards on mobile should target about 120px at M, show title/level/real metadata and offer a full-card action. At L, prioritize readable content and 44px targets over the height target. Keep multiple-action cards as a group of explicit controls rather than a parent button containing buttons.
- Notices should use a compact information disclosure or another approved pattern. Do not add persistent storage merely to hide a banner without authorization.
- At desktop, center readable content in the available area after the sidebar; reuse project breakpoints. Around 1200px content width is a useful existing Reading/Listening reference, not a site-wide forced width.
- Sticky panels must account for the actual shared header height and short viewports. Give scrollable content its own area and keep actions outside it; a sticky submit button must not cover the last answer.
- No horizontal page overflow at 375/768/1440px. Long words, IPA, Japanese ruby and translations must wrap safely. Local horizontal scrolling needs a deliberate, accessible use such as a wide study table.

## Interaction and accessibility

- Targets: 44×44px minimum; icon artwork may be smaller. Answer labels cover the row; unchecked radio boundaries remain visible on dark backgrounds.
- Focus rings remain visible at enlarged text and inside overflow containers. Tab order follows reading order. Reduced-motion users receive usable immediate state changes.
- Secondary copy is at least 14px at M and honors text-size settings. Normal text contrast ≥4.5:1; large text and non-text boundaries follow the applicable WCAG thresholds. Correct/incorrect states retain text and icons.
