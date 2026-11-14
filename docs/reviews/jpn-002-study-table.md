# JPN-002 — On/Kun study table

2026-11-14. STANDARD implementation, approved continuation after user confirmed JPN-001 content/listening checks. JPN-001 acceptance is recorded; JPN-002 completed after subsequent user acceptance on 2026-11-14. No backend, API, dependency, source catalog or persistence change.

## Approved checklist

- [x] T1 — Record JPN-001 user review and prerequisite completion; preserve existing dirty changes.
- [x] T2 — Study table, shared in-session selection, all/selected scope, search, shared AppSelect group filter and ten-row pagination.
- [x] T3 — Focused/full FE checks, controlled audio, screenshots, bounded 300-record browser render measurement.
- [x] T4 — Record actual evidence and handoff; await user review of this scope.

## Behavior and design

Existing Japanese route now has Catalog / Study table controls. Desktop uses Kanji, On, Kun and Vietnamese columns; <=1023px uses labeled stacked rows with meaning under Kanji. Reading-linked words, ruby sentences, Vietnamese translations and Tatoeba attribution use unchanged catalog fields. Context-only readings are labeled without isolated audio; missing readings/examples remain explicit. Stem/okurigana weight differs without exposing source punctuation.

Reuse AppCard default surface, AppSelect, shared tokens and Japanese speech hook including delayed-voice loading. Selection remains in parent session state across views, filters and pages. Switching views/scope/filters/pages stops audio. Independent reading/word/sentence controls preserve selection, with specific accessible labels and active states. No account writes or game code.

Skills applied: implement-feature, approve-todo, design-taste-frontend, vercel-react-best-practices, web-design-guidelines, session-handoff. Current Vercel guidelines fetched for review. Design draw stored in .taste-skill/jpn-002/direction.json. Its workspace greeting/new shell was not adopted because the approved scope requires the existing T-English shell and a four-column study table; retained flat surfaces, aligned data and brand palette/type. No downloaded fonts or decorative assets.

## Files

- FE/src/features/japanese/japanese-catalog.tsx — view/scope controls, shared selection and paging/filter cleanup.
- FE/src/features/japanese/japanese-catalog.module.css — existing-token view/scope controls.
- FE/src/features/japanese/japanese-study-table.tsx — semantic study table and independent source-linked audio.
- FE/src/features/japanese/japanese-study-table.module.css — responsive columns/rows, generous ruby spacing, visible focus, 44px controls and scroll offset below header.
- FE/src/features/japanese/kanji-furigana.tsx — extracted existing ruby renderer, reused without content changes.
- FE/src/features/japanese/kanji-examples.tsx — reuse renderer.
- FE/src/i18n/japanese-study.ts — VI/EN/ES/JA interface labels.
- FE/tests/unit/japanese-study.test.tsx — selection/view/filter/empty state and exact source audio/content checks.
- FE/tests/e2e/japanese-study.spec.ts — 18 viewport/theme/size cases, three other locales, audio cleanup and signed-in selection.
- FE/tests/performance/japanese-study-render.mjs — isolated local Vite/Chromium 300-record fixture; no product route or catalog changes.
- docs/japanese-n5-plan.md, harness/feature_list.json, harness/PROGRESS.md, harness/session-handoff.md, this report and design-direction artifact.

## Verification

Commands run from FE unless noted:

- npm.cmd test -- --run tests/unit/japanese-study.test.tsx tests/unit/japanese-catalog.test.ts tests/unit/japanese-speech.test.tsx — PASS 11 tests, focused first.
- npm.cmd test -- --maxWorkers=2 — PASS 188 tests / 40 files.
- npm.cmd test -- --run tests/unit/japanese-study.test.tsx — PASS final two component tests after AppCard reuse.
- npm.cmd run lint — PASS.
- npm.cmd run typecheck — PASS.
- npm.cmd run build — PASS; final normal build after fixture tests recorded in Harness evidence.
- npx.cmd --no-install playwright test tests/e2e/japanese-study.spec.ts tests/e2e/japanese.spec.ts --project=desktop --output=test-results/study-final --reporter=line — PASS 43 cases.
- npx.cmd --no-install playwright test tests/e2e/japanese-card-ui.spec.ts --project=desktop --output=test-results/card-ui-final --reporter=line — PASS 8 catalog UI cases; regenerates linked catalog UI images.
- npx.cmd --no-install playwright test tests/e2e/japanese-study.spec.ts --project=desktop --grep 'audio uses|account selection' --output=test-results/study-audio-account --reporter=line — PASS 2 strengthened audio/account cases.
- npx.cmd --no-install playwright test tests/e2e/japanese-study.spec.ts --project=desktop --output=test-results/study-final-ui --reporter=line — PASS final 23 study cases and 54 screenshots.
- node tests/performance/japanese-study-render.mjs — PASS, 300 controlled records / 30 pages / 10 rendered rows per page.
- node harness/verify.mjs (repository root) — result recorded in handoff.

