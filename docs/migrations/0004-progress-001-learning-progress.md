# PROGRESS-001 learning progress migration plan

Status: approved for the isolated implementation and verification scope on 2026-10-23. This plan does not authorize a production migration, deployment, commit, or push.

## Impact and compatibility

Add forward-only Flyway V7, `learning_progress`, with UUID identity, `user_id` and immutable lesson-version foreign keys, unique `(user_id, lesson_id)`, a per-owner resume-list index, status/percentage/completion invariants, versioned JSONB resume position, optimistic `version`, and server-owned access/completion timestamps. No existing rows need backfill; no existing table or V1–V6 migration is changed. Older application versions ignore the additive table. Apply the migration before the application version that reads/writes progress. The DDL creates only one table and one index; it does not rewrite or lock existing content rows.

## Verification boundary

Use the guarded fixed H2 fixture and a newly created disposable PostgreSQL 17 database/container with loopback-only access and fixture credentials. Verify fresh V1–V7, V1–V6 then V7 upgrade, repeat validation, constraints, transactional progress updates, owner isolation, and concurrent expected-version updates. Force a separate test-only V8 DDL failure and confirm PostgreSQL rolls back the probe table and history row. Do not inherit external database settings or use production/user data.

## Recovery

Before the application uses progress, an application rollback is compatible because the previous version ignores V7. Once progress writes exist, do not drop V7 or its data: recover by deploying a forward repair migration. Use the standard database backup/restore procedure if the migration itself damages unrelated data; this additive DDL has no backfill to reverse. Production runtime/migration grants and backup execution remain deployment-operator responsibilities and are not changed here.
