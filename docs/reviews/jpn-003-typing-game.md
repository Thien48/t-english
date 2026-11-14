# JPN-003 — Kanji typing shooter and post-round review

2026-11-14 · STANDARD · user approved design/checklist after explicitly confirming missed-target review. Status stays in_progress, pending user visual/listening review. No new dependencies, catalog data, backend/API or account persistence changes. Existing dirty work preserved; no commit/deploy.

## Checklist

- [x] T1 — Pure target pool, answer normalization, scoring, pause and retry logic, focused tests first.
- [x] T2 — Setup, one active target, firing/advance, wrong-answer feedback, pause/resume, restart, exit and optional timer.
- [x] T3 — Results, distinct incorrect/skipped/timed-out review, direct retyping, retry-only rounds and independent audio.
- [x] T4 — Automated verification, screenshot look-and-fix loop, evidence and handoff. Human acceptance remains pending.

## Implemented behavior

Open Kanji N5 → Chơi game on the existing guest/account Japanese route. Game code loads on demand with React lazy/Suspense. Parent selection survives entry/exit, and exit returns keyboard focus to the game trigger.

Setup defaults to selected Kanji, mixed On/Kun, no time limit. Full catalog requires an explicit AppSelect choice. Choose On, Kun or mixed; optional15/30 seconds per target. Empty pools cannot start. The unchanged97-character catalog yields190 character/category targets (97 On,93 Kun); context-bound forms are not independent targets. Fisher–Yates shuffles without dropping targets. Only one Kanji/category is active.

Correct answers fire a brief CSS hit/projectile effect and advance. Wrong answers, “Chưa nhớ” and timeout have separate outcomes; each waits for explicit continuation. One result is recorded per target, ignoring repeated submits. Escape pauses except during IME; hiding the tab pauses and cancels audio. Pausing preserves the input and remaining timer. Resume focuses input or next action. Restart resets the current round. Leaving unmounts and cleans up playback/timers. This is session-only practice: no progress/streak/account writes and no lives/game-over mechanic.

Results show correct/total and rounded percentage, with separate missed outcome counts. Post-round review paginates10 cards, can reveal source-linked answers/examples/audio and accepts immediate retyping. Retyping never changes original scores. Retry-only rounds deduplicate character/category targets and retain the original result summary, even across multiple retries. Empty retry pools disable the retry action.

## Answer convention

- Normalize surrounding whitespace, NFKC width, case, hiragana/katakana and typographic apostrophes.
- Kana is authoritative. Kun includes okurigana. Do not strip internal text or punctuation or conflate long vowels/small kana/gemination.
- Deterministic documented Hepburn forms: sourceこう→kou, おお→oo, kana combinations and doubled consonants; n’ before a vowel/y (しんよう→shin’you). No automatic macron expansion or unlisted alias substitutions.
- Source readingsジッ/ジュッ end in smallっ; they accept kana only because there is no ordinary standalone Hepburn spelling to invent. The setup rules state this, and feedback labels kana-only answers. Other accepted romaji comes directly from the source kana through the transducer; no dictionary content was added.
- Every non-bound source answer in its requested category is accepted for a character/category prompt. An On prompt does not accept a Kun-only reading.
- Composition guards cover the main answer and direct-review forms. Input is bounded to100 characters.

## Audio and content

Reuse existing Japanese browser speech hook, including explicit ja-JP/ja-* voice, delayed discovery/loading, missing-voice/provider errors, interruption and unmount cleanup. No answer playback controls are mounted before submission. Feedback and expanded post-round review offer reading/word/sentence playback using source-normalized kana. Sentence buttons display a compact label but expose the full sentence in the accessible name. Controls do not change scoring. Changing targets, pausing, restarting, exiting and closing review details stop playback.

Source attribution remains visible. Catalog coverage is unchanged:97 characters,429 source readings,59 context-bound forms,76 aligned example associations,68 unique source sentences and four empty Kun groups. Missing examples remain explicit; AI Vietnamese translation provenance labels remain intact. All six data-directory files match SHA256 values in the prior JPN-001 UI report. No Japanese reading/example/translation data was rewritten.

## Changed files

