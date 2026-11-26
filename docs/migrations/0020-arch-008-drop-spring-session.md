# ARCH-008: Drop the retired Spring session tables

Status: **approved by the user on 2026-11-26** ("Approve the plan" in the Claude Code session). Approval covers V22, the manifest/catalog/runner/docs changes and the guarded disposable runner only.

## Purpose

`spring_session` and `spring_session_attributes` were created by V4 for Spring Session. ARCH-007 retired Spring on 2026-11-23, and the Next server uses `next_sessions`. Nothing reads or writes the old tables now. Any rows left in them hold serialized Java session attributes that may contain profile data, so keeping them is a privacy risk with no use.

## Impact

Add Flyway `V22__drop_spring_session_tables.sql`:

```sql
-- ARCH-008: remove the Spring Session tables retired by ARCH-007 (docs/migrations/0020-arch-008-drop-spring-session.md).
DROP TABLE IF EXISTS spring_session_attributes;
DROP TABLE IF EXISTS spring_session;
```

- The child table is dropped first. Dropping a table removes its rows, indexes, primary keys and foreign keys, so no separate `DELETE` is needed.
- `IF EXISTS` keeps the migration safe on a database where someone already removed the tables by hand.
- V4 and every other applied file stay unchanged. History remains forward-only.
- No application code reads these tables (`rg spring_session FE/src` matches only `schema-catalog.json`).

Files that change with the migration:
- `harness/migration-manifest.json`: add V22 with its SHA-256.
- `FE/src/server/schema-catalog.json`: regenerate with the runner's `--capture-catalog` mode on a disposable container. The expected diff is removals only: the columns, constraints and indexes of the two tables.
- `harness/server-tests.mjs`: an upgrade check (below).
- `docs/database-design.md`: remove the Spring Session row and note V22. Also update the ARCH-007 follow-up notes.

## Verification plan (disposable PostgreSQL 17 only)

Run through `node harness/verify.mjs --server-integration --allow-test-migrations`, which creates and removes its own container. It checks:
- A fresh V1–V22 apply, then catalog validation.
- An upgrade from V21 to V22 with a synthetic `spring_session` row and its attribute row:
  - both tables are gone after V22;
  - row counts of `users` and `next_sessions` stay the same.
- The V1–V21 history prefix is unchanged.
- The full server suite and the Next-mode browser flows.

## Rollout and recovery

- During verification, only the disposable test containers are migrated.
- **Local development database:** once the catalog changes, the Next server refuses to start against a V21 schema (`SchemaMismatchError`), just as it did with V17. Applying V22 to the dev database in `t-english-postgres-1` is a separate step:
  - It needs your explicit approval.
  - A `pg_dump -Fc` backup is taken first and kept outside the repository.
  - Then the pinned Flyway image runs `migrate` and `validate`.
- Shared or production databases are out of scope.
- **Recovery:** there is no down migration. The data is unusable without Spring, so recovery means restoring the backup (with separate authorization). If verification fails, stop and report, and do not edit V22 after it has been applied anywhere except a failed disposable test.

## Approval request

Approval authorizes:
- writing V22 as above;
- the manifest, catalog, runner and documentation changes;
- running the guarded disposable PostgreSQL runner.

It does not authorize migrating the local development database, a commit, a push or a deployment. Each of those is asked for separately.
