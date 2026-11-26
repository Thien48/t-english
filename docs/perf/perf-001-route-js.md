# PERF-001: JavaScript per learning route

Measured on 2026-11-26 with `FE/tests/e2e/perf-001-route-js.spec.ts` (production build served by the e2e server, desktop project, fresh browser context per route; sizes are decoded script bodies, before transfer compression). Re-measure with `PERF001_OUT=<file> npx playwright test tests/e2e/perf-001-route-js.spec.ts --project=desktop`.

**Cause.** `app/home/[section]/page.tsx` and `app/guest/[section]/page.tsx` imported every section component statically, so each route shipped every section, including the Japanese course data.

**Change.** `FE/src/features/home/section-components.tsx` (a client module) wraps each section in `next/dynamic`. Server rendering is unchanged; a localized "Loading lesson…" status appears only while a section chunk downloads after client navigation. The spec now fails if a non-Japanese route ships Japanese course data.

| Route | Before (KiB) | After (KiB) | Change | Japanese data before → after |
| --- | ---: | ---: | ---: | --- |
| `/guest/english` | 1857 | 719 | -61% | yes → no |
| `/guest/reading` | 1857 | 883 | -52% | yes → no |
| `/guest/listening` | 1857 | 847 | -54% | yes → no |
| `/guest/word-sets` | 1993 | 904 | -55% | yes → no |
| `/guest/japanese` | 1857 | 1145 | -38% | yes → yes |
| `/guest/japanese-vocabulary` | 1857 | 1020 | -45% | yes → no |
| `/guest/japanese-grammar` | 1857 | 1023 | -45% | yes → no |
| `/guest/japanese-practice` | 1857 | 1025 | -45% | yes → no |
| `/guest/japanese-translate` | 1857 | 1010 | -46% | yes → no |

The `/home/*` routes use the same dispatch and section module. The Japanese marker check matches strings that occur only in the course data (OpenJLPT, KANJIDIC2, KanjiVG paths), so Japanese routes that do not use the Kanji catalog data legitimately show "no".
