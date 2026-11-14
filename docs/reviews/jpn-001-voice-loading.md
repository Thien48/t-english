# JPN-001 Japanese voice discovery correction

Approved checklist T1–T3, 2026-11-14. No catalog data, dependency or provider changes.

- Warm up browser voice discovery on mount. Listen for voiceschanged and clear stale missing-voice errors once Japanese becomes available.
- When a listening request has no Japanese voice yet, show localized loading status in catalog and examples; wait up to 3 seconds with event handling and 100ms polling fallback. Play the latest requested target when ready, never substitute English.
- Stop/replacement, page hiding, modal close and unmount cancel pending playback and timers. A genuinely missing voice retains installation guidance after timeout; an unusually slow voice can be retried.

Files changed in this scope:
- FE/src/features/japanese/use-japanese-speech.ts
- FE/src/features/japanese/japanese-catalog.tsx
- FE/src/features/japanese/kanji-examples.tsx
- FE/src/i18n/japanese-audio.ts
- FE/tests/unit/japanese-speech.test.tsx
- FE/tests/e2e/japanese.spec.ts
- This report and Harness evidence/progress/handoff.

Verification from FE:
- npm.cmd test -- --run tests/unit/japanese-speech.test.tsx — PASS 6 tests (targeted first).
- npm.cmd run lint — PASS.
- npm.cmd run typecheck — PASS.
- npx.cmd --no-install playwright test tests/e2e/japanese.spec.ts --project=desktop --grep "Japanese reading" --output=test-results/voice-loading --reporter=line — PASS 1 journey, including delayed voice loading, exact kana, independent controls and missing voice timeout.
- npm.cmd run build — PASS; normal build restored after browser fixture build.

No new screenshots captured for this behavioral correction. Delayed voice discovery uses controlled mocks; physical-device availability and human pronunciation-quality review were not performed. JPN-001 remains in_progress with existing content/listening review gates unresolved.

- npm.cmd test -- --maxWorkers=2 — PASS 186 tests across 39 files.
