# READING-002 — interactive vocabulary and account word notebook

Status: approved by the user on 2026-10-25 for implementation, disposable verification and backed-up existing local DB/backend activation. Production/staging and Git commit/push remain excluded.

## Product scope

Add four original A1/A2/B1 reading exercises (six total). Highlight authored vocabulary in each English passage. A keyboard/touch-accessible word dialog shows context-specific VI/EN/ES meanings, IPA, example and explicit synthesized-English Play/Stop, with save/remove feedback and a link to Vocabulary. Selecting a bounded word/short phrase inside the passage exposes an explicit Look up action; selections outside the passage, long selections and invalid input do not trigger requests. A manual lookup input is also available when mobile selection is awkward.

Use authored entries first. Otherwise, on explicit lookup, query fixed Dictionary API and MyMemory HTTPS endpoints for English definition/IPA and selected-locale translation. Only the selected term is sent, never the passage, identity, cookie, context sentence or saved notes. No background bulk translation, scraping, key purchase or Azure setup. Bound input, timeouts, response size, cache size/TTL and request rate; handle missing IPA, not-found, partial data, quota/timeouts separately. Show source/attribution and machine-translation status. Speech is synthesized by the browser; do not download or persist external audio files. Public provider data is untrusted plain text. Private notebook data is never shared-cached.

## Why an additive table

Existing `saved_vocabulary` requires a FK to a published shared catalog UUID. Arbitrary selected words do not have those UUIDs. Do not let learners publish into the shared catalog or overload its immutable translations. Add `word_notes` alongside the existing saved list; existing saved rows remain intact and visible. A notebook entry is a learner's selected meaning, not a canonical dictionary publication.

## Proposed V13 schema

`word_notes`: UUID primary key; `user_id` FK to users with ON DELETE CASCADE; normalized English term VARCHAR(80); display term VARCHAR(80); IPA VARCHAR(160); English/Vietnamese/Spanish meanings VARCHAR(2000) each; example VARCHAR(600); source title VARCHAR(200); source URL VARCHAR(500); license name VARCHAR(120), license URL VARCHAR(500); translation source VARCHAR(80); created_at timestamptz. Optional strings default to empty. At least one meaning must be nonblank. Unique `(user_id, normalized_term)` makes repeated save idempotent; the first saved meaning is retained until explicitly removed/re-saved. Owner pagination index `(user_id, created_at DESC, id DESC)`.

No backfill, existing row rewrite, audio, quiz scores, lookup history, or streak credit. Existing account purge deletes notes through the user FK. Previous binaries ignore the new empty table.

## API and security

- `GET /api/v1/me/word-notes?page=0&size=50` (optional exact normalized `term` filter for dialog saved-status checks): USER owner only, no-store, bounded pagination.
- `POST /api/v1/me/word-notes`: USER + CSRF, exact bounded field allowlist, no caller-supplied owner/id/date/role. Normalize one-to-five English words, maximum80 characters, trim/collapse whitespace/lowercase for uniqueness. Lock active owner row before insert and deletion, matching account deletion. Return201 on insertion,200 on duplicate without silently overwriting the saved meaning. Parameterized SQL. No provider fetch on save.
- `DELETE /api/v1/me/word-notes/{id}`: USER + CSRF, valid UUID, owner-scoped idempotent204; no other-owner disclosure/mutation.
- `GET /api/v1/dictionary?term=...&locale=...`: authenticated learner, bounded term/locale, fixed provider hosts only, no redirects/arbitrary caller URL, no caller cookies/identity forwarded, short timeouts and bounded responses. No word logging. Cache only public dictionary results, never owner notes. Read requests do not create notebook entries.
- FE renders plain React text, preserves selection provenance, cancels stale lookups/speech, confirms successful saves before marking saved, and handles anonymous/expired/forbidden/load/save/delete/provider errors. Notebook state resets on account changes. Sources/links must pass HTTPS host validation and use safe external-link attributes.

## Impact and implementation order

