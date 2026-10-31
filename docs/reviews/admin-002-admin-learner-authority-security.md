# ADMIN-002 admin-learner authority follow-up

Date: 2026-10-31

## Confirmed defect

- Severity: medium availability/authorization defect.
- Location: `BE/src/main/java/com/tenglish/config/SecurityConfig.java`.
- Preconditions: a verified bootstrap administrator is resolved as an `AdminLearnerPrincipal`.
- Impact: the session held `ROLE_ADMIN` and `VOCABULARY_OWNER`, but not the mandatory `ROLE_USER`; learner APIs such as IPA completion correctly denied it with HTTP 403 despite the backing account having USER in `user_roles`.

## Correction and review

- The login mapping now grants `ROLE_USER` in addition to the existing ADMIN and vocabulary compatibility authorities for that exact principal. It does not trust browser roles, change owner IDs, weaken CSRF, or broaden a standalone `AdminPrincipal`.
- The owner remains the verified local learner UUID held by `AdminLearnerPrincipal`; endpoint and service owner-scoping are unchanged.
- Regression coverage asserts the authority set directly. Focused completion and administration integration suites retain negative CSRF, anonymous, learner/admin and owner-isolation coverage.

No new identity-linking, session-token, cache, schema, migration, or external-provider behavior is introduced. A live Google flow remains outside local automated verification.
