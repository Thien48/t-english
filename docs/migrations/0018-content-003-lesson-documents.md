# CONTENT-003: Database schema for four-skill lesson documents

Status: **implemented and verified 2026-11-23; approved by the user on 2026-11-23** (answers "Duyệt kế hoạch" and "DB + lệnh import"). Approval covers V20, questions kept inside the lesson document, the immutability approach (database + import-only writer; production guard in OPS-002), and backend/PostgreSQL tests on disposable test databases only.

Decision: [ADR 0006](../decisions/0006-content-002-lesson-content-source.md). Follow-ups that use this schema: CONTENT-004 (import), CONTENT-005 (public API), CONTENT-006 (screens), CONTENT-007 (progress).

## Purpose

Let the existing `lessons` table (V6) hold one published, versioned document per Reading, Listening, Speaking and Writing lesson. This feature changes the schema only: no rows are written, and no API or screen changes.

## Facts that shape the design (checked 2026-11-23)

- `lessons`, `lesson_translations`, `exercises` and `exercise_translations` are empty everywhere. No migration seeds them, and no code inserts into them.
- No JPA entity maps `lessons`. Spring reads it with JDBC (`LearningProgressService`: `status`, `resume_schema` only), so `ddl-auto: validate` is unaffected.
- The static catalogs have four different shapes:
  - Reading: paragraphs, vocabulary and questions.
  - Listening: script, audio, cues and questions.
  - Speaking: prompt, guidance and sample.
  - Writing: tasks with accepted answers.

  English text and VI/ES support text are mixed inside each lesson (`{ en, vi, es }` fields). Forcing them into `lesson_translations (title, content)` per locale, or into `exercises` (only `CHOICE` / `SHORT_TEXT`), would lose structure.
- PROGRESS-005 keys are `<section>:<id>`, at most 96 characters (`lesson_activity_credits.lesson_key`).
- Backend tests run the same Flyway files on H2 (PostgreSQL mode). H2 has no PL/pgSQL triggers, no partial indexes and no `jsonb_typeof`; V18 already avoided PostgreSQL regex for the same reason.
- The Next server's readiness check (`FE/src/server/schema.ts`) requires the database to match `schema-catalog.json` **exactly**.

## Design

**One JSON document per lesson version, stored in `lessons`.**
- The document keeps each catalog's shape, with localized text inline.
- Questions and tasks stay inside the document. `exercises` is not used for four-skill lessons. Server grading, which would need it, is a CONTENT-007 decision.
- Shape validation lives in the application, as one zod schema per section and body version. The import (CONTENT-004) and the API (CONTENT-005) share it. The database enforces completeness, identity and publication rules.

Proposed `V20__add_lesson_documents.sql`, if V20 is still unused at implementation time:

```sql
-- CONTENT-003: versioned four-skill lesson documents in the existing lessons table. Legacy V6-shaped rows keep NULLs.
ALTER TABLE lessons ADD COLUMN section VARCHAR(16);
ALTER TABLE lessons ADD COLUMN cefr VARCHAR(2);
ALTER TABLE lessons ADD COLUMN format VARCHAR(24);
ALTER TABLE lessons ADD COLUMN body_schema_version SMALLINT;
ALTER TABLE lessons ADD COLUMN body JSONB;
ALTER TABLE lessons ADD COLUMN body_sha256 CHAR(64);
ALTER TABLE lessons ADD COLUMN published_key VARCHAR(120);

ALTER TABLE lessons ADD CONSTRAINT ck_lessons_section
    CHECK (section IS NULL OR section IN ('reading', 'listening', 'speaking', 'writing'));
ALTER TABLE lessons ADD CONSTRAINT ck_lessons_cefr
    CHECK (cefr IS NULL OR cefr IN ('A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'));
-- A document row has every document field and a key of the form '<section>:<id>' that fits lesson_activity_credits.
ALTER TABLE lessons ADD CONSTRAINT ck_lessons_document_complete CHECK (
    (section IS NULL AND cefr IS NULL AND format IS NULL AND body_schema_version IS NULL
        AND body IS NULL AND body_sha256 IS NULL)
    OR (section IS NOT NULL AND cefr IS NOT NULL AND body_schema_version > 0 AND body IS NOT NULL
        AND body_sha256 IS NOT NULL AND char_length(content_key) BETWEEN 9 AND 96
        AND content_key LIKE section || ':%')
);
-- At most one PUBLISHED version per key, without a partial index (unsupported on H2): NULLs never collide.
ALTER TABLE lessons ADD CONSTRAINT ck_lessons_published_key CHECK (
    (status = 'PUBLISHED' AND published_key = content_key)
    OR (status <> 'PUBLISHED' AND published_key IS NULL)
);
ALTER TABLE lessons ADD CONSTRAINT uq_lessons_published_key UNIQUE (published_key);

CREATE INDEX ix_lessons_section_status ON lessons (section, status, content_key);
```

**What each part enforces**

| Rule | How |
| --- | --- |
| Key and version are unique | Existing `uq_lessons_content_version (content_key, version)` |
| At most one live version per lesson | `published_key` + unique constraint (AC3) |
| Draft → published → archived states are consistent | Existing `ck_lessons_publication_state` |
| Every document row is complete; keys match the section and the V18 key length | `ck_lessons_document_complete` |
| Legacy V6 rows (none exist) stay valid | NULL branch of the same check; no backfill |
| `resume_schema` stays required | Import writes `{"schemaVersion":1,"stepKeys":[…],"itemCount":n}`, which Spring and Next already accept |
| Body shape, EN/VI/ES text, 256 KiB size limit, key characters `[a-z0-9-]` | Application zod schema in CONTENT-004/005 (not portable to H2 checks) |

