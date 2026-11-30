# CONTENT-007 proposal: progress and exercise attempt paths

- Status: **Proposed — awaiting user approval**.
- Scope: choose the future of `learning_progress` and `exercise_attempts` after four-skill lesson documents became canonical in the database. This proposal does not authorize or apply a migration.
- Related: [ADR 0006](0006-content-002-lesson-content-source.md), [database design](../database-design.md), [migration proposal](../migrations/0021-content-007-progress-paths.md).

## Current facts

- PROGRESS-005's completion-credit endpoint is the path currently used when a lesson is finished. CONTENT-007 now validates its stable key against a currently published document in `lessons`.
- `learning_progress` is implemented and read by the learner progress panel. Its existing UUID foreign key and resume schema fit the imported lesson rows, but lesson screens do not yet write resume checkpoints.
- `exercise_attempts` and the exercise-history UI exist. The four-skill importer currently publishes quiz questions inside lesson document bodies rather than creating rows in `exercises`; answer keys are included in those public bodies. Activating server grading therefore needs a separate content/API design so trusted answers are not sent to the client.
- No production database was inspected. Row counts and retention requirements for either table are unknown.

## Recommendation for review

1. Keep `learning_progress` as the future resume path. Its current schema already references canonical lesson UUIDs; no SQL migration is proposed for this choice. Implementing lesson checkpoint writes/resume remains separate product work.
2. Retire `exercise_attempts` until structured exercises and server-safe answer delivery are designed. Do not accept or display scores as server-graded while answer keys remain in public lesson bodies.
3. Preserve `lesson_activity_credits`, streaks and daily goals. This decision does not change their contracts or existing data.

## Alternatives

- **Make both paths live:** add progress checkpoint writes/resume and a versioned exercise import/grading contract; remove answer keys from public lesson responses before accepting server-graded attempts. This is materially larger and needs an explicit content/API design.
- **Retire both paths:** remove the progress and exercise-history screens/APIs and archive the tables. This would discard the planned resume capability and needs a product-data retention decision.
- **Recommended split above:** retain the resume capability; retire attempts until server grading can be trusted.

## Approval requested

Approve or replace the recommendation for `learning_progress` and `exercise_attempts`. After approval, this record will be updated to accepted, the matching migration plan will be finalized, and any schema or UI/API retirement work will proceed under that approved scope. Until then there is no DDL change.