- FE/src/features/japanese/japanese-catalog.tsx
- FE/src/features/japanese/japanese-typing-game.module.css
- FE/src/features/japanese/japanese-typing-game.tsx
- FE/src/features/japanese/typing-game.ts
- FE/src/i18n/japanese-game.ts
- FE/tests/e2e/japanese-game.spec.ts
- FE/tests/unit/japanese-typing-game-ui.test.tsx
- FE/tests/unit/japanese-typing-game.test.ts
- .taste-skill/jpn-003/direction.json — design-direction artifact.
- docs/japanese-n5-plan.md — approved scope/checklist and active status.
- docs/reviews/jpn-003-typing-game.md — this report.
- harness/feature_list.json, harness/PROGRESS.md, harness/session-handoff.md — evidence and restart point.

Product/test SHA256 (sorted path/NUL/bytes/NUL): e4901b4f1b6ce912830b2668a1f81071a8caa21e8da50397a06ba89c0c17b770.

## Verification actually run

All npm/Playwright commands below ran from FE:

- npm.cmd test -- --run tests/unit/japanese-typing-game.test.ts — PASS4 pure tests, targeted first.
- npm.cmd test -- --run tests/unit/japanese-typing-game.test.ts tests/unit/japanese-typing-game-ui.test.tsx — PASS7 logic/component tests.
- npm.cmd test -- --maxWorkers=2 — PASS195 tests /42 files.
- npm.cmd test -- --run tests/unit/japanese-typing-game.test.ts tests/unit/japanese-typing-game-ui.test.tsx tests/unit/japanese-study.test.tsx — final PASS9 tests after exit-focus handling.
- npm.cmd run lint — final PASS.
- npm.cmd run typecheck — final PASS.
- npm.cmd run build — final normal production build PASS after all browser fixture builds.
- npx.cmd --no-install playwright test tests/e2e/japanese-game.spec.ts --project=desktop --grep '375 light M|timeout|empty start' --output=test-results/game-focused --reporter=line — PASS3 focused journeys.
- npx.cmd --no-install playwright test tests/e2e/japanese-game.spec.ts --project=desktop --output=test-results/game-final --reporter=line — PASS25 initial full game cases.
- npx.cmd --no-install playwright test tests/e2e/japanese-game.spec.ts tests/e2e/japanese-study.spec.ts tests/e2e/japanese.spec.ts tests/e2e/japanese-card-ui.spec.ts --project=desktop --output=test-results/japanese-final --reporter=line — PASS78 combined Japanese journeys including the added motion/short-viewport case.
- npx.cmd --no-install playwright test tests/e2e/japanese-game.spec.ts --project=desktop --grep '375 light M|375 dark L|768 light M|1440 dark M|timeout|feedback/review|short mobile' --output=test-results/game-focus-final --reporter=line — final PASS7 strengthened journeys after restoring exit focus.
- node harness/verify.mjs (repository root) — PASS structure/links/dependencies/evidence; product checks recorded separately.
- git diff --check — PASS, existing CRLF normalization warnings only.

Earlier failures were addressed before passing runs: the first transliteration coverage assertion incorrectly demanded invented romaji for terminalっ; preserved kana-only handling instead. Unit/browser accessibility checks exposed a feedback heading whose nested status lost its browser accessible name; changed to a normal live heading. Lint caught effect dependencies; extracted the stable stop callback. A dropdown outside-click test queried an aria-hidden role while Radix was open; changed to the real h1 locator. These failed runs are not passing evidence.

## Visual/accessibility evidence

108 main captures =18 configurations (375/768/1440 × light/dark × S/M/L) ×6 states (setup,playing,paused,feedback,results,review), plus a correct-hit/short-mobile capture. Final exit-focus checks recaptured four representative configurations. Agent inspected desktop dark play, tablet light results, mobile dark M play and mobile light/dark L review. Sentence playback labels were shortened after the first visual pass.

Checks cover no horizontal overflow at every captured state; >=44px controls during feedback; keyboard input/next/resume/results focus; restored trigger focus after exit; shared AppSelect Escape/outside dismissal; scoped axe WCAG A/AA review; independent audio; alternate readings; IME composition; duplicate submits; hidden-tab pause; exact timer timeout; restart; missing Kun; explicit all-catalog choice; four interface locales; guest and controlled signed-in entry. Normal and reduced-motion CSS were checked on a375×480 viewport, with a correct hit and complete score. Native ruby uses generous2.5/2.6 line-height; screenshots were inspected for overlap.

