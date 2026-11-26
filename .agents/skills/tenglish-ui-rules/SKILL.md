---
name: tenglish-ui-rules
description: Apply T-English layout, learning-screen patterns and screenshot QA when creating or changing its frontend UI. Coordinate the existing design, accessibility and React skills without expanding feature authorization.
---

# T-English UI rules

Use this skill for T-English UI implementation and visual review. Keep feature authorization, task mode and verification requirements in the existing Harness; this skill adds project-specific UI constraints.

## Workflow

1. Follow root and `FE/AGENTS.md`; load only the authorized feature context. Use `approve-todo` when requested, reusing the approved checklist. UI work is usually FAST/STANDARD; API/auth/data changes require the applicable existing authorization and stricter checks, not automatic permission from this skill.
2. Inspect the actual tokens/components before editing. Use `FE/src/app/design-tokens.css`, `FE/src/components/app-card.tsx`, `FE/src/components/app-select.tsx` and existing Lucide icons. Preserve Light/Dark and text-size preferences. Do not invent a parallel palette, type scale or design system.
3. Read [layout rules](references/layout-rules.md) and only the relevant section of [learning patterns](references/learning-ui.md).
4. Use the sibling skills under `.agents/skills/` for their own jobs, and read their actual instructions when applying them; do not copy them here:
   - `impeccable`: critique first (name concrete problems from a real screenshot), then `polish` and its craft floor. Run `.claude/skills/impeccable/scripts/impeccable detect --json <changed files>` once at the end.
   - `design-taste-frontend`: visual decisions.
   - `responsive-ui-ux`: phone/tablet/desktop decisions and its viewport matrix.
   - `web-design-guidelines`: UI and accessibility review.
   - `vercel-react-best-practices`: React/Next code.
   - `ui-ux-pro-max`: patterns and references only. Never import its palettes or fonts: the green tokens are the palette.
   - `shadcn`: primitives in `FE/src/components/ui`, with semantic colors already mapped onto the tokens. Never run `shadcn init`, because it rewrites `globals.css`. Add items with `add <item>` after a `--dry-run`.
   - `playwright-cli`: interactive debugging only. Evidence comes from repository Playwright specs.
5. When the user supplies a mockup, follow [desktop composition](references/layout-rules.md#desktop-composition-and-mockups): map each element to an existing product capability, list what is omitted and why, and check whether a pending tracked feature already owns that design before building.
6. Start layout work at 375px; then verify tablet/desktop and enlarged text. Follow [visual QA](references/visual-qa.md): capture real screens, inspect, fix significant issues and recapture changed states. Never infer visual success from a build or screenshots not inspected.
7. Report scoped changes, commands, image paths and remaining failures/skips. Keep product status/evidence in Harness, not in this skill.

## Project constraints

- Global dictionary controls must not obstruct text or answer controls. Account for safe areas, bottom clearance and scroll states, including inside overlays.
- Compact mobile lesson-list cards target about 120px at M when content permits. At L or with long translations, grow/wrap rather than clip text or reduce touch targets. This limit does not apply to IPA learning cards, flashcards or detail panels.
- Minimize vertical scrolling. Multi-item sets are stepped, not stacked. On a 375×667 phone at M, a step fits between the sticky layers and stepping does not scroll; desktop sessions do not scroll at 1440×900 because their panes scroll inside. Passage tasks use two panes on desktop and a Passage/Questions switch on mobile. See the scroll-economy section of the layout rules.
- Keep the necessary headers fixed, with at most three sticky layers: the shared header, a compact lesson bar and the mobile bottom action bar. Their combined height is ≤ 30% of a 375×667 viewport, offsets come from measured heights, and focus is never obscured. Primary mobile actions sit in the thumb zone and are ≥ 48px tall.
- Interactive targets are at least 44×44px; entire answer rows activate their radio. Full-card actions retain one keyboard-accessible semantic action without nested interactive elements.
- Prefer icon-only buttons for familiar, unambiguous secondary actions when visible text adds no value. Make the control look actionable at rest, provide hover/focus/pressed feedback, keep a 44×44px target and accessible name, and add a short tooltip when the icon alone may be missed. Keep visible text for primary or ambiguous actions; never rely on hover alone.
- Reading highlights preserve line height/text and mark only the first occurrence of each authored term across the passage. Do not infer that adjacent terms share a meaning.
- Correct/incorrect feedback includes an icon and text, not color alone. Secondary learner-facing text is at least 14px; normal text contrast is at least 4.5:1 in both themes. Measure actual rendered colors; axe alone is insufficient.
- Desktop must not look empty: from 1024px a detail screen has a structured header (identity + status) and one bordered work panel, not a full-width stack of loose rows. See the desktop-composition rules.
- Keep existing APIs, content, progress and persistence behavior unless separately included in the approved scope. Do not install dependencies or rewrite working components as a side effect of UI polish.
