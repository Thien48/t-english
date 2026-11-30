# PostgreSQL logical design

This is the logical model across completed and future slices. V1/V2 create `ipa_sounds` with BIGINT IDs and six seed records; preserve that API/data unchanged. V5 adds account tables and V6 adds the versioned content tables described below. Remaining personal-learning tables are future features. The existing IPA examples/translations are not normalized by V6.

## Entities and integrity

All listed ownership FKs are non-null. Use named constraints. Index referencing FKs used in lookup/deletion; PostgreSQL does not automatically create indexes for referencing columns.

| Table | Fields and constraints |
| --- | --- |
| `users` | UUID PK; nullable contact email and provider display/avatar metadata; preferred_language constrained to en/vi/es; validated IANA timezone; account status (active/deleting/disabled); created_at/updated_at timestamptz. Email is not unique identity. Validate display/avatar length and URL policy at the API boundary. |
| `user_identities` | UUID PK; user_id FK; provider, issuer, provider_subject, created_at; UNIQUE(provider, issuer, provider_subject), case-sensitive subject; index user_id. Initial policy permits only one identity per provider per user via UNIQUE(user_id, provider); changing that policy needs review. |
| `user_roles` | Composite PK `(user_id, role)`; role constrained to USER/ADMIN; grant timestamp and nullable granting-user FK. Every account receives USER; ADMIN is additive and never replaces USER. |
| `authorization_lock` | Singleton coordination row used to serialize ADMIN grant/revoke checks so concurrent requests cannot remove the final active administrator. |
| `lessons` | UUID PK, stable content key + immutable version, publication/archive state, and versioned resume schema. Lesson translations keyed by lesson_id + locale. CONTENT-001 finalizes this model in [its migration plan](migrations/0003-content-001-learning-foundations.md). V20 (CONTENT-003, [plan](migrations/0018-content-003-lesson-documents.md)) adds nullable document columns for four-skill lessons: section (reading/listening/speaking/writing), cefr, format, body_schema_version, body JSONB (localized text inline, shape validated by the application), body_sha256, and published_key. A document row is complete or all-NULL (legacy), its key is `<section>:<id>` up to 96 characters, and UNIQUE(published_key) allows one PUBLISHED version per key. Published bodies are never updated in place: only the import writes them (ADR 0006). |
| `exercises` | UUID PK, exact lesson-version FK, stable key + version, exercise kind, and versioned answer/grading schema. Translations keyed by exercise_id + locale. Keep referenced published versions immutable. |
| `vocabulary` | UUID PK, stable content/sense key + version, headword, and optional rights-reviewed reference-audio metadata. Translations keyed by vocabulary_id + locale. Same spelling may have multiple senses; do not force global word uniqueness. |
| `learning_progress` | UUID PK; user_id + lesson_id FKs and UNIQUE(user_id, lesson_id); status (not_started/in_progress/completed), numeric percentage CHECK 0..100, versioned resume position, optimistic lock version, last_accessed_at/completed_at. Completed requires 100 and completed_at; non-completed has no completed_at. Server checks that resume position belongs to the lesson. |
| `exercise_attempts` (dropped) | V8 created it for server-graded exercise answers. V23 (CONTENT-007, [decision](decisions/0007-content-007-progress-paths.md), [plan](migrations/0021-content-007-progress-paths.md)) drops it with its rows, indexes and constraints because answer keys are still in public lesson bodies; daily goals count lesson credits only. `exercises` and `learning_progress` stay. |
| `learning_activity_days` | Composite PK(user_id, learning_date); streak_period_id UUID, effective timezone at qualification, first_qualified_at. One credit per user/date. Period IDs keep expired runs separate after timezone changes. Only accepted server-side qualifying transactions may create rows; never accept a client-provided learning date. |
| `learning_streaks` | user_id FK/PK; nonnegative current_streak/longest_streak with longest >= current; last_learning_date, current_period_id, streak_timezone, version/lock. Derived cache, reconcilable from activity days grouped by period. |
| `ipa_completions` | Composite PK(user_id, sound_key); user FK ON DELETE CASCADE; CHECK allowlist of the 44 stable IPA sound keys. Row presence means explicitly completed, absence means not completed. No quiz scores, audio or timestamps. Owner-row locking makes repeated mark/unmark operations idempotent and safe with account deletion. See [V12 plan](migrations/0008-ipa-005-completion-status.md). |
| `saved_vocabulary` | UUID PK; user_id/vocabulary_id FKs; created_at; UNIQUE(user_id, vocabulary_id). |
| `word_notes` | V13 account notebook (V15 adds part_of_speech VARCHAR80 NOT NULL DEFAULT empty): UUID PK; user_id FK ON DELETE CASCADE; normalized_term/term80; ipa160; meanings en/vi/es2000 (at least one nonblank); example600; source_title200/source_url500; license_name120/license_url500; translation_source80; created_at timestamptz. UNIQUE(user_id, normalized_term); first saved sense retained until explicit remove/re-save. See [V13 plan](migrations/0009-reading-002-word-notes.md). |
| `word_set_learned_words` | V21 (VOCAB-012, [plan](migrations/0019-vocab-012-learned-words.md)): composite PK(user_id, set_id, word); user FK ON DELETE CASCADE; learned_at; coarse CHECKs on set_id (3-64 chars with a hyphen) and word (1-80 chars). The server accepts only (set, word) pairs from the shipped word-set data. Row presence means the owner marked the word as learned. |
| Spring Session tables (dropped) | V4 created `spring_session` / `spring_session_attributes` for Spring. V22 (ARCH-008, [plan](migrations/0020-arch-008-drop-spring-session.md)) drops both tables and their rows; Next uses `next_sessions`. |

