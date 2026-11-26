# Layout and shared controls

Paths below are relative to the repository root.

## Foundation

- Shared tokens: `FE/src/app/design-tokens.css`; global layout/styles: `FE/src/app/globals.css`. Use `--bg`, `--surface`, `--soft`, `--line`, `--text`, `--muted`, `--accent`, `--action`, `--on-action` and `--focus-ring` according to their purpose. Verify contrast of mixed/translucent colors over their actual backgrounds.
- Reuse spacing, radius (`--radius-tight`/`--radius-control`/`--radius-panel`/`--radius-full`), weight (`--weight-medium`, `--weight-strong`), `--duration-fast` and `--control-height` tokens. `--text-sm` (13px) is below the 14px secondary-copy target; use `--text-secondary` or an explicit `max(14px, …)`. Do not assume a token automatically satisfies a criterion, and do not silently retune every screen.
- Tailwind/shadcn semantic colors (`bg-primary`, `text-muted-foreground`, `border-border`, `ring-ring`…) alias these tokens through the `@theme inline` block in `design-tokens.css`. Change a source token, never the alias, and never add raw colors.
- Shell layout (UI-013): the shell CSS block at the end of `globals.css` owns the header, sidebar and menus. A legacy global `main{margin:auto}` exists, so any new grid or flex container that holds a `<main>` must pin `margin-block: 0`, or short pages float to the vertical centre.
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

## Scroll economy, sticky regions and mobile actions

User-requested 2026-11-18: learners should not scroll up and down repeatedly on desktop or mobile, buttons must be easy to reach on a phone, and necessary headers stay fixed while scrolling. Apply this to new learning screens. Existing screens are brought in line through the tracked UI-010 feature, not as a side effect of unrelated work.

- **Viewport budget.** At M text size on a 375×667 phone, the current exercise step (prompt and answer controls) fits between the sticky lesson bar and the action bar, and moving to the next step does not scroll the page. Banners above the lesson may scroll away. On desktop (≥1024×640) the lesson session itself does not scroll: `scrollHeight / innerHeight` ≤ 1.0 at 1440×900, and the passage/transcript and exercise panes scroll inside. At L size, or with long translations, a step may need scrolling, but the primary action stays reachable in the action bar. Lists and results stay within about three viewport heights at M on mobile. Beyond that, group the items (collapsed by default, except the current one) or paginate them.
- **Step, don't stack.** Sets with more than one item show one item, or one shared-stimulus group such as TOEIC Part 3/6/7 or an IELTS question group, per step. Each step has a step x/y indicator, Previous/Next and a keyboard-accessible question navigator. After checking, a full-list review remains available. Use `<details>` or tabs for instructions and tips after the first view instead of a permanent block above the task.
- **Passage and transcript tasks.** From 1024px, use two panes under the shared header: passage or transcript on one side, questions on the other. Each pane scrolls independently and is focusable when scrollable. Below 1024px, avoid nested long scroll areas. Use a sticky segmented switch (Passage | Questions) that keeps each view's scroll position. Evidence links jump to and highlight the span, then return focus.
- **Sticky layers.** Use at most three: the shared learning header (UI-009), one compact lesson bar (back, title truncated to one line, step, timer, audio mini-player) and, at ≤760px, a bottom action bar. Their combined height stays ≤ 30% of a 375×667 viewport (≈ 200px). When the viewport is shorter than 600px, the text size is L or the phone is in landscape, the global header hides on downward scroll and returns on upward scroll, or merges into the lesson bar. Question text, passages and long feedback are never sticky. Timer and progress live in the lesson bar, not in extra sticky rows.
- **Offsets come from measurement.** Set `--lesson-navigation-height` (declared beside `--learning-header-height` in `FE/src/app/globals.css`) from the lesson bar's real height, for example with a ResizeObserver. Use it for sticky `top` values and `scroll-margin-top`, and add an equivalent bottom inset for the action bar. A focused control, anchor target or error message must never sit under a sticky layer (WCAG 2.2 SC 2.4.11).
- **Thumb-zone actions.** At ≤760px, the primary action (Check, Next, Submit, Record/Stop) sits in the bottom action bar. That bar respects `env(safe-area-inset-bottom)` and holds one primary button that is full-width or half of a pair. Buttons are ≥ 48px tall (44×44px remains the absolute minimum) with ≥ 8px between targets. Previous sits left of Next. Exit/Back stays top-left in the lesson bar. Destructive or exit actions are never adjacent to the primary action, and they confirm before discarding answers. Keep visible text for primary or ambiguous actions. Familiar secondary actions may be icon-only when their meaning is clear; make the button look actionable at rest, add hover/focus/pressed feedback, keep a 44×44px target and accessible name, and add a tooltip when needed. Never rely on hover alone.
- **Reserve space.** Pages with a bottom bar add bottom padding equal to the bar height plus the safe area. The floating dictionary launcher moves above the bar and never overlaps it. When the on-screen keyboard opens, the focused input and its submit action stay visible: check the `visualViewport` behaviour on a short viewport.
- **Feedback where the eyes are.** After Check, show the result next to the answered item and the next action. Move focus to the feedback, or announce it with `aria-live="polite"`, without smooth scrolling under reduced motion. Do not put the only feedback at the page end. Results pages lead with a summary, then a wrong-answers-only review stepper.
- **Use desktop width.** From 1024px, prefer two panes or grids to a single long column. Keep passage lines around 60–75 characters, and give lesson lists a multi-column grid with a compact sticky filter bar.