**Published versions are immutable: partly enforced by the database.**
- No CHECK can compare old and new values, and a trigger would not run on H2. So the database guarantees "one live version per key" and "a new version is a new row", but not "nobody ever UPDATEs `body`".
- Proposal:
  1. The import command is the only writer. It inserts new versions and only changes `status` / `published_at` / `archived_at` on old ones. CONTENT-004 tests that it never updates a document column.
  2. `body_sha256` records the document hash, so the import can detect a changed source (new version) or a tampered row (fail and report).
  3. A PostgreSQL-only guard for production follows in OPS-002: a column-level `GRANT UPDATE (status, published_at, archived_at, published_key)` for the runtime role, or a trigger. It needs a production migration role, so it stays out of this feature.

  Please confirm this meets AC3, or ask for a stronger guard now (that would mean a PostgreSQL-only migration location and a change to how H2 tests run).

## Impact and compatibility

- **Locks:** each `ALTER TABLE … ADD COLUMN` without a default and each new CHECK takes a brief `ACCESS EXCLUSIVE` lock on `lessons`. The table is empty, so this is instant. `learning_progress` and `exercises` hold foreign keys to `lessons` but are not rewritten.
- **Spring:** no entity change. The Spring JDBC queries select explicit columns, so new columns are ignored.
- **Next server:** `schema-catalog.json` is regenerated from a disposable PostgreSQL 17 database (`harness/server-tests.mjs --capture-catalog`). Because readiness needs an exact match, V20 and the new catalog must ship in the same release. An older Next build will refuse readiness on a V20 database. This matches how V17–V19 shipped.
- **No data change:** nothing is written, backfilled or deleted, and `flyway_schema_history` for V1–V19 is unchanged.
- **Docs and manifests:** `docs/database-design.md` (lessons row), `FE/src/server/schema-catalog.json` and the V20 hash in `harness/migration-manifest.json` are updated together with the migration.

## Verification plan (CONTENT-003-V1)

All runs use disposable test databases only, through the guarded harness commands.

1. **Spring:** `node harness/verify.mjs --backend --allow-test-migrations` (H2 plus the existing suite).
   - Add one integration test class that inserts through JDBC and checks:
     - A complete document row is accepted.
     - A partial document, wrong section prefix, over-long key, bad CEFR or bad section is rejected.
     - Two PUBLISHED versions of one key are rejected.
     - DRAFT → PUBLISHED → ARCHIVED with a newer version published succeeds.
     - A legacy NULL-document row is still accepted.
2. **PostgreSQL 17:** `node harness/verify.mjs --server-integration --allow-test-migrations` (V19 → V20 upgrade).
   - Existing data and history are unchanged.
   - The same constraint cases pass on real PostgreSQL, because H2 does not prove PostgreSQL behavior.
   - The Next server schema test passes with the regenerated catalog.
3. **Frontend:** `npm.cmd run typecheck` and the FE unit suite, because the catalog JSON is imported by server code.

## Rollout and recovery

- The change is additive, there are no rows, and it is deployed together with the matching app build.
- **Rollback:** redeploy the previous Spring build (unaffected). A previous Next build needs the previous catalog, so for Next-mode rollback, use a separately approved forward migration that drops the seven columns and three constraints (`V21`). The empty table makes that safe. Never edit or delete V20 after it has run anywhere.
- **Backup:** a normal pre-deploy backup is enough. No production database exists yet (OPS-002).

## Out of scope

- The import command and any rows (CONTENT-004).
- APIs (CONTENT-005), screens (CONTENT-006) and progress linkage or `exercises` reuse (CONTENT-007).
- Word sets and Japanese content.
- Production grants (OPS-002).

## Approval request

Please approve:
1. V20 and the columns/constraints above.
2. Keeping questions inside the lesson document rather than in `exercises`.
3. The immutability approach (database + import-only writer now, production guard in OPS-002).
4. Running backend and PostgreSQL tests on disposable test databases only.

## Implementation notes (2026-11-23)

- Existing Spring tests insert legacy `PUBLISHED` lessons without a document. So `ck_lessons_published_key` applies the "published_key mirrors content_key while PUBLISHED" rule only to document rows (`section IS NOT NULL`); legacy rows must keep `published_key` NULL. Their behavior is unchanged.
- `ck_lessons_document_complete` also checks `char_length(body_sha256) = 64`. The `CHAR(64)` column type alone pads shorter values instead of rejecting them.
- Tests: `LessonDocumentSchemaIntegrationTests`, which runs on H2 in `--backend` and on PostgreSQL 17 in `--server-integration`. The runner also checks that the V20 upgrade adds 7 nullable columns and writes no rows.
- The first test run caught a NULL gap: `published_key = content_key` is UNKNOWN when `published_key` is NULL, and a CHECK accepts UNKNOWN, so a PUBLISHED document without a key slipped through. Review then found the same gap for `body_schema_version > 0`. Both branches now test `IS NOT NULL` explicitly, with a test for each. V20 had not run on any non-disposable database, so the file was corrected before release.
