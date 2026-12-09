# Reading / Listening mobile usability follow-up (UI-004)

Approved checklist T1–T5 on 2026-11-14. STANDARD frontend scope. JPN-003 work is preserved and queued as pending while this scope is active.

## Changes

- T1: launcher safe-area placement, bottom clearance on Reading/Listening, compact desktop launcher and hidden mobile launcher on downward scroll (restored upward); disable Next dev indicator; highlight only the first occurrence across passage paragraphs, with zero vertical padding.
- T2: Reading cards have one semantic button with a full-card hit area; compact metadata uses real vocabulary counts and estimated reading time at 180 words/minute. Level sorting and accessible radio chips. Notices use a collapsed information disclosure rather than persistent dismissal storage.
- T3: vocabulary collapsed in an accordion; compact back control; desktop questions scroll separately from the persistent action area; mobile answered counter stays within the question section. This uses the approved accordion alternative, not new tabs.
- T4: retain existing single-click word dialog and keyboard focus restoration; no new inline popover implementation. Clearer radio borders, full-row answer targets, correct/incorrect icons, readable disabled controls and 14px local secondary labels. Vietnamese header Features becomes Tính năng. No merging unrelated authored vocabulary into a fabricated common meaning.
- Listening: sorted levels, real audio duration, restrained secondary mode buttons; no invented listened-status persistence.

## Affected files

- FE/next.config.ts
- FE/src/features/reading/word-entries.ts
- FE/src/features/reading/components/reading-passage.tsx and reading-passage.module.css
- FE/src/features/reading/components/reading-practice.tsx and reading-practice.module.css
- FE/src/features/listening/components/listening-practice.tsx and listening-practice.module.css
- FE/src/features/vocabulary/components/floating-dictionary.tsx and floating-dictionary.module.css
- FE/src/i18n/messages.ts
- FE/tests/unit/reading-practice.test.tsx and reading-words.test.tsx
- FE/tests/e2e/lesson-composition.spec.ts
- Harness feature evidence, progress and session handoff

## Verification

Baseline: 18 focused tests passed. Focused post-change: 18 passed. Final broader results are recorded below after execution.

Screenshots are produced by lesson-composition.spec.ts under FE/test-results/lesson-composition-*/. Selection covers 375/768/1024/1440 light/dark and account/guest; study flow covers 375/768/1440 light/dark. Manual inspection includes dark mobile selection/study and light desktop study; an action-overlay issue discovered during inspection was corrected by separating the scroll body and action footer.

Limitations: Chromium with controlled API/audio fixtures; real devices, screen reader and live audio not exercised. No claim of complete site-wide WCAG AA compliance. Existing word lookup remains a modal dialog rather than an anchored popover.

Final browser run: 48/48 pass across all three Playwright projects. Lint, strict typecheck and normal production build pass. Earlier full-unit attempts under simultaneous browser load timed out in unrelated IPA engine/localization tests; both passed in isolated reruns. Final bounded-worker full-unit result follows.

Final full unit suite: `npm test -- --maxWorkers=2` PASS 203/203 tests, 44/44 files. All T1–T5 approved implementation/checklist work is verified within the alternatives and limitations above.

Harness final check: PASS after completing UI-004 from its passing required evidence and replacing 354 links to expired, ignored Japanese Playwright screenshots with explicit artifact-retention notes. No screenshot content was fabricated or represented as available.