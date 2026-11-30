# Session handoff

## 2026-11-30 — CONTENT-007 completed

- Branch `main`. c76579d (N5 all-words vocabulary tab) is pushed. The CONTENT-007 commit follows it; see `git log`.
- CONTENT-007 is `completed`: decision 0007 accepted, V23 drops `exercise_attempts`, `/api/v1/me/exercise-attempts` answers 410, the exercise-history UI is gone and the daily goal counts lesson credits only. Evidence V1/V2 is in `harness/feature_list.json`.
- **Deployment note:** V23 has not been applied to any shared or production database. Before applying it, follow [the rollout order](../docs/migrations/0021-content-007-progress-paths.md): check the production row count/retention, back up, drain old instances, migrate, then start the new build. The local dev database also needs `docker compose --profile migrate run --rm flyway migrate`, otherwise the app answers 503 (schema mismatch).
- JPN-004 is `completed` (user approved the seven kanji on 2026-11-30).
- No feature is `in_progress`. Pending candidates: COURSE-001, GRAMMAR-001, VOCAB-009, LISTENING-009, READING-004, SPEAKING-003, WRITING-003, TEST-001 and later course items.
- Next action: the user picks the next feature; load it with `node harness/feature-context.mjs <ID>`.
