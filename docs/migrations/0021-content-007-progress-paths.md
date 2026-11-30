# CONTENT-007 migration proposal (approval required)

- Status: **Proposed — no migration file created**.
- Decision dependency: [CONTENT-007 progress-path proposal](../decisions/0007-content-007-progress-paths.md).
- Current highest migration: V22 (`ARCH-008`). Existing V1–V22 files are immutable.

## Proposed path if the user approves the recommended split

- Keep `learning_progress` (V7) unchanged. It already has an owner-scoped unique key, FK to `lessons.id`, optimistic versioning and resume JSON; the four-skill importer already publishes lesson UUIDs and resume schemas.
- Retire `exercise_attempts` only after removing the exercise-history UI and API consumers in a compatibility release. Keep lesson completion credits/streaks/daily goals unchanged.
- V23 would be a forward-only migration that drops `exercise_attempts` and its dependent indexes/constraints. The migration must be added to `harness/migration-manifest.json`; refresh `FE/src/server/schema-catalog.json`; update `docs/database-design.md`; and update disposable-upgrade expectations in `harness/server-tests.mjs`.

## Impact, rollout and recovery

1. Before rollout, obtain an approved production row-count and retention review for `exercise_attempts`. No production access is authorized by this proposal. If rows exist and retention is not approved, stop and defer the drop; do not silently erase or export answer data.
2. Release the application version that removes the exercise-history reads and exercise-attempt API routes. Confirm all old instances have drained before the DDL step.
3. Take a normal encrypted database backup under the deployment runbook, then apply V23 in the separately approved migration step. Never edit an applied migration.
4. Verify the V22→V23 upgrade and fresh install on disposable PostgreSQL; assert the table is absent, the remaining progress/streak schema is unchanged, and the owner routes for retained paths still pass their A/B isolation tests.
5. Recovery is restore from the pre-migration backup plus redeploy of the matching application build. Flyway remains forward-only; do not hand-edit history or attempt an ad hoc reverse migration.

## If a different option is approved

- If both paths become live, do not apply this drop plan. First review a separate implementation plan for resume events and server grading, including a content/API change that withholds correct answers from public lesson bodies.
- If both paths are retired, expand the impact and retention review to `learning_progress`; the proposed V23 above is insufficient.