1. Finish authored content/UI and controlled fixtures independently of migration approval.
2. After approval, add forward-only V13 and move the test-only failing probe V13 to V14. Never edit an applied V1–V12 migration.
3. Verify isolated H2 and a NEW PostgreSQL17 container `t-english-reading002-pg-disposable`, fixture DB `reading002_test`, loopback port65206. Inspect resolved target first; no inherited external DB credentials/URLs. Remove the disposable container after tests.
4. Tests: fresh V1–V13, V12→V13 upgrade, unchanged prior data, constraints/FK/dedup/cascade, repeat validation and transactional failing V14 rollback. Test ownerA versusB, CSRF, anonymous/admin/unavailable users, forged owner/unknown/oversize fields, duplicate/concurrent saves, deletion races and no streak effects. Provider tests use a controlled fixture, not live provider calls or Google credentials. Verify FE content/selection/popup/voice/save/Vocabulary/reload/account isolation and responsive VI/EN/ES/light/dark flows.
5. Run affected-stack checks, focused security review and record honest results. Activation is only allowed if its separate checkbox below is approved and these checks pass.

Normal CREATE TABLE/FK/index metadata locks only; no rewrite of existing domain rows. Roll out schema before the consuming backend. Existing saved-vocabulary API remains compatible.

## Optional approved local activation

Approval may include the existing local Docker DB/backend only, never production/staging. Before activation, make a private pg_dump custom-format backup, validate archive listing, record existing aggregate domain counts/current Flyway version and prior backend image. Build/recreate only backend after tests; let Flyway apply V13; check health, Flyway validation, new table and unchanged prior counts. Preserve Postgres container/volume/port5432. Do not log credentials or personal rows. Do not automatically write real-user notebook entries for smoke tests.

## Recovery

If app validation fails, restore the prior backend image and keep V13/table/notes intact; old binaries ignore the table. Never auto-drop notes, edit Flyway history or overwrite the live DB. Keep the private backup and old image as recovery artifacts; restore only after an explicit recovery decision. Applied schema fixes require a reviewed forward migration. No Git commit/push or production deployment is included.

## Research

- https://dictionaryapi.dev/ — English meanings/phonetics; actual responses may omit IPA/audio.
- https://mymemory.translated.net/doc/spec.php — explicit selected-term translation via GET; no contributions/imports.
- https://mymemory.translated.net/doc/usagelimits.php — anonymous free quota is currently5000 characters/day; handle unavailable/quota rather than promise unlimited service.

## Execution evidence — 2026-10-25

User explicitly approved disposable verification and existing-local activation after backup. Guarded H2 suite:106 tests,0 failures/errors,10 PostgreSQL-only skips. Disposable PostgreSQL17.11:17/17 tests passed, no skips, covering V12→V13, constraints, concurrent/owner saves, deletion/purge and deliberate V14 rollback probe. Temporary container was removed. Initial Spring constructor-injection and H2-only purge-test issues were corrected before final passing suites.

FE91/91 unit tests, lint, typecheck, normal build and30/30 controlled browser cases passed. See [focused security review](../reviews/reading-002-security.md). No auth protocol or dependency changes.

Local activation: built backend only, stopped backend briefly, captured pre-V13 aggregate counts and prior image, created private custom-format pg_dump and validated pg_restore listing before recreating backend. Flyway validated13 migrations and applied V13 successfully; healthUP; prior domain table counts unchanged; new word_notes empty; anonymous private API requests401 via backend and FE proxy. PostgreSQL container/volume/127.0.0.1:5432 preserved. No real-user notebook rows were written for smoke testing.

Private recovery artifact directory: `/Users/lehoangthien/Documents/Codex/2026-10-24/mjmj/work/reading002-local-rollout-zb_p_uij` (directory0700; dump/metadata0600). `rollout.json` records SHA-256, old/new image IDs, before/after aggregate counts and versions. Prior image retained. Do not auto-restore or drop schema. No production/staging deployment, Git commit or push. FE normal development server restored on3000.
