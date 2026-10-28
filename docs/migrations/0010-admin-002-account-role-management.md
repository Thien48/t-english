# ADMIN-002 — account administration and additive roles

Status: proposed on 2026-10-27; product scope is authorized, but migration creation/execution and local activation await explicit approval of this impact, rollout, verification, and recovery plan.

## Product scope

Add a protected, responsive `/admin/accounts` page where an administrator can list and search Google-verified local accounts and grant or revoke the `ADMIN` role. Every account remains a learner with the mandatory `USER` role; administrators receive `ADMIN` in addition to `USER`. The existing bootstrap Google administrator is migrated into the shared learner account model, so it can use personal learning features such as the word notebook.

Accounts are still created only after a successful Google OIDC login using verified provider + canonical issuer + subject. The admin page does not create or merge accounts by email, expose provider subjects/tokens, disable accounts, delete users, or change the approved account-deletion lifecycle.

## Proposed V14 schema and backfill

Create `user_roles`:

- `user_id UUID NOT NULL` referencing `users(id) ON DELETE CASCADE`.
- `role VARCHAR(32) NOT NULL`, constrained to `USER` or `ADMIN`.
- `granted_at TIMESTAMP WITH TIME ZONE NOT NULL`.
- `granted_by_user_id UUID NULL` referencing `users(id) ON DELETE SET NULL`.
- Primary key `(user_id, role)` and an index on `(role, user_id)`.

Create one fixed authorization lock row used by the role service to serialize administrator grants/revocations and preserve at least one active administrator under concurrent requests.

Backfill in one transaction:

1. Grant `USER` to every existing `users` row.
2. Resolve the legacy `admin_accounts` row by its exact provider + issuer + case-sensitive subject.
3. If that exact identity already belongs to a user, grant that user `ADMIN` without merging by email.
4. Otherwise insert a `users` row using the legacy administrator UUID/profile, insert its exact verified identity, and grant `USER` + `ADMIN`.
5. Abort on ambiguous identity or UUID conflicts. Do not guess, merge, or overwrite ownership.

Keep `admin_accounts` unchanged for one compatibility/recovery release. New code stops using `AdminPrincipal`, but the previous backend can still authenticate the retained bootstrap administrator after an application rollback. New administrator grants are intentionally unavailable to the old binary.

## Backend and session behavior

- Extend `ApplicationRole` with `ADMIN`; `LocalUserPrincipal` remains the only application principal and carries database roles.
- Bootstrap enrollment creates a normal user/identity with `USER` + `ADMIN`; returning logins load roles from the database.
- `GET /api/v1/me` returns `roles: ["USER", "ADMIN"]` and keeps a compatibility `role` value (`ADMIN` when present, otherwise `USER`) during this slice.
- `GET /api/v1/admin/accounts?query=&role=&status=&page=&size=` requires `ROLE_ADMIN`, uses bounded pagination, returns safe profile/status/role fields only, and sends `Cache-Control: no-store`.
- `PUT /api/v1/admin/accounts/{userId}/roles/ADMIN` idempotently grants `ADMIN`; `DELETE` idempotently revokes it. Both require CSRF and reject unknown fields/roles.
- `USER` cannot be removed. Revoking the final active administrator returns `409`. Status/deletion changes are outside this feature.
- Every role mutation locks the authorization row and target user, records the authenticated grantor, and revokes all target sessions through `SessionRevocationService`. The target must sign in again so stale authorities cannot survive.
- Learner data remains owner-scoped to the `LocalUserPrincipal.userId`; dual-role administrators receive no access to other users' notes, progress, attempts, or profile mutations.

## Frontend

- `/admin` redirects to `/admin/accounts`.
- An admin-only layout validates the Spring profile server-side; anonymous sessions go to login and authenticated non-admin users are denied without rendering private account data.
- The page uses responsive account cards with name, email, status, role badges, pagination/search, and explicit grant/revoke controls. It includes loading, empty, error, 401, 403, 409, busy, and success states in VI/EN/ES.
- Initial data is server-rendered using only the incoming application cookie, the fixed backend URL, `cache: no-store`, and `redirect: manual`. Client mutations fetch a fresh CSRF token and never store identity/role data in browser persistence.
- The profile menu shows account management only when the verified profile contains `ADMIN`.

## Migration impact and rollout

V14 adds two small tables and backfills one role row per existing user plus at most one migrated bootstrap user/identity. It does not rewrite learning rows. Normal table creation, FK/index metadata locks, and bounded inserts are expected; measure row counts before activation. Schema must be deployed before the consuming backend.

Implementation order after approval:

1. Add V14, domain/service/API changes, and focused tests.
2. Run guarded H2 tests and a fresh disposable PostgreSQL 17 container/database with no inherited connection settings.
3. Verify fresh V1–V14 and V13–V14 upgrade, constraints, exact-identity migration, failure rollback, concurrency, session revocation, and owner isolation.
4. Run frontend unit, lint, typecheck, production build, and responsive browser tests across VI/EN/ES.
5. Perform a focused security review and record evidence before any existing-local activation.

No production/staging deployment, real Google login, Git commit, or push is included.

## Disposable verification plan

Use a newly created no-volume PostgreSQL 17 container named `t-english-admin002-pg-disposable`, fixture database `admin002_test`, bound only to loopback on an unused high port. Resolve and print only the container/database identity before running tests; reject inherited external DB/Spring/JVM settings. Remove the verified disposable container after tests. H2 remains supplemental and does not prove PostgreSQL locking or migration behavior.

Required negative coverage:

- anonymous `401`, ordinary learner `403`, administrator success, and safe no-store errors;
- missing/forged CSRF, invalid role/body/query, forged grantor/owner, unknown/deleting/disabled target;
- idempotent grant/revoke, stale version/conflict handling, self/last-admin protection;
- concurrent revocations cannot remove the final active administrator on PostgreSQL;
- role changes invalidate every target session; revoked sessions cannot retain admin access;
- a dual-role administrator can use learner APIs but cannot read or mutate another learner's personal data;
- migration on empty/current schemas, existing learners, legacy administrator, exact-identity collision, and deliberate transactional failure;
- untrusted Google claims or request headers cannot assign roles.

## Optional existing-local activation

If separately approved with this plan, first create a private custom-format `pg_dump`, validate its archive listing, record Flyway version plus aggregate counts for users, identities, legacy admin, sessions, and learning tables, and retain the prior backend image. Do not log credentials, emails, subjects, session IDs, or personal rows.

After successful disposable checks, stop only the verified local backend, deploy schema/backend/frontend in order, and confirm health, Flyway V14, unchanged learning counts, one or more active admins, the migrated bootstrap account with `USER` + `ADMIN`, and 401/403 behavior using synthetic or anonymous checks. Do not create, edit, or delete real learner data for smoke testing.

## Recovery

Flyway remains forward-only. If application validation fails, restore the prior backend/frontend binaries and keep V14 objects intact; the retained `admin_accounts` row lets the old backend continue recognizing the bootstrap administrator. New role grants remain inert under the old binary and are available again after roll-forward.

Never drop V14 tables, edit Flyway history, or automatically merge identities. A schema/data defect is corrected with a reviewed forward migration. Restore the private backup only after an explicit recovery decision; otherwise preserve it and the prior image as recovery artifacts.
