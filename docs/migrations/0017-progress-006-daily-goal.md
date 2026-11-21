# PROGRESS-006: Daily goal

Status: **approved by the user on 2026-11-21** (answer "Duyệt kế hoạch"). Approval covers V19, the activity-count rule, the API on Spring and the Next server, the Home card, and backend tests on disposable test databases only.

## Purpose

Signed-in learners pick a small daily target (1, 2 or 3 activities). The English home shows today's progress toward it, for example "1/2 hoạt động hôm nay". The streak rule does not change: one qualifying activity still keeps the streak. There is no freeze rule; that would need a separate approval (AC2).

## What counts as an activity today

The count is the sum of two things for the learner's local day:
- Distinct static lessons finished today: rows in `lesson_activity_credits` for that `learning_date` (PROGRESS-005).
- Server-accepted exercise attempts submitted today: rows in `exercise_attempts` whose `submitted_at` falls on the local date.

The local day follows the same rule as lesson credits: the profile time zone, or UTC when it is unset.

Replays add nothing, because lesson credits are already one per lesson per day. Saved words, IPA marks and guest activity do not count.

## Impact

Add Flyway `V19__add_users_daily_goal.sql`, provided V19 is still unused at implementation time:

```sql
ALTER TABLE users ADD COLUMN daily_goal SMALLINT;
ALTER TABLE users ADD CONSTRAINT ck_users_daily_goal CHECK (daily_goal IS NULL OR daily_goal BETWEEN 1 AND 3);
```

- The column is nullable, with no default. Existing users have no goal, and the Home card offers to set one. Nothing is backfilled.
- **Why a column on `users`:** the goal is one small preference per owner. It is deleted with the account, and it needs no new table, index or retention job.
- Today's progress is computed on read from existing tables. No new counter is stored.
- The Hibernate entity `UserAccount` gets the field, because the schema is validated with `ddl-auto: validate`.

## API

Both Spring and the Next server get the same contract, owner-scoped and `no-store`.

**`GET /api/v1/me/daily-goal`** returns `{ goal: 1|2|3|null, completedToday: number, learningDate: "YYYY-MM-DD" }`.

**`PUT /api/v1/me/daily-goal`** takes exactly `{ "goal": 1|2|3|null }`, where `null` clears the goal. It needs CSRF and returns the same body as the GET.
- `400` (problem+json): any other value or any extra field.
- `401` / `403`: no session or no CSRF token.

## Frontend

- **English home, signed in:** a compact "Mục tiêu hôm nay" card near the path card.
  - It shows progress as text plus a bar, so the result never relies on color alone.
  - Before a goal exists, it shows a 1/2/3 choice; afterwards, a "Đổi mục tiêu" control.
  - It has loading, error and empty states.
- **Finishing a lesson:** the card refreshes when the learner next views Home. There is no polling.
- **Guests:** they see nothing new. The guest banner already invites sign-in.
- The UI is localized in EN/VI/ES/JA, with 44px targets, and passes axe in light and dark.

## Security review scope

- The owner comes only from the session.
- CSRF is required on the PUT.
- The body is a single field with only the allowed values; forged owner fields are rejected.
- Counts are scoped to the owner, tested User A versus User B.
- No new personal data beyond a 1–3 preference.

## Verification plan

**V1 (backend):** Spring integration tests through `node harness/verify.mjs --backend --allow-test-migrations` (disposable test database). Cases:
- Set, read and clear the goal.
- Invalid values and extra fields.
- Guest 401 and missing CSRF 403.
- User A versus User B.
- Counting lesson credits plus attempts on the local day only, including a time zone boundary.
- Account cascade.

Also:
- Next server Vitest and a V18→V19 upgrade check on PostgreSQL 17 via `--server-integration --allow-test-migrations`. The upgrade check confirms existing users get `NULL` and their streak data is untouched.
- Then `node harness/verify.mjs --frontend` with unit and e2e tests for the Home card.

**V2 (review):** the security review above, plus your review of this plan.

## Rollout and recovery

The change is additive and the column is nullable. To roll back, deploy the previous app version; the unused column is harmless. A separately approved forward migration can drop it later. Only disposable test databases are migrated as part of this feature.

## Approval request

Please approve:
1. V19 and the column.
2. The activity-count rule above.
3. The API and the Home card.
4. Running the backend tests on disposable test databases.

## Implementation notes (2026-11-21)

- `UserAccount` does not map `daily_goal` (Hibernate validate only checks mapped columns). The goal is written with JDBC under the owner-row lock, so JPA account saves never overwrite it.
- Verified: Spring 166/0 incl. DailyGoalIntegrationTests 6/6; disposable PostgreSQL 17 V19 upgrade check, Next server 172/172 and Next-mode browser 5/5; FE gate units 420/420, e2e 903/0.