Initial test typecheck used an unsupported Testing Library option and first browser audio test found ambiguous sentence labels; both corrected. Two attempted npm commands at repository root did not run (no root package.json), then checks ran from FE. Initial benchmark fixture attempts failed due entry serving/React duplication and one overlapping port attempt; final fixture fixes and successful result are recorded separately from those failures. One lint attempt overlapped temporary benchmark source cleanup and failed ENOENT; rerunning lint after fixture shutdown passed. Run the benchmark separately from lint/typecheck file scans. A first Harness check found missing old screenshot links after the default test-output cleanup plus incomplete user-review evidence metadata; current screenshots were regenerated/restored from actual successful runs and evidence metadata corrected.

## Browser performance

300 synthetic records cloned from the existing catalog; actual study component, 30 pages, 10 rows each. Local Vite development transform, headless Chromium, no CPU throttling; initial module/network load excluded, timing includes commit and two animation frames. Not production or physical-device performance.

- Node v24.19.0, win32 10.0.19045, Intel(R) Core(TM) i3-10100F CPU @ 3.60GHz, 8 logical CPUs.
- Chromium 156.0.8078.4, 1440×1000, reduced motion.
- Initial commit + two frames 219.8ms; page update median 54.3ms; p95 73.4ms.
- Last measurement ran alongside local lint/browser build work; this is an observed local development result, not a production/device SLA. Raw [JSON](../../FE/test-results/study-performance/result.json).

## Visual and accessibility review

Captured 375/768/1440px × light/dark × S/M/L (18 configurations). Table, selected reading-linked examples and empty selection give 54 images. Automated checks cover no horizontal overflow, >=44px table actions, keyboard focus outline, ruby line-height >=2, scoped axe WCAG A/AA and retained pagination/selection. Reduced motion is enabled in the repository browser fixture; new study UI introduces no animation. Agent inspected desktop light/dark, tablet dark and mobile L captures; added scroll margin so header does not cover the table caption/focused controls when scrolling.

Existing catalog source coverage remains 97 characters, 429 readings, 59 bound forms, 76 aligned example associations and 68 unique sentences; four empty Kun groups. Missing examples stay visible. AI translation provenance labels remain unchanged even though user accepted JPN-001; this scope adds no language content.

Physical touch devices, screen readers, non-Chromium browsers, fresh human pronunciation assessment in the new table and production performance were not tested. Subsequent user confirmation (“tôi đã ktra rồi”) supplies visual/listening acceptance. JPN-002 is completed; device/voice details were not provided, so broader device coverage remains unclaimed.

## Screenshots

### 375px · light · S

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-S-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-S-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-S-desktop/empty.png)

### 375px · light · M

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-M-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-M-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-M-desktop/empty.png)

### 375px · light · L

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-L-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-L-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-light-L-desktop/empty.png)

### 375px · dark · S

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-S-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-S-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-S-desktop/empty.png)

### 375px · dark · M

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-M-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-M-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-M-desktop/empty.png)

### 375px · dark · L

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-L-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-L-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-375-dark-L-desktop/empty.png)

### 768px · light · S

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-S-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-S-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-S-desktop/empty.png)

### 768px · light · M

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-M-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-M-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-M-desktop/empty.png)

### 768px · light · L

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-L-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-L-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-light-L-desktop/empty.png)

### 768px · dark · S

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-S-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-S-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-S-desktop/empty.png)

### 768px · dark · M

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-M-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-M-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-M-desktop/empty.png)

### 768px · dark · L

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-L-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-L-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-768-dark-L-desktop/empty.png)

### 1440px · light · S

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-S-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-S-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-S-desktop/empty.png)

### 1440px · light · M

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-M-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-M-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-M-desktop/empty.png)

### 1440px · light · L

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-L-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-L-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-light-L-desktop/empty.png)

### 1440px · dark · S

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-S-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-S-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-S-desktop/empty.png)

### 1440px · dark · M

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-M-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-M-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-M-desktop/empty.png)

### 1440px · dark · L

- [table](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-L-desktop/table.png)
- [selected-examples](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-L-desktop/selected-examples.png)
- [empty](../../FE/test-results/study-final-ui/japanese-study-Study-table-1440-dark-L-desktop/empty.png)


## User acceptance — 2026-11-14

User confirmed checking JPN-002 after the explicit visual/listening review request. Product/test fingerprint matches the passing delivery evidence. Recorded V2/V5 acceptance and completed status; no product edits or repeated FE checks. Provider is browser Japanese speech; user device and exact voice unspecified.
