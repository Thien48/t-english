# ADMIN-002 vocabulary compatibility security review

Date: 2026-10-28

Scope: allow the verified bootstrap administrator to use learner-owned word notes and dictionary lookup before the full ADMIN-002 role migration and account-management page are implemented.

## Result

No unresolved security defect was found in this compatibility slice.

- The administrator is still recognized only by the existing server-side Google enrollment record. Role assignment does not trust client data or OIDC role claims.
- The learner owner is resolved through the existing exact `(provider, issuer, subject)` identity key. Email is profile metadata and is not used to find, merge, or share a learner account.
- A new admin login retains `ROLE_ADMIN` and receives only the internal `VOCABULARY_OWNER` authority needed by word notes and dictionary lookup; it does not receive broad `ROLE_USER` access. Every request rechecks that both the legacy admin record and the learner account are active.
- Word-note and dictionary controllers receive only the server-created learner owner ID. Word-note reads and mutations remain owner-scoped, and mutations still require CSRF.
- OAuth provider tokens are removed after login and are not stored in the application principal or browser storage.

## Verification

- `AdminOidcProtocolTests`: 8 passed, covering controlled verified OIDC login, CSRF rejection, admin save/list, denial of an unrelated learner API, a distinct second account, and cross-owner delete isolation.
- `WordNotesIntegrationTests`: 8 run, 7 passed and 1 PostgreSQL-only check skipped in the disposable H2 profile.
- `mvnw.cmd -B -ntp verify`: 107 run, 97 passed and 10 environment-specific tests skipped; build succeeded.
- Reading vocabulary UI: 8 focused unit tests and 18 Chromium journeys passed across desktop, tablet, mobile, VI, EN, and ES.

## Remaining boundaries

- Existing administrator sessions keep the legacy principal and must log out and sign in again to receive learner access. This avoids silently widening an already-issued session.
- Live Google login was not exercised. Tests used a controlled OIDC provider and disposable in-memory databases; the rebuilt local backend subsequently reached healthy status against the existing PostgreSQL container with no new migration.
- This slice does not implement ADMIN-002 account listing, role mutation, final-admin protection, session revocation, or the proposed V14 migration. ADMIN-002 therefore remains pending.
