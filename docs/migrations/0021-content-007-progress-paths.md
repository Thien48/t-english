# CONTENT-007 migration plan: retire exercise_attempts (V23)

- Status: **Approved by the user on 2026-11-30 — V23 written and verified on disposable PostgreSQL 17; not applied to any shared or production database**.
- Decision: [CONTENT-007 progress-path decision](../decisions/0007-content-007-progress-paths.md) (accepted recommended split).
- Previous highest migration: V22 (`ARCH-008`). Existing V1–V22 files are immutable.

## What changes

- `learning_progress` (V7) is kept unchanged as the future resume path.
- `FE/db/migration/V23__drop_exercise_attempts.sql` drops `exercise_attempts` with its rows, indexes and constraints. `exercises`, `exercise_translations`, `learning_progress`, `lesson_activity_credits` and the streak tables are untouched.
- Application (same release): the `/api/v1/me/exercise-attempts` handler is removed and every method on that path answers `410 Gone` (problem+json), so old clients see a permanent answer instead of the generic transient 503. The exercise-history panel and its types/copy are removed. `GET /api/v1/me/daily-goal` counts lesson credits only.
- `harness/migration-manifest.json` lists V23; `FE/src/server/schema-catalog.json` was regenerated with `harness/server-tests.mjs --capture-catalog` (removals only: the 24 column/constraint/index rows of `exercise_attempts`); `docs/database-design.md` and `docs/api-contracts.md` are updated; the runner asserts the V22→V23 upgrade.

## Rollout order (corrected from the proposal)

The proposal planned to ship the app first and apply V23 later. That is not possible here: Next readiness (`FE/src/server/schema.ts`) requires the database to match `schema-catalog.json` **exactly**, so an app built with the V23 catalog refuses readiness on a V22 database, and a V22 build refuses it on a V23 database. V23 and the new build therefore ship together, as V17–V22 did:

1. **Retention gate (operator, before rollout).** Count `exercise_attempts` rows in production under the deployment runbook. No production access was used or authorized in this session. If rows exist and their deletion is not approved, stop and defer V23; do not silently erase or export answer data.
2. Take a normal encrypted database backup.
3. Stop or drain the old application instances.
4. Apply V23 in the approved migration step (`docker compose --profile migrate run --rm flyway migrate`). Never edit an applied migration.
5. Start the new build; readiness confirms the schema matches the catalog.

## Verification (disposable PostgreSQL 17)

- V16 → V23 upgrade: `exercise_attempts` absent; `exercises`, `exercise_translations`, `learning_progress`, `lesson_activity_credits`, `learning_streaks`, `learning_activity_days` present; earlier upgrade assertions still pass; existing V1–V15 history unchanged.
- Server suite 190/190 on the upgraded and on a fresh database, including the 410 retirement test and User A/B isolation for progress, lesson credits, streaks and daily goals; Next-mode browser flows 5/5.

## Recovery

Restore from the pre-migration backup and redeploy the matching earlier build. Flyway remains forward-only; do not hand-edit history or attempt an ad hoc reverse migration.
