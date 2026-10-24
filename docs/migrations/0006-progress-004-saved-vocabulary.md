# PROGRESS-004 saved vocabulary migration plan

Status: **approved for local implementation and isolated PostgreSQL 17/H2 verification on 2026-10-24**. Production/staging access, deployment, commit, and push remain excluded.

## Scope and schema

Add forward-only Flyway V10 with an initially empty `saved_vocabulary` table containing a UUID primary key, non-null `user_id` and `vocabulary_id` foreign keys, and server-generated `created_at TIMESTAMPTZ`. Enforce `UNIQUE (user_id, vocabulary_id)` for idempotent saves. User deletion cascades to saved rows; vocabulary deletion is restricted while referenced. Add the owner/creation-time/id index for stable owner pagination and a vocabulary index for its referencing foreign key. Do not change V1-V9 or backfill existing data.

The application release will use only the authenticated local user UUID, query saved rows by that owner, and expose localized vocabulary data without accepting an owner in request input. Proposed API behavior follows the existing contract: `GET /api/v1/me/saved-vocabulary` with bounded stable pagination and locale selection; `PUT /api/v1/me/saved-vocabulary/{vocabularyId}` returns 201 for a new save and 204 for an existing save; `DELETE` is owner-scoped and returns 204 when already absent. Every private response is no-store and unsafe requests retain CSRF protection.

## Impact and rollout

V10 creates one empty table and its constraints/indexes. It performs no backfill, data rewrite, or index build on existing learning tables. PostgreSQL will take schema and foreign-key metadata locks while creating the new objects; the existing `users` and `vocabulary` rows remain unchanged. Previous application versions ignore the additive table. Apply V10 before deploying code that reads or writes saved vocabulary.

## Verification boundary

Use only a newly created disposable PostgreSQL 17 database/container with loopback access and fixture credentials, plus the repository's guarded fixed H2 fixture after approval. Confirm the resolved PostgreSQL target before migration. Verify fresh V1-V10 and V1-V9-to-V10 upgrade, repeated Hibernate validation, foreign keys and delete behavior, uniqueness, concurrent/repeated saves, idempotent removal, localized mapping, stable bounded pagination, invalid/missing vocabulary, CSRF, forged-owner rejection, and User A versus User B list/read/update/delete isolation. Do not inherit external database settings or use production, staging, or user data. H2 is supplemental and does not establish PostgreSQL constraint/concurrency behavior.

## Recovery

If application validation or behavior fails, roll back the application binary and leave V10 and any saved rows intact; the previous version ignores the additive table. Do not drop saved data or edit an applied migration. Correct an applied schema with a separately reviewed forward migration. Use the standard database backup/restore procedure if migration execution damages unrelated data. Production migration, deployment, migration-role grants, and backup execution remain outside this approval scope.

## Approval

The user approved the additive Flyway V10 scope and isolated PostgreSQL 17/H2 verification boundary on 2026-10-24.