Normalize ownership through user_id, not duplicated email/provider IDs. JSONB is for genuinely variable validated answers/resume payloads, not a replacement for FK relationships. No plaintext provider credentials belong in these tables.

## Access paths and ownership

- Progress: unique user/lesson index plus `(user_id, last_accessed_at DESC, id)` for resume lists.
- Attempts: `(user_id, submitted_at DESC, id)` for history and `(user_id, exercise_id, submitted_at DESC)` when required by the contract.
- Saved vocabulary: unique user/vocabulary plus `(user_id, created_at DESC, id)` for pagination.
- Word notes: unique user/normalized-term; `(user_id, created_at DESC, id DESC)` for bounded pagination. Active owner-row locks serialize save/remove with account deletion; no streak credit.
- Identity: provider/issuer/subject unique lookup and user_id for account deletion. Use exact trusted issuer normalization as defined in [authentication](authentication.md).
- Every personal service query includes the authenticated local user. For example, lookup by attempt id AND user id; UUID unpredictability is not authorization. Reject forged owner/role fields before persistence. If future child records duplicate ownership, enforce composite parent/owner FKs or derive ownership through the parent, rather than permitting contradictory owners.
- PostgreSQL row-level security may add defense in depth later; it is not assumed active and cannot replace service checks. A pooled-connection user-context design would require its own reviewed plan.

## Transactions, retries, and concurrency

1. **First login:** create local user and external identity in one transaction. The unique identity constraint arbitrates concurrent callbacks. Roll back the losing transaction fully and reload the winning account; no duplicate/orphan account and no email-based merge.
2. **Lesson update:** expected version/optimistic lock; conflicts return 409 and require refetch/reconciliation. Completion is server-validated and idempotent. A stale lower percentage cannot undo completion. Explicit reset would be a separate operation, not an accidental overwrite.
3. **Attempt submission:** insert attempt, apply synchronous grading/progress, credit activity day, and update streak under a per-user row lock in one transaction. Same idempotency key + payload returns the same result; different payload returns 409. Concurrent duplicates must not inflate streaks or attempt counts. Async evaluation needs explicit status/outbox design if selected later, not a partially committed synchronous transaction.
4. **Saved vocabulary:** unique constraint plus conflict-safe save/delete makes repeats idempotent. Always include owner in mutations.
5. **Account deletion:** mark account unavailable and revoke sessions; prevent in-flight login/data writes, then purge owned data under the approved lifecycle. Large asynchronous purges must be idempotent and observable, with no reactivation by stale sessions.

## Timezone and streak proposal

- Store instants in UTC via timestamptz; choose an IANA zone explicitly. Do not infer timezone from language, server location, or a browser-supplied date. Use a controlled server clock in tests.
- A successful accepted exercise submission (including a wrong answer) or a newly validated lesson completion qualifies. Login, opening a page, playing audio, and saving vocabulary do not. Duplicate retries of the same event never count again.
- Convert the server qualification instant to a calendar date in `streak_timezone`; UNIQUE(user_id, learning_date) credits once. If equal to last date, leave counts unchanged; if the next date, increment; after a gap, restart at one. Longest is monotonic. Serialize updates per user and handle first-row races.
- Display effective current streak as zero if last activity is earlier than yesterday in the streak zone, even if a cached counter has not been reset. Today or yesterday retains the current run. Do not require a midnight background job for correctness.
- Confirmed PROGRESS-003 timezone policy: keep `streak_timezone` fixed during an active streak. A profile timezone change applies to the next streak only after the previous streak has expired according to its original zone. Preserve historical date/zone credits; never reinterpret old events or award credit merely for changing timezone. The progress panel shows current/longest streaks and the effective timezone, with a profile-settings link when no timezone is selected.
- Test midnight, DST transitions, leap days, travel/timezone changes, duplicate submissions, first activity, missed days, and concurrent attempts. Date arithmetic follows calendar days, not elapsed 24-hour durations.

## Deletion, retention, and migrations

- User deletion cascades to identities, progress, attempts, activity days, streaks, saved vocabulary, IPA completion flags, and word notes under the deletion service. Invalidate sessions explicitly; framework session rows do not automatically share a domain FK. Do not cascade from shared lessons/exercises/vocabulary to user history.
- Referenced educational content should be archived or retain immutable historical versions; restrict hard deletion while referenced. Translation rows may cascade with their owning content once deletion is allowed.
- Approved account-deletion policy (2026-10-25): retain learning data for account lifetime; mark the account unavailable immediately; purge after a non-cancellable 30-day pending period. Backups are expected to expire within 30 days and restore procedures must replay deletions; deployment operations must enforce that expectation. Do not retain deleted users' full answers/audio in logs or analytics. Define minimal pseudonymous security-event retention separately before collecting it.
- IPA recording initially stays in browser memory and is released on stop/navigation. Upload, provider processing, object storage, consent, access control, and deletion TTL are separate approved work.
- For each migration plan: specify constraints/backfill, compatibility with existing app versions, lock impact, rollback/forward-repair strategy, backup/restore needs, and isolated PostgreSQL verification. Migrations live in `FE/db/migration` (moved from `BE/` by ARCH-007, bytes unchanged). Add forward-only versioned migrations after V2; do not use Hibernate auto-update or runtime session-schema creation.
- Production deployment uses a dedicated migration role; the runtime role gets only necessary data operations. Harness setup neither generates nor executes migrations. See [verification](verification.md) for the explicit test-migration boundary.
