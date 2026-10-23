# PROGRESS-003 migration plan — draft 1

Status: **approved for local implementation and disposable PostgreSQL/H2 verification on 2026-10-23**. The user's renewed implementation request after receiving this proposal is treated as acceptance of its scope and UX. It authorizes no production/staging access, deployment, commit, or push.

## Scope and policy proposal

Add two empty, user-owned tables for qualifying learning dates and the reconcilable streak cache. The implementation will qualify a newly accepted exercise attempt (whether correct or incorrect) and a newly validated transition to completed lesson progress. Repeated completion updates, idempotent attempt retries, login, page views, audio playback, and vocabulary saves do not create another credit.

The server uses the explicitly selected IANA timezone on the user's profile. If no timezone is selected, no streak credit is granted and the dashboard asks the user to set one; it does not infer a zone or accept a client date. During an active streak, the recorded streak timezone remains fixed. Once that streak has expired according to its original zone, the next qualifying action starts a new streak using the then-current profile timezone. Changing a profile timezone alone grants no credit.

Proposed dashboard UX: show current streak, longest streak, and the timezone used for the active streak in the progress panel. Show current streak as zero after a missed calendar day, calculated against the original streak timezone without a midnight job. With no selected profile timezone, show a link to profile settings.

## Schema and transaction design

Assuming the current local PROGRESS-002 V8 migration remains the version immediately before this feature, add forward-only Flyway V9 with:

- `learning_activity_days`: `(user_id, learning_date)` primary key, streak-period UUID, effective IANA timezone, and server-generated first qualification instant. The period UUID separates streak runs after an expired gap even if a timezone change makes calendar dates appear adjacent. User deletion cascades to these rows.
- `learning_streaks`: `user_id` primary/foreign key, current and longest counters, last learning date, current period UUID, frozen streak timezone, and version. Named checks enforce nonnegative counters and `longest_streak >= current_streak`. User deletion cascades to the cache.

Do not backfill old attempts or completed lessons: credits begin only for qualifying actions after application deployment. Existing V1–V8 objects and data remain untouched. Hibernate continues to validate schema; Flyway alone owns DDL.

Qualifying writes remain in the source event's transaction. Existing progress services lock the active user row; the streak update will use that same per-user serialization boundary, including first-row creation. It will derive the date from the server clock and effective zone, insert the date once, and update the cache atomically. Idempotent retries and same-day actions do not inflate counters. A repair/reconciliation operation will rebuild current/longest values from dates grouped by period UUID, preventing a timezone change from joining two expired runs. A calendar date already credited in a prior period remains credited once and is not rewritten.

## Impact, rollout, and recovery

The migration creates two empty tables, their ownership foreign keys/checks, and only the indexes needed for owner/date access. It performs no backfill, table rewrite, or scan of existing learning data. PostgreSQL takes catalog/schema locks to create the new objects; existing tables are not altered. Previous application versions ignore the new tables. Apply V9 before deploying application code that reads or writes streak data.

Test only against newly created disposable PostgreSQL 17 fixtures and the guarded H2 fixture after this plan is approved. Verify fresh V1–V9, V1–V8 upgrade to V9, constraints, transactional rollback, and repeated validation. Never inherit external database settings or use production/staging/user data. Production migration and deployment require separate authorization and an operator-confirmed backup/restore point, target, and migration-role boundary.

If application validation fails after V9, roll back the application binary and leave the additive tables/data intact. Do not drop credited days or edit an applied migration. Correct an applied schema with a separately reviewed forward migration. A migration failure must leave no partial objects or successful Flyway history row on PostgreSQL.

## Required verification

- Controlled-clock tests cover first activity, same day, consecutive days, gaps, midnight, both DST transitions, leap day, profile timezone changes during active and expired streaks, and unset timezone.
- PostgreSQL tests cover concurrent first activity, duplicate/idempotent events, rollback across source event/credit/cache, and cache reconciliation.
- Two-user tests prove owner-only reads and reject forged owner, date, timezone, and qualification fields; valid accepted exercise and lesson completion remain positive controls.
- Manual dashboard checks compare displayed current/longest streak and timezone with fixed sample timelines, including a missed day and unset profile timezone.

## Approval requested

Confirm the proposed qualification/timezone policy and dashboard UX above, and explicitly approve this draft's additive V9 migration plus the named disposable PostgreSQL/H2 verification scope. Any production/staging migration, deployment, commit, or push remains excluded.
