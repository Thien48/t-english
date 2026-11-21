---
name: responsive-ui-ux
description: Design and review a screen so it works on phone, tablet and desktop — device/window classes, navigation and layout per class, touch vs mouse vs keyboard input, orientation, safe areas, on-screen keyboard, zoom and a viewport test matrix. Use when building or reviewing any T-English page or component that must adapt across screen sizes, or when asked about "responsive", "mobile/tablet/desktop", "breakpoints", "touch targets" or "landscape".
---

# Responsive UI/UX across phone, tablet and desktop

This skill answers "what does this screen need on each kind of device, and how do I prove it works?". It adds device-class decisions and a test matrix on top of the project rules; it does not grant feature scope, and it never overrides `tenglish-ui-rules` (project constraints win when they differ).

## Workflow

1. **Name the screen's job.** One sentence: what the learner must do here and the one primary action. Everything else is secondary on small screens.
2. **Decide per window class** using [device classes](references/device-classes.md): navigation pattern, number of panes, density, where the primary action sits, and what collapses. Decide from the available window width, never from "is this a phone" checks. Design compact first, then expanded, then medium.
3. **Handle input and platform** with [input and platform](references/input-and-platform.md): touch vs fine pointer, hover-only affordances, keyboard, on-screen keyboard, safe areas, dynamic viewport units, orientation, split view, text size and zoom, reduced motion, dark mode.
4. **Build with the project system.** Tokens in `FE/src/app/design-tokens.css`, shared components (`AppCard`, `AppSelect`), CSS modules, mobile-first `min-width` queries at the project breakpoints listed in device classes. Prefer intrinsic layout (grid `auto-fill/minmax`, `clamp()`, container queries) over many breakpoints.
5. **Verify on the matrix** in [checklist](references/checklist.md): capture and inspect real screenshots at every required viewport, both themes and S/M/L text, plus keyboard-only and landscape phone. Fix and recapture. A passing build or axe run is not visual evidence.
6. **Report** per viewport: what was checked, image paths, issues fixed, issues left. Product status and evidence stay in `harness/feature_list.json`.

## Non-negotiables

- Reflow: no horizontal page scroll at 320 CSS px wide or at 200% text (WCAG 2.2 SC 1.4.10, 1.4.4). Tables and code may scroll inside their own focusable region.
- Targets: 44×44 px for primary touch targets in this project (WCAG 2.5.8 requires at least 24×24 with spacing; 2.5.5 and Apple HIG use 44, Material uses 48 dp). Keep ≥ 8 px between adjacent targets.
- Nothing essential depends on hover, a right-click, a drag (provide a single-pointer alternative, SC 2.5.7) or a specific orientation (SC 1.3.4).
- Focus is never hidden behind sticky or floating layers (SC 2.4.11); floating launchers never cover content or actions at any scroll position.
- One primary action per screen state, reachable without scrolling at 375×667 and in the thumb zone on phones.
- Same content and capability on every device class; small screens reorder, collapse or step through content, they do not remove features.

## Sources

Material/Android window size classes (developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes), Apple Human Interface Guidelines — Layout, WCAG 2.2 (w3.org/TR/WCAG22), MDN on media queries (`hover`, `pointer`), viewport units and `env(safe-area-inset-*)`. Re-check them when a rule here seems out of date.
