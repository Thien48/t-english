# Real-screen visual QA

Use the existing Playwright CLI, fixtures and axe integration described in `FE/tests/README.md`. Do not create a parallel browser harness or use live private data.

## Capture and inspect

1. Run focused existing checks first. Confirm no conflicting dev/build/browser process in this checkout; browser tests own port 3100 and `.next`.
2. Capture affected list and detail/study states at 375px and 1440px, Light and Dark, at M and L. Include 768px for responsive layout changes, plus a short mobile viewport when an overlay/sticky action is affected. Keep unrelated screens out of the matrix.
3. Use the actual theme/text-size providers. Current preference keys are `theme`, `tenglish-locale` and `tenglish-text-size`; set them through existing fixtures or controls, then assert rendered theme and `data-text-size`. Do not merely label an image L.
4. Include relevant states: default, selected/focused, scrolled to passage end and page end, question footer/last answer, lookup open/closed, and any changed loading/error/review state. Scroll down and back up to inspect launcher hide/restore. Disable dev indicators via the existing Next configuration; production test captures should not include dev overlays.
5. Inspect actual images against the requested design and the checklist below. Record concrete discrepancies; correct material ones and recapture affected states. Screenshots alone are not a pass, and full-page captures do not establish sticky behavior: also test viewport coordinates while scrolling.

## Regression checklist

- [ ] Dictionary launcher does not cover text, answers or footer actions; safe areas and page-end clearance work.
- [ ] Mobile list density is appropriate at M; L wraps without clipping, overlap or tiny targets.
- [ ] Highlighted text preserves rhythm, wrapping and punctuation; repeated occurrences are not all highlighted.
- [ ] Notices remain compact and expandable; vocabulary expansion does not block the reading-to-answer flow.
- [ ] Every affected touch target is ≥44×44px and answer rows activate their radio. Focus is visible and keyboard dismissal restores it.
- [ ] Sticky headers/progress/footers do not collide; the last answer is reachable and not hidden under submit.
- [ ] Scroll economy: at 375×667 (M), each affected step lies between the lesson bar and the action bar, and Next does not change `scrollY`. At 1440×900, a session's `scrollHeight / innerHeight` is ≤ 1.0. Explain any deviation (L size, long translation). Combined sticky chrome is ≤ 30% of the 375×667 viewport, and focused controls are never under a sticky layer. Use `dispatchEvent("click")` for sticky controls when measuring scroll: Playwright's `click()` scrolls them into view on its own.
- [ ] Mobile actions: the primary action is in the bottom bar, ≥ 48px tall, clear of the safe area, the dictionary launcher and the on-screen keyboard. Exit/destructive actions are not adjacent to it.
- [ ] No page overflow at the required widths; long definitions, IPA and ruby remain readable.
- [ ] Correct/incorrect feedback has text/icons; disabled states are readable.
- [ ] Secondary text is ≥14px at M. Measure computed contrast on rendered backgrounds in both themes; normal text ≥4.5:1. Run the existing axe A/AA checks, investigate violations and record any manual/unmeasured cases.
- [ ] Labels follow the selected locale; feature names intentionally kept in English are consistent.

## Capture technique (UI-013/UI-014)

- Write one capture spec per UI feature (`FE/tests/e2e/ui-0NN-*.spec.ts`). Run it on the desktop project only and set widths explicitly (390/768/1280/1440, light and dark). Write the images straight into `docs/reviews/evidence/<ID>/<run-id>/`. In the same spec, assert no overflow, axe A/AA on the changed region and ≥44px targets, so every capture run is also a check. Seed browser state through `addInitScript` instead of clicking through setup.
- Capture a baseline before editing, then name runs `after-N`. Read the images at each width before the next change, and batch the fixes found in one look.
- Full-page captures of a scrolled page draw the sticky header (and the off-screen skip link) in the middle of the image. That is a capture artifact, not a layout bug. For paged or scrolled states, take a viewport capture after `scrollIntoViewIfNeeded`.
- When a layout offset has no obvious cause, read the matched rules through CDP (`CSS.getMatchedStylesForNode`) in a throwaway spec. `getComputedStyle` margins can read 0 for `margin:auto` inside grids. This is how the global `main{margin:auto}` was found.
- If the first Playwright run reports "webServer exited", rerun once before debugging. A second build racing the first is the usual cause, and a build or port check settles it.

## Keep evidence stable

- Store selected reviewed captures under `docs/reviews/evidence/<scope>/<run-id>/`, outside `FE/test-results` and `FE/playwright-report`. Use an explicit run ID and filenames containing screen/state, width, theme and text size.
- Configure the existing test's screenshot destination there, or copy actual captures immediately after the run and before another run clears temporary output. Preserve original pixels; never recreate a missing screenshot with a placeholder.
- Keep a small manifest/review note with capture time, revision/dirty state, command, viewport, theme, size, exercised state and actual inspection outcome. Include only synthetic/non-sensitive data. Do not commit automatically.
- If using Playwright `--output`, keep its traces/reports separate from the stable evidence directory: the runner can clean its output. Durable evidence must not rely on an ignored temporary directory surviving.
- Preserve historical evidence; do not overwrite another run. Check Markdown links before reporting. A missing old artifact is a failed reference, not permission to claim it passed or rewrite its history.

## Report and handoff

Report PASS/FAIL/SKIP per relevant criterion, screenshot paths and the exact commands run. Separate fixture behavior from real-device/audio/screen-reader evidence. Restore a normal build after browser tests when required by the repository, and record the session handoff. Skill-only documentation work does not require launching the product or inventing screenshots.
