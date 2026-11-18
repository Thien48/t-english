# VOCAB-008: Spaced review schedule for saved words

Status: **approved by the user on 2026-11-18** (answer "Approve the plan" in the Claude Code session). Approval covers V17, the Spring, Next-server and frontend changes, and the two guarded disposable PostgreSQL runners only.

## Purpose

Turn the personal word notebook into a daily review queue. Each saved word gets a schedule that the learner's recall rating moves forward, using an SM-2 style rule. The English home and the Vocabulary page show how many words are due today. A review session serves only due words.

## Impact

Add Flyway `V17__add_word_note_review_schedule.sql`, provided V17 is still unused at implementation time. The migration only adds columns to `word_notes`; nothing is dropped, renamed or backfilled from outside data.

| Column | Type and constraint | Default for existing and new rows |
| --- | --- | --- |
| `review_due_on` | `DATE NOT NULL` | `CURRENT_DATE` (existing words are due on the first day after rollout) |
| `review_interval_days` | `INTEGER NOT NULL`, `CHECK (0..36500)` | `0` |
| `review_repetitions` | `INTEGER NOT NULL`, `CHECK (>= 0)` | `0` |
| `review_ease_permille` | `INTEGER NOT NULL`, `CHECK (1300..3000)` | `2500` (SM-2 ease 2.5, stored as an integer) |
| `review_lapses` | `INTEGER NOT NULL`, `CHECK (>= 0)` | `0` |
| `last_reviewed_at` | `TIMESTAMP WITH TIME ZONE NULL` | `NULL` |

Index: `ix_word_notes_owner_due ON word_notes (user_id, review_due_on, created_at, id)`, for the due count and the queue.

Design choices:
- **Columns on `word_notes` instead of a new table.** Owner scope, the unique `(user_id, normalized_term)` rule and the existing `ON DELETE CASCADE` from `users` apply automatically. Deleting a word or the account deletes its schedule (AC3), and no orphan rows are possible.
- **No per-review history table.** Only the current schedule and the last review time are stored. This keeps the new personal data minimal.

## Scheduling rule (AC1)

The learner rates each card **Again**, **Hard**, **Good** or **Easy**. These map to SM-2 quality scores q = 1, 3, 4 and 5.

1. If **q < 3** (Again):
   - repetitions reset to 0;
   - interval becomes 1 day;
   - lapses increase by 1.
2. Otherwise:
   - repetitions increase by 1;
   - interval is 1 day for the first repetition, 6 days for the second, and `round(previous interval × ease)` after that, capped at 36,500 days.
3. Ease is updated in every case: `EF' = EF + (0.1 − (5 − q) × (0.08 + (5 − q) × 0.02))`, floored at 1.3 and capped at 3.0, then rounded to a whole permille.
4. The new due date is "today" plus the interval. "Today" is the learner's local date in their profile time zone, using the same time-zone rule as the streak (UTC when unset or invalid).

The rule lives in one pure function per stack: TypeScript in the Next server and Java in Spring. Both are tested against the same table of cases.

## API

These endpoints are owner-scoped, need an active account, and are versioned under `/api/v1`.

| Method and path | Request | Response |
| --- | --- | --- |
| `GET /me/word-notes/review/summary` | — | `{ dueToday, total, today }` |
| `GET /me/word-notes/review?size=1..50` | — | `{ items: [{ note, reviewPreview: { again, hard, good, easy } }], dueToday, today }`: due notes only (`review_due_on <= today`), oldest due first, each with the interval in days that every rating would give |
| `POST /me/word-notes/{id}/review` | `{ "rating": "again" \| "hard" \| "good" \| "easy" }` | Updated note with its schedule |

Behaviour and errors:
- The rating is written under the existing owner-row lock. It applies only while the word is due.
- Rating a word that is not due returns **409**. This makes double submits and stale tabs harmless.
- An unknown rating, extra fields or a malformed id returns **400**.
- Another user's word or a missing word returns **404** (no existence leak).
- An anonymous request returns **401**; a disabled or deleted account returns the same error as today.
- The existing note DTO gains optional schedule fields (`reviewDueOn`, `reviewIntervalDays`, `reviewRepetitions`), so old clients keep working.
- The existing word-request size limit and request limits apply.

Both backends get the same change while ARCH-007 keeps Spring as the default:
- **Spring:** `WordNote` entity mapping, service, controller and exception handler.
- **Next server:** `FE/src/server/vocabulary`, route matcher and `FE/src/server/schema-catalog.json`. The catalog validator must know the new columns.

## Frontend (AC2)