Design skills: implement-feature/approve-todo, design-taste-frontend, vercel-react-best-practices, web-design-guidelines and session-handoff. Used existing green tokens, AppCard/AppSelect/icons, font stack and shell. Current Vercel web guidelines were fetched for review. The dealt achromatic ledger shell/style conflicts with the approved green-brand game, so kept the existing shell/palette and used aligned quiet surfaces around a single meaningful target. No new design system, font download or dependencies.

## Unverified / pending

- User visual acceptance, Japanese/romaji answer-convention review and real listening quality of the new feedback/review screen remain pending. V5 stays skipped; do not mark completed automatically.
- Physical mobile keyboard/IME/touch, actual background OS throttling, screen-reader announcements and non-Chromium engines were not tested; browser composition/visibility and a short viewport are controlled simulations.
- Audio tests use mocks and the previously accepted shared provider. No new human/device/provider listening-quality claim is made.
- Scores are intentionally lost on reload/exit; no backend or persistence verification applies.

## Screenshots

### 375px · light · S

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-S-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-S-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-S-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-S-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-S-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-S-desktop/review.png)

### 375px · light · M

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-M-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-M-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-M-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-M-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-M-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-M-desktop/review.png)

### 375px · light · L

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-L-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-L-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-L-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-L-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-L-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-light-L-desktop/review.png)

### 375px · dark · S

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-S-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-S-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-S-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-S-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-S-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-S-desktop/review.png)

### 375px · dark · M

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-M-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-M-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-M-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-M-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-M-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-M-desktop/review.png)

### 375px · dark · L

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-L-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-L-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-L-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-L-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-L-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-375-dark-L-desktop/review.png)

### 768px · light · S

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-S-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-S-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-S-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-S-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-S-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-S-desktop/review.png)

### 768px · light · M

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-M-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-M-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-M-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-M-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-M-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-M-desktop/review.png)

### 768px · light · L

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-L-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-L-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-L-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-L-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-L-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-light-L-desktop/review.png)

### 768px · dark · S

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-S-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-S-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-S-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-S-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-S-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-S-desktop/review.png)

### 768px · dark · M

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-M-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-M-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-M-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-M-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-M-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-M-desktop/review.png)

### 768px · dark · L

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-L-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-L-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-L-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-L-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-L-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-768-dark-L-desktop/review.png)

### 1440px · light · S

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-S-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-S-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-S-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-S-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-S-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-S-desktop/review.png)

### 1440px · light · M

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-M-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-M-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-M-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-M-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-M-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-M-desktop/review.png)

### 1440px · light · L

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-L-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-L-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-L-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-L-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-L-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-light-L-desktop/review.png)

### 1440px · dark · S

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-S-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-S-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-S-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-S-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-S-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-S-desktop/review.png)

### 1440px · dark · M

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-M-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-M-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-M-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-M-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-M-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-M-desktop/review.png)

### 1440px · dark · L

- [setup](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-L-desktop/setup.png)
- [playing](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-L-desktop/playing.png)
- [paused](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-L-desktop/paused.png)
- [feedback](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-L-desktop/feedback.png)
- [results](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-L-desktop/results.png)
- [review](../../FE/test-results/japanese-final/japanese-game-Kanji-game-1440-dark-L-desktop/review.png)

[Correct hit / short mobile](../../FE/test-results/japanese-final/japanese-game-Kanji-game-c-90689--on-a-short-mobile-viewport-desktop/hit-short-mobile.png)

Final focus/compact audio label review captures:

- [375-light-M review](../../FE/test-results/game-focus-final/japanese-game-Kanji-game-375-light-M-desktop/review.png)
- [375-dark-L review](../../FE/test-results/game-focus-final/japanese-game-Kanji-game-375-dark-L-desktop/review.png)
- [768-light-M review](../../FE/test-results/game-focus-final/japanese-game-Kanji-game-768-light-M-desktop/review.png)
- [1440-dark-M review](../../FE/test-results/game-focus-final/japanese-game-Kanji-game-1440-dark-M-desktop/review.png)
