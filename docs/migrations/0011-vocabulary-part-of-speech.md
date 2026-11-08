# Saved vocabulary part of speech

Status: approved by user on 2026-11-08 for local V15 and disposable verification.

## Impact

Add Flyway V15, provided V15 is still unused at implementation time:
`word_notes.part_of_speech VARCHAR(80) NOT NULL DEFAULT ''`.
No existing column, meaning, example, identity or owner scope changes.
Dictionary parsing selects the POS from the same provider meaning as the saved
definition. Optional DTO fields retain compatibility with old clients.
Only validated bounded POS values are stored; unknown values stay empty.

Previously saved notes retain their original meanings and get no guessed POS.
Provide an explicit owner-scoped enrichment action that matches the saved English
definition to a provider sense; update only POS when the match is unambiguous.
Unmatched/unavailable entries stay unchanged and show an honest unavailable state.
No bulk provider job, no external request during migration.

## Rollout

Implement and review additive SQL, dictionary DTO/parser, saved-note DTO/service,
FE lookup/save/list and flashcard badge together. Apply locally only after approval.
Deployments to shared or production databases remain separate actions.
Existing duplicate-save semantics retain the first saved meaning.

## Verification boundary

Use a newly created disposable PostgreSQL 17 container named
`tenglish-pos-v15-verification`, database `tenglish_pos_v15_test`, fixture credentials
only; resolve and confirm its target before commands. No existing app database,
production data, live Google credentials or inherited DB/JVM/Maven configuration.
Disposable H2 checks are supplementary. Verify V14-to-V15 upgrade on synthetic
notes, retained counts/content, blank POS defaults, POS roundtrip, malformed inputs,
User A/B isolation, anonymous denial, provider failure/ambiguous enrichment and
concurrent enrichment/save/delete behavior. FE checks cover real payload shape,
new/old words, provider failure, themes, responsive badge and existing review.

## Recovery

Stop rollout on failed verification. For an existing local DB activation, take and
validate a private backup before applying V15. Additive column permits application
rollback without dropping data. Do not edit applied migration history or execute
automatic down migrations. Restore backup only with explicit authorization.
Disposable verification container cleanup must target the named test container.

Follow-up authorization 2026-11-08: user requested automatic POS display on card load. The frontend now invokes enrichment for the active missing-POS card automatically, retaining exact-sense matching and server request limits. No further schema change.
