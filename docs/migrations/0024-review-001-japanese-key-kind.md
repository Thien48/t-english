# REVIEW-001 follow-up: Japanese comprehension key kind (V26)

Status: **approved by the user on 2026-12-18** ("duyệt V26, commit và push luôn" in the Claude Code session). Approval covers V26, the Next server/frontend changes for it, and the guarded disposable PostgreSQL runner only. V26 is verified on a disposable database and is not applied to any shared or production database.

## Impact

Previous highest migration: V25 ([plan](0023-review-001-missed-item-reviews.md)). `FE/db/migration/V26__widen_missed_item_key_kinds.sql` drops and re-adds the single `CHECK` on `missed_item_reviews.item_key` so a third kind, `japanese`, is allowed: `^(reading|listening|japanese):[a-z0-9-]{1,80}:[a-z0-9-]{1,80}$`. No column, index or row changes; every V25 row still satisfies the wider pattern. The table is small and the constraint swap is instant.

## Scope of the new kind

Only catalog-backed Japanese multiple-choice items with a fixed question order: Minna no Nihongo reading comprehension (`japanese:minna-reading-<lesson>:q<n>`) and Riki N5 reading comprehension (`japanese:riki-reading-<lesson>:q<n>`, `n` counts the choice and true/false questions in passage order). Japanese listening, grammar drills, vocabulary quizzes, IPA quizzes and checkpoint tests are generated or need audio and stay out. The allowlist `src/server/review/item-keys.json` stays the gate for new misses.

## Rollout and recovery

Forward-only Flyway `migrate`; the schema catalog was regenerated with `harness/server-tests.mjs --capture-catalog` (constraint definition only). A client release that knows `japanese` must not run against a database without V26 (the insert would fail), so apply V26 first. Recovery: [0024-review-001-japanese-key-kind-inverse.sql](0024-review-001-japanese-key-kind-inverse.sql).
