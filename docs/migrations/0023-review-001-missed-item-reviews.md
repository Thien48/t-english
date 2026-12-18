# REVIEW-001: Spaced review of missed multiple-choice questions (V25)

Status: **approved by the user on 2026-12-18** (answer "duyệt kế hoạch, làm cả 7 helper đi" in the Claude Code session). Approval covers V25, the Next server routes, the frontend, and the guarded disposable PostgreSQL runner only. V25 is written and verified on a disposable database; it is not applied to any shared or production database.

## Purpose

When a learner picks a wrong option in a Reading or Listening practice question, the app remembers which question it was and schedules it for review with the same SM-2 rule as saved words (VOCAB-008). A review session re-asks only due questions and shows the existing "why wrong, why right" notes (CONTENT-018).

## Impact

Previous highest migration: V24. Existing V1–V24 files are immutable. `FE/db/migration/V25__create_missed_item_reviews.sql` adds one table and one index and changes nothing else.

| Column | Type and constraint |
| --- | --- |
| `user_id` | `UUID NOT NULL`, part of the primary key, `ON DELETE CASCADE` from `users` |
| `item_key` | `VARCHAR(192) NOT NULL`, part of the primary key, `CHECK` against `^(reading|listening):[a-z0-9-]{1,80}:[a-z0-9-]{1,80}$` |
| `review_due_on` | `DATE NOT NULL` |
| `review_interval_days` | `INTEGER NOT NULL DEFAULT 0`, `CHECK (0..36500)` |
| `review_repetitions` | `INTEGER NOT NULL DEFAULT 0`, `CHECK (>= 0)` |
| `review_ease_permille` | `INTEGER NOT NULL DEFAULT 2500`, `CHECK (1300..3000)` |
| `review_lapses` | `INTEGER NOT NULL DEFAULT 0`, `CHECK (>= 0)` |
| `last_missed_at` | `TIMESTAMP WITH TIME ZONE NOT NULL` |
| `last_reviewed_at` | `TIMESTAMP WITH TIME ZONE NULL` |

Index `ix_missed_item_reviews_owner_due ON (user_id, review_due_on, last_missed_at, item_key)` serves the due count and the queue.

Design choices:
- **Opaque key only.** The row stores a catalog key (`reading:<lesson>:<question>`), never the question, options, answer or the option the learner picked. The browser resolves the key against static course data.
- **Own table, shared helper.** The schedule columns use the same names as `word_notes`, so one server helper (`src/server/review/schedule-store.ts`) serves both tables.
- **No history table.** Only the current schedule and the last miss and review times are stored.
- **Bounded.** At most 500 missed items per learner; the server answers 409 beyond that. A new miss must carry a key in the generated allowlist `src/server/review/item-keys.json`, which a unit test keeps equal to the catalogs; removal and rating only need a well-formed key, so a row whose question later left the catalog can still be deleted. While the catalogs hold fewer than 500 questions the allowlist is the effective bound and the cap is a safety net.

## Rollout and recovery

- Rollout: forward-only Flyway `migrate`; the readiness check compares the schema with `FE/src/server/schema-catalog.json`, regenerated with `harness/server-tests.mjs --capture-catalog` (additions only).
- Recovery: [0023-review-001-missed-item-reviews-inverse.sql](0023-review-001-missed-item-reviews-inverse.sql) drops the table. It holds no content that cannot be rebuilt by answering the questions again. A reverted application release ignores the table, so the table can also stay in place.

## API (owner-scoped, `/api/v1/me`, `no-store`, CSRF on unsafe methods)

| Method and path | Request | Response |
| --- | --- | --- |
| `POST /missed-items` | `{ "itemKey": string }` | `201` when new, `200` when it already exists. A repeat miss of an item already due changes nothing but `last_missed_at`; a miss of an item scheduled later makes it due today, resets repetitions and adds one lapse. |
| `GET /missed-items/review?size=1..50` | — | `{ items: [{ itemKey, reviewPreview: { again, hard, good, easy } }], dueToday, today }`, due items only, oldest due first |
| `POST /missed-items/review` | `{ "itemKey", "rating": "again"\|"hard"\|"good"\|"easy" }` | `{ itemKey, reviewDueOn, reviewIntervalDays }`; `409` when the item is not due |
| `DELETE /missed-items?itemKey=...` | — | `204`, idempotent |
| `GET /review/summary` | — | `{ words: { dueToday, total }, missed: { dueToday, total }, dueToday, today }` for the home badge |

Errors: malformed or unknown key, extra fields or an unknown rating `400`; another learner's item is simply absent (`404` on rating); anonymous `401`; missing CSRF `403`; more than 500 items `409`.
