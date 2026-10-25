# IPA-005: account-synced manual completion

Status: approved by the user on 2026-10-25 for the additive V12 migration, owner-only API/UI and disposable verification. The user requested retaining only the learner's explicit completion mark and confirmed that it must sync across devices. Production rollout and live-user database operations are excluded.

## Behavior and API

The 44 IPA cards retain the existing mark/unmark action. An explicit mark counts as completed without a quiz score, microphone recording, elapsed-time rule or assessment. An explicit unmark removes that completion. Reload, navigation, sign-out/sign-in and another device fetch the same account-owned state. Quiz attempts and scores remain session-local; this feature does not award streak credits or populate lesson/exercise history.

- `GET /api/v1/me/ipa-completions`: authenticated owner only; returns `{ "completedSoundKeys": ["i-long", "th-voiceless"] }`, a bounded list of at most 44 keys. Use `Cache-Control: no-store` and fresh same-origin requests.
- `PUT /api/v1/me/ipa-completions/{soundKey}`: USER session + CSRF; accept only `{ "completed": true }` or `{ "completed": false }`. Missing/null/unknown fields and unsupported sound keys fail validation. Return 204 for successful and repeated requests.
- The owner comes exclusively from the verified local principal. No user ID, owner, score, timestamp or role is accepted from the browser. Reads/writes reject unavailable accounts. Serialize writes on the active owner row, consistent with existing deletion/progress services.
- The UI loads the owner's state before enabling mark controls, blocks duplicate clicks during a save, updates card/group counts after a successful write, and retains prior state with a clear retryable error if the save fails. An expired session prompts sign-in. Stored state never moves between accounts through a shared client cache.

Stable ASCII sound keys (display symbols are not persistence identifiers):

`i-long, i-short, e, ae, uh, a-long, o-short, o-long, u-short, u-long, er-long, schwa, ei, ai, oi, ou, au, ia, ea, ua, f, v, th-voiceless, th-voiced, s, z, sh, zh, h, p, b, t, d, k, g, ch, jh, r, y, w, l, m, n, ng`.

## Proposed V12 schema

```sql
CREATE TABLE ipa_completions (
    user_id UUID NOT NULL,
    sound_key VARCHAR(32) NOT NULL,
    CONSTRAINT pk_ipa_completions PRIMARY KEY (user_id, sound_key),
    CONSTRAINT fk_ipa_completions_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_ipa_completions_sound_key CHECK (
        sound_key IN (
            'i-long','i-short','e','ae','uh','a-long','o-short','o-long',
            'u-short','u-long','er-long','schwa','ei','ai','oi','ou','au','ia','ea','ua',
            'f','v','th-voiceless','th-voiced','s','z','sh','zh','h',
            'p','b','t','d','k','g','ch','jh','r','y','w','l','m','n','ng'
        )
    )
);
```

A row means completed; absence means not completed. The composite primary key ensures one state per owner/sound and indexes owner reads/deletion. True uses conflict-safe insertion; false uses owner-scoped deletion. Both are idempotent. No quiz scores, answer payloads, audio, or timestamps are stored in this table.

## Impact and rollout

This is an additive empty table, with no backfill and no modification to V1–V11 or existing user/content rows. The current in-memory completion set is not durable and cannot be reliably migrated. PostgreSQL acquires normal table/FK metadata locks while adding the new table; no existing data rewrite or large index build is required. Previous binaries ignore this table. Apply V12 before starting the new backend binary. The deliberately failing test-only migration probe must move from V12 to V13 to avoid a version collision; it remains test-only and is expected to roll back.

## Verification boundary

Approval covers code, the V12 migration file and isolated local/CI migration verification only. Use the guarded fixed H2 database plus a newly created PostgreSQL 17 container named `t-english-ipa005-pg-disposable`, a new fixture database `ipa005_test`, and loopback port 65205. Confirm the resolved target before migration, avoid inherited database credentials/URLs, and remove the disposable container after checks. Do not connect to the existing project database or production/staging databases.

Verify fresh V1–V12 and V11-to-V12 upgrade, unchanged existing records, allowed-key/foreign-key/uniqueness constraints, repeat migration validation and failing V13 transactional rollback. Test authenticated owner isolation, forged-owner/invalid-input rejection, CSRF, anonymous/unavailable users, repeated true/false, concurrent writes and account-deletion cascade. Include a contract check that all 44 FE stable keys match the server allowlist and migration constraint. H2 passing supplements but does not prove PostgreSQL concurrency.

Frontend checks cover saved load/reload and a second browser context for the same user, another-user isolation, explicit mark/unmark, group counts, no quiz/recording prerequisites, load/save/expired-session errors and no state change on quiz completion. Run scoped tests followed by affected-stack lint/typecheck/build/integration checks. No live Google credentials or real personal data are needed.

## Recovery

Before production rollout (which is not authorized here), deploy the additive migration before its consuming binary. If application validation fails, revert the binary and leave the table/rows intact; prior versions ignore them. Do not drop saved completion rows or edit an applied migration. Fix applied schemas through a separately reviewed forward migration. Account purge cascades through the owner foreign key. Backup/restore operations and deployment remain outside this local approval.

## Approval

The user explicitly approved this V12 additive table, owner-only completion API/UI and the named disposable H2/PostgreSQL verification boundary. This approval does not include applying migrations to existing user databases or deploying the app.

## Local activation approval — 2026-10-25

The user separately approved backing up the existing local database and updating the local Docker backend to apply V11 and V12. Read-only inspection confirmed current Flyway version 10 and absence of ipa_completions. Before activation, create a private local pg_dump custom-format backup, validate its archive listing, and record aggregate row counts. Build the backend, recreate only its container, verify health/Flyway versions/schema, and compare existing domain row counts afterward. Keep the PostgreSQL container/volume and existing rows. This approval is local only, not production/staging deployment. Recovery uses the retained backup and old backend image if activation fails; do not automatically restore/drop data.