- **Vocabulary page:** the due count, plus a *Review due words* session. A card shows the term first; *Show answer* reveals the meaning, IPA, part of speech and example; then four rating buttons, each with its next interval written in text.
- **English home:** signed-in learners see the due count with a link to the session. Guests see nothing, because they have no saved words.
- Loading, empty ("nothing due"), error and offline states are covered.
- The session uses the UI-010 action bar, keyboard shortcuts 1–4, EN/VI/ES/JA copy and reduced motion.

## Security review scope

- **New personal data:** recall ratings over time (schedule fields and the last review time). Stored only with the owner's note and deleted with it and with the account. Never logged, never in analytics, and not exposed to admins.
- **Authorization:** every query filters by `user_id = principal` and joins an active user.
- **Tests:** User A cannot read, count or rate User B's words (404/empty). Anonymous requests get 401 and CSRF is enforced on POST, as for the existing note endpoints.
- **Input:** strict rating enum, body size limit, page size bound. Dates are computed on the server, never taken from the client.

## Verification plan

- **Unit, both stacks:** scheduling table (first, second and nth success; lapse; ease floor and cap; interval cap; time-zone day boundary).
- **FE unit:** due-count widget, session flow, rating buttons, empty and error states.
- **E2E (synthetic API fixtures):**
  - review journey on desktop, tablet and mobile with axe in light and dark;
  - home due count;
  - 409 handling for a stale tab;
  - layout at 375, 768 and 1440 px.
- **Disposable PostgreSQL only, through the existing guarded runners:**
  - `node harness/verify.mjs --backend --allow-test-migrations` (Spring) and `node harness/verify.mjs --server-integration --allow-test-migrations` (Next server). Each creates its own fresh `postgres:17-alpine` container and removes it afterwards.
  - Checks:
    - fresh V1–V17 apply and a V16 → V17 upgrade with synthetic notes: counts and content kept, defaults set;
    - catalog validation;
    - User A/B isolation, anonymous denial, invalid ratings, not-due 409;
    - concurrent rating, delete and account deletion;
    - account deletion removes schedules.
- **Before completion:** `node harness/verify.mjs --frontend` and a focused security review (V3).

## Rollout and recovery

- Only the disposable test containers are migrated during verification.
- Applying V17 to the existing local development database, or to any shared or production database, is a separate action that needs its own authorization and a validated private backup first.
- The change is additive, so the application can roll back without dropping data. Older Spring builds ignore unmapped columns because Hibernate validation only checks mapped ones.
- Never edit V17 after it has been applied outside a failed isolated test. Fix forward with V18. No automatic down migration.
- If verification fails, stop and report. Clean up only the named test containers the runners created.

## Approval request

Approval authorizes:
- writing V17 as described;
- the Spring, Next-server and frontend changes above;
- running the two guarded disposable PostgreSQL runners.

It does not authorize migrating the local development database, a shared or production database, switching `APP_BACKEND`, a commit or a deployment.

## Implementation notes (2026-11-18)

- **Previews come from the server.** The rule stays on the server; the client never holds a copy. The queue sends each card's interval preview, which the rating buttons show.
- **New words get the learner's local date.** Saving a word sets `review_due_on` to the learner's local date, not the database default. The `CURRENT_DATE` default is used only for rows that existed before V17.
- **Request size limit.** The Spring word request limit filter (64 KB) now also covers `POST /me/word-notes/{id}/review`. The Next server applies the same limit through `readJsonBody`.
- **Guarded runner changes** (`harness/server-tests.mjs`, with V17 added to `harness/migration-manifest.json`):
  - checks that the V1–V15 history is an unchanged prefix;
  - runs a V16 → V17 upgrade with a synthetic note and an owner-delete cascade check;
  - runs `WordNotesIntegrationTests`, `WordNotesReviewIntegrationTests` and `ReviewScheduleTests` on PostgreSQL.
- **Schema catalog.** `FE/src/server/schema-catalog.json` was regenerated with the runner's `--capture-catalog` mode on a disposable container. The only additions are the six columns, four checks and one index of V17.

## Local development database (2026-11-18)

After the user's explicit approval ("Backup rồi áp V17"), V17 was applied to the local development database in `t-english-postgres-1`, because the Next server refused to start against a V16 schema (`SchemaMismatchError`):
- **Before:** history was at V16, with 3 saved words and 1 user.
- **Backup:** `pg_dump -Fc`, 68 KB, stored outside the repository at `C:\Users\Win\tenglish-backups\tenglish-dev-pre-v17-20261118-230614.dump`. `pg_restore -l` listed 26 tables with data, including `word_notes`, `users` and `flyway_schema_history`.
- **Apply:** the pinned Flyway 12.4.0 image applied V17 only, then `flyway validate` passed.
- **After:** history is at V17. Still 3 saved words and 1 user. All 3 words have the SM-2 start values and are due today.
- **Recovery:** restoring the dump needs separate authorization. The change is additive, so the application can also roll back without dropping data.
