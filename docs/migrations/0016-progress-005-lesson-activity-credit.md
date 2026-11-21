# PROGRESS-005: Learning activity credit for static lessons

Status: **approved by the user on 2026-11-21** (answer "Duyệt, bỏ trang Lịch sử"). Decision D1 (static lessons count toward the daily streak) was approved the same day. Approval covers V18, the POST API on Spring and the Next server, the frontend recording and guest hint, and backend tests on the disposable test database only. **Out of scope by the user's choice:** the `GET` list and the "Bài đã hoàn thành" history section; AC2 is met through the streak and the existing progress panel.

## Purpose

When a signed-in learner finishes a static Reading, Listening, Speaking or Writing lesson, that day counts toward their learning streak. The server records completion only. It never records a score, because the lessons are graded in the browser and the result cannot be trusted.

This reverses the rule in `FE/src/features/reading/catalog.ts` ("local exercises must not submit trusted scores, progress, or streak credits"). Only the "streak credits" part changes. Scores and progress stay local.

## Impact

Add Flyway `V18__create_lesson_activity_credits.sql`, provided V18 is still unused at implementation time. It creates one new table. Nothing existing is altered, dropped or backfilled.

```sql
CREATE TABLE lesson_activity_credits (
    user_id      UUID NOT NULL,
    lesson_key   VARCHAR(96) NOT NULL,
    learning_date DATE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_lesson_activity_credits PRIMARY KEY (user_id, lesson_key, learning_date),
    CONSTRAINT fk_lesson_activity_credits_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_lesson_activity_credits_key CHECK (lesson_key ~ '^(reading|listening|speaking|writing):[a-z0-9-]{1,80}$')
);
CREATE INDEX ix_lesson_activity_credits_history ON lesson_activity_credits (user_id, completed_at DESC, lesson_key);
```

- **The primary key enforces "at most one credit per lesson per day" (AC1).** Replays and concurrent submits hit the key, not application logic.
- **Account deletion is covered by the existing cascade from `users`.** No new retention job is needed.
- **The streak tables are untouched (AC4).** A new credit calls the existing `qualify(userId, now)`, which already inserts at most one `learning_activity_days` row per day. Existing streak rows are never rewritten.
- **Learning date:** `learning_date` uses the same zone rule as the streak: the current run's zone, else the profile zone. When no time zone is set it falls back to UTC. In that case the credit is still stored, but `qualify` gives no streak day, as it does today for attempts.
- The SQL check uses a PostgreSQL regex. The H2 test schema uses the same Flyway file, so H2 regex compatibility will be confirmed in the first test run. If it fails, the check becomes a `LIKE` prefix plus a length check, and the allowlist still guards the API.

## Allowlist (AC1, AC2)

Lesson keys are `<section>:<lessonId>`, taken from the static catalogs:
- `reading` (13 lessons)
- `listening` (lessons plus TOEIC sets)
- `speaking` (3 topics)
- `writing` (6 lessons)

A generated file holds the exact allowed keys:
- `BE/src/main/resources/lesson-activity-keys.json` is read by Spring at startup.
- The Next server imports the same list.

A new script, `FE/scripts/build-lesson-activity-keys.mjs`, writes this file from the catalogs. A unit test fails if the file and the catalogs disagree. Unknown or malformed keys get 400 and write nothing, so forged keys cannot add credits.

## API

`POST /api/v1/me/lesson-activities`, body `{ "lessonKey": "reading:morning-at-the-cafe" }`. The request needs a session and a CSRF token, and is scoped to the session's user.
- `201` the first time today; `200` with `"alreadyRecorded": true` on a replay. Both return `{ lessonKey, learningDate, streak }`.
- `400` (problem+json) for an unknown key or bad body, `401` without a session, `403` without CSRF.
- The body carries no score, duration or answers; extra fields are rejected.

The `GET` list was dropped at approval; credits are write-only for now.

Both backends get the same contract:
- Spring (`com.tenglish.progress`): controller, then service, then JDBC repository.
- Next server: `FE/src/server/progress/lesson-activities.ts`, registered in the API inventory.

## Frontend

- `markLessonFinished(section, id)` already runs once when a lesson ends.
- For a signed-in learner it now also sends the POST once per lesson per page view. A failure is silent: the local "finished" mark still shows, and the user gets no error popup.
- Guests never call the API. A guest's finished lesson shows a one-line sign-in hint: "Đăng nhập để tính vào chuỗi ngày học". This line is localized in EN/VI/ES/JA (AC3).
- The comment in `reading/catalog.ts` is updated to the new rule.

## Security review scope

- Owner scoping on write, including a User A versus User B test.
- CSRF on the POST.
- The allowlist and body schema reject forged keys, scores and extra fields.
- Idempotency under concurrent submits: the primary key plus `ON CONFLICT DO NOTHING`, and the `qualify` user lock.
- No new personal data beyond lesson key and time.
- Bounded growth: at most one row per lesson per day, and fewer than 40 allowed keys.

## Verification plan

V1 (backend): Spring integration tests through the approved disposable test-database plan only: `node harness/verify.mjs --backend --allow-test-migrations`.
- Covered: first credit, same-day replay, next-day credit, concurrent duplicate submits, forged and malformed keys, extra fields, guest 401, missing CSRF 403, User A versus User B (credits and streak stay per owner), and streak increment with existing streak rows unchanged.
- The Next server gets the same cases in Vitest with its test database adapter.

V2 (frontend):
- Unit tests for the recording trigger, the guest hint.
- Browser journeys for a signed-in finish and the guest hint (synthetic API).
- Then lint, typecheck, build and `node harness/verify.mjs --frontend`.

V3 (review): the security review above, plus your review of this plan.

## Rollout and recovery

The migration is additive.
- **Rollback:** deploy the previous app version. The unused table stays and is harmless.
- **Cleanup, if wanted:** a separately approved forward migration `DROP TABLE lesson_activity_credits`.

Streak days already credited stay, as with attempts. Existing users see no change until they finish a lesson. No local or production database is migrated as part of this feature; only disposable test databases are.

## Approval request

Please approve:
1. V18 and the table above.
2. The API contract and the frontend behavior.
3. Running the backend tests with `--backend --allow-test-migrations` on the disposable test database.

## Implementation notes (2026-11-21)

- The SQL key check uses `char_length` plus section `LIKE` prefixes instead of a regex so H2 and PostgreSQL share one Flyway file; the allowlist guards exact keys.
- `learning_date` uses the profile time zone, or UTC when unset/invalid (simpler than following the current run zone; `qualify` still applies the streak zone rule).
- Responses are `{ lessonKey, learningDate, alreadyRecorded }`; the streak is read from `GET /api/v1/me/streak` as before.
- Verified: Spring 160/0, disposable PostgreSQL 17 upgrade + Next server 167/167, FE gate with e2e 886/0. Evidence in harness/feature_list.json.