## Desktop composition and mockups

Learned in UI-013/UI-014 (2026-11-25). The user judged a correct but sparse desktop screen "still ugly and too empty". Polish alone did not fix that; structure did.

- **Diagnose emptiness by structure, not decoration.** On desktop, a screen of loose full-width rows reads as unfinished. Give a detail screen:
  - a header band (`--hero` tint, `--radius-panel`) holding the identity on the left (level badge, title, meta) and the learner's status on the right (progress card);
  - a segmented view switch (tabs) when there is more than one view;
  - one bordered work panel holding the primary action card and the item rows.
- **Width.** Cap a detail screen at about 1040px. Reading-heavy views (practice, passages) stay at about 880px. Never let rows or definitions span 1500px.
- **Rows.** On a wide panel, render list items as table-like rows: checkbox/status, primary term, secondary term (IPA), meaning, actions. Switch with a container query on the panel (`container: panel / inline-size`), not a viewport query, because the sidebar changes the available width. On phones, collapse to two lines; drop redundant chips when another control already conveys the state accessibly.
- **Long lists.** Paginate at about 5 rows, with a range label ("Showing 1–5 of 17"), numbered pages (`aria-current`) and a View all toggle. Keep focus on the pager control that was used; moving focus into the list scrolls the page.
- **Primary action.** One primary action per screen, placed above the list. A half-screen solid-colour block is too heavy: use a filled button inside a tinted card.
- **Mockup intake.** Before building from a mockup:
  - Map every element to a real product capability.
  - Omit decoration without an asset or capability (artwork, "Upgrade to Pro", notifications) and say so.
  - Check `harness/feature_list.json` for a pending feature that owns the same design. If its persistence needs STRICT work, build the layout on the existing browser store and leave the account move to that feature.
- **Craft bans that came up here** (from impeccable): eyebrow labels over headings; a coloured bar down one side of a rounded box (use a full border or a tint); a focus ring on headings that receive programmatic focus (`[tabindex="-1"]:focus { outline: none }`; real controls keep `:focus-visible`).

## Interaction and accessibility

- Targets: 44×44px minimum; icon artwork may be smaller. Answer labels cover the row; unchecked radio boundaries remain visible on dark backgrounds.
- Focus rings remain visible at enlarged text and inside overflow containers. Tab order follows reading order. Reduced-motion users receive usable immediate state changes.
- Secondary copy is at least 14px at M and honors text-size settings. Normal text contrast ≥4.5:1; large text and non-text boundaries follow the applicable WCAG thresholds. Correct/incorrect states retain text and icons.
