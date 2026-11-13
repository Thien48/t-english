# Session handoff — 2026-11-13

- Branch main, HEAD 499fe48da20c5030e7b6f9b3733c54fe994da7fc; dirty course-entry source/tests/docs. Preserve pre-existing README changes. No commit/push/deploy.
- User-requested course separation complete: `/home` and `/guest` chooser; root resolves account vs visitor; English overview at `/home/english` or `/guest/english`, existing activity URLs retained. Japanese existing Kanji page has its own navigation and no English dictionary. Localized course selector in header; route-based state independent of UI locale, supports reload/Back.
- PASS177 full units, final10 focused, lint/typecheck/normal build;81 browser regression cases, final37 navigation/card checks (8 explicit duplicate-matrix skips). Tablet large-text overflow and stale navigation indicator corrected. Screenshots reviewed. Fingerprint cb44d5d2e80b37a14508ac5f25e60df2b26a6932a6dad1d586e17e2db559abd5; evidence JPN-001-V3 and docs/reviews/jpn-001-course-entry.md.
- JPN-001 still in_progress: sample translations/full catalog need existing content approval. This task does not approve additional Kanji, JPN-002 or JPN-003. Physical devices, screen readers and non-Chromium untested.
- No BE/database/dependency-version changes. Installed dependencies from existing lockfile to restore missing local Radix package. Normal dev server being restored after browser build.
