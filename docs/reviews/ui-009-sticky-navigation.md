# UI-009 — Persistent learning navigation

2026-11-15, STANDARD. User approved T1–T4. OPS-001 returned to pending with its implementation/evidence preserved; UI-009 is the only active scope. No backend, auth, API, content, audio, review algorithm or dependency changes.

## Result and affected files

- `FE/src/features/home/components/learning-shell.tsx`: measure the actual shared header using ResizeObserver and a shell-local CSS variable. This covers account and guest pages without a separate implementation per route. Preserve existing menus, routing and preferences.
- `FE/src/app/globals.css`: remove the mobile rule that made the header non-sticky; use measured offsets for IPA tabs, mobile sidebar and focus/anchor scrolling. Tablet header controls wrap as groups instead of breaking labels into narrow columns at L size.
- `FE/src/components/lesson-back-bar.tsx` and `.module.css`: shared sticky area beneath the measured header, with an opaque existing theme surface. Measure its real height for the question-column offset and clean up the measurement on exit.
- `FE/src/features/reading/components/reading-practice.tsx` and `.module.css`: retain the existing return action in the shared bar; offset the desktop sticky question panel below both bars.
- `FE/src/features/listening/components/listening-practice.tsx` and `vocabulary-preview.tsx`: apply the same return bar to both the vocabulary preparation stage and the actual lesson. Existing preparation, media and answer flows are unchanged.
- `FE/src/features/japanese/japanese-typing-game.tsx`: retain the inline game exit/title header in the shared bar; selected Kanji and exit behavior preserved.
- `FE/src/features/ipa/components/ipa-quiz.tsx`: keep setup return and the active question exit/progress header visible below the site header. Dialogs retain their existing modal navigation.
- `FE/tests/e2e/sticky-learning-navigation.spec.ts`: real viewport geometry, keyboard/focus, last-answer access, header/back-area axe and regression screenshots.
- Harness feature/evidence, progress and handoff.

## Verification and corrections

Baseline focused LearningShell/Reading/Listening: 13/13 PASS. First expanded unit run caught a missing JSX close tag in the new IPA wrapper; corrected it, then 18/18 focused tests PASS. Full suite with two workers encountered two timeouts during a concurrent Japanese browser run and later lost its workers; stopped only that owned stalled run. Full retry with one worker passed 231/231. After adding the preview wrapper, its and Japanese-game unit regressions passed 8/8; a final full suite was requested again for the final source.

Initial browser launch was blocked by a separate Japanese Playwright run owning ports3100/3101. Waited rather than stopping that run. First UI-009 browser pass found the existing Listening preparation screen had its own return action; included it in the scoped shared navigation. An early partial run was stopped after the repeated missing-bar failure was understood. Next matrix passed12 cases; its Japanese exit assertion incorrectly expected an unselected item. Corrected the assertion to require preserved selection. Screenshots also exposed tablet L header labels wrapping word-by-word; fixed wrapping and recaptured.

Final browser command from FE:

`npx.cmd --no-install playwright test tests/e2e/sticky-learning-navigation.spec.ts tests/e2e/lesson-composition.spec.ts tests/e2e/shared-navigation-dialog.spec.ts --project=desktop --reporter=line`

PASS **26/26**. The named desktop project deliberately changes viewport in each matrix case; this is not a claim of physical mobile-browser testing. Coverage: 375×640,768×900,1440×900; light/dark; M/L; account/guest Reading, Listening preparation and lesson. Header top remains0; bar begins at actual header bottom within2px. Checks include page-end exit visibility, final-answer focus/visibility, ≥44px return buttons, keyboard Enter return, visible focus, no document overflow and scoped axe. Extra 375/L checks cover IPA tabs, active quiz exit and Japanese-game exit/selection persistence. Existing shared modal/lesson-list regression tests pass.

Final lint/typecheck PASS. Normal `npm.cmd run build` PASS, Next16.4.2/17 pages. Final unit/Harness results appended below after execution. Frontend-only scope; backend/DB tests not run.

## Visual review and artifacts

[Final capture directory](evidence/ui-009/2026-11-15-final/) contains **79 original PNG viewport screenshots** plus four derived contact sheets. All four final contact sheets were inspected; full-resolution mobile L, tablet L, desktop L and IPA-quiz screenshots were also opened. Kept intermediate pre-tablet captures separately at `evidence/ui-009/2026-11-15-before-tablet-fix/`; the first partial captures are in `evidence/ui-009/2026-11-15/`. Final source captures use actual providers/localStorage keys and assert the rendered theme/text size.

- [Mobile Reading, light/L](evidence/ui-009/2026-11-15-final/home-reading-375-light-L.png)
- [Tablet Reading, dark/L](evidence/ui-009/2026-11-15-final/guest-reading-768-dark-L.png)
- [Desktop Reading, dark/L](evidence/ui-009/2026-11-15-final/home-reading-1440-dark-L.png)
- [Mobile final Listening answer](evidence/ui-009/2026-11-15-final/home-listening-end-375-dark-L.png)
- [Mobile IPA tabs](evidence/ui-009/2026-11-15-final/guest-ipa-375-dark-L.png)
- [Mobile IPA quiz](evidence/ui-009/2026-11-15-final/guest-ipa-quiz-375-light-L.png)
- [Mobile Japanese game](evidence/ui-009/2026-11-15-final/guest-japanese-game-375-dark-L.png)

Review outcome: fixed header and return action remain readable and correctly stacked; tablet L labels no longer split into narrow columns; final answers and return controls remain reachable. Existing green/light/dark tokens retained. Large-text tablet header uses more vertical space to keep its controls readable. Scrolled document content naturally passes behind the opaque sticky bars. No new animation or palette was introduced. Unchanged token contrast was not separately re-measured; scoped axe checks pass. Firefox/WebKit, physical notches/touch keyboards, real account/backend/audio and every supported locale were not separately exercised.

## Final gate

PASS final231/231 units (45 files),26/26 browser cases, lint, typecheck, normal production build17 pages, Harness tests17/17 and diff check. UI-009 completed; OPS-001 remains pending with its prior failure/evidence preserved. No commit/deploy.

Source/test fingerprint: d694adab1aefab54d164688d1b56b0b850f463572caeab09a141b2d37295b6e9. Artifact manifest: evidence/ui-009/2026-11-15-final/manifest.json.
