# CONTENT-001 — learning content foundations

## Approval and scope

Approved in chat on 2026-10-23: additive V6 migration for lesson, exercise, vocabulary, and translation records; versioned answer/grading and resume contracts; deterministic test-only fixtures; fixed H2 and newly created disposable PostgreSQL 17 verification. Keep IPA routes and six V1/V2 seed rows unchanged. Do not rewrite IPA data, publish production audio, deploy, commit, or push.

## Model and behavior

- `content_key` is the stable authored identifier; `(content_key, version)` identifies a lesson or vocabulary version. Exercises use `(lesson_id, content_key, version)` and point to the exact lesson version. Published material is revised by inserting a new version; archival changes availability, not historical references. V6 restricts deleting a lesson while exercises reference it. Future attempts and saved-vocabulary features must add non-cascading FKs to the exact content UUID/version. Translation children cascade only when an owning content row can be deleted. V6 adds no authoring routes; any later write path must enforce and test published-version immutability.
- Publication states are `DRAFT`, `PUBLISHED`, and `ARCHIVED`; checks require publication/archive timestamps consistent with the state. Translations are keyed by owner plus `en`, `vi`, or `es`. Resolve content language by requested locale, then English, then Vietnamese, then Spanish; missing all translations is an empty result rather than fabricated text.
- Version-1 answer contracts support a single bounded choice identifier or short-text answer. Version-1 grading contracts support exact choice or normalized text with one to 100 bounded accepted answers. Resume positions use a stable step key and optional nonnegative item index; the progress feature must additionally verify that the key belongs to its exact lesson version.
- No reference audio is seeded. If an audio URL is added later, V6 requires HTTPS URL, source, license, attribution, and a rights-review timestamp together; partial rights metadata is rejected. Nothing here grants a content/audio license.
- JSON contract columns use portable text storage. Application contract records validate supported versions, kinds, lengths, and shape before persistence; authored JSON is not evaluated by SQL.

## Impact, compatibility, and recovery

V6 is additive and starts with empty content tables. It does not update V1–V5, `ipa_sounds`, or the existing numeric IPA DTO/routes. Existing binaries ignore the new tables. No backfill, external provider, or content-management endpoint is introduced. Tables use UUID keys and named checks/foreign keys/unique constraints; translation tables index their owner through the composite primary key, and exercise lookup by lesson is indexed.

Run V1–V6 on a blank disposable database and V1–V5→V6 on a separate disposable database. Preserve and compare all IPA columns/rows around migration. Test repeat validate/migrate, constraints, translation fallback, answer/resume invalid cases, and failing V7 transactional rollback. For a deployed failure, leave applied additive tables and roll back the application binary; correct an applied schema only through a separately reviewed forward migration (V7 or later). Never edit an applied migration or use Flyway clean/repair as recovery. Production rollout, backup, and deployment are not approved here.

## Disposable PostgreSQL boundary

Use a unique, labeled PostgreSQL 17 container, with a loopback-only ephemeral host port and temporary in-container storage, containing only test databases created for this run. Record container/image identity, server version, database names, and outcomes without recording credentials. Confirm container name and label before removing only that container; no shared Compose service, named volume, production/staging database, or broad cleanup is in scope. H2 remains supplemental only.
