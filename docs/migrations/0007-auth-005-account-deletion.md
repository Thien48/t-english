# AUTH-005 Account Deletion — implementation plan

Status: approved for local implementation; the user approved the four policy decisions below on 2026-10-25. This does not authorize production migration, deployment, or deletion of real user data.

## Scope

Implement the already documented `DELETE /api/v1/me` account-deletion capability: a signed-in learner requests deletion, the server verifies CSRF and recent authentication, disables the account, invalidates every application session, and removes only that account's private data according to the selected retention policy. Shared lessons, exercises, and vocabulary remain intact. A future Google sign-in after a completed purge may create a fresh account; it must never restore old personal data.

The proposed lifecycle in `docs/database-design.md` allows a purge within 30 days and backup expiry within 30 days. This plan uses a 30-day pending-deletion period as a draft default. During that period the account is unavailable and cannot sign in. Cancellation/reactivation is out of scope unless separately requested.

## Existing implementation findings

- The proposed API contract already lists `DELETE /api/v1/me` with recent authentication and CSRF.
- `users.status` already permits `deleting`; progress, attempts, streaks, saved vocabulary, and identities have owner foreign keys. Shared content references are restrictive.
- `SessionRevocationService` can revoke every Spring session for a local user ID.
- The current session policy stores a creation timestamp but has no recent-auth timestamp or reauthentication flow. A fresh-authentication mechanism must be designed; treating the 30-day session age as recent authentication is not acceptable.
- Identity resolution can create a new account when a provider identity is absent. A concurrent deletion/login must not create a usable session for the deleting account.

## Proposed behavior

1. A localized account settings screen presents the deletion consequences and requires a deliberate confirmation.
2. `DELETE /api/v1/me` derives the owner from `LocalUserPrincipal`, requires a valid session CSRF token and a recent-authentication proof, and is idempotent for an already-deleting account.
3. In one transaction, mark the account `deleting` with a server timestamp and ensure all new reads/writes and OIDC session restoration reject it. Revoke all sessions and clear the current session cookie in the response.
4. A bounded scheduled purge hard-deletes the user row after 30 days; existing foreign keys remove private child data while preserving shared content. The job is repeatable, bounded, observable with redacted identifiers, and safe under multiple application instances.
5. A stale session or in-flight login cannot regain access. After the retention period and purge, a new login may create an empty account with a new local UUID.

## Data and migration impact

Proposed additive Flyway V11 adds `deletion_requested_at TIMESTAMPTZ NULL` to `users` plus an index for bounded purge batches. Existing `status='deleting'` rows receive a timestamp at migration time so they cannot remain stuck indefinitely; active and disabled rows remain unchanged. The scheduled purge uses row locks with `SKIP LOCKED` and deletes only rows whose deadline has passed. All domain child deletion relies on existing owner foreign keys; migration tests must prove cascades cover every personal table and leave shared content unchanged.

No provider-identity tombstone is retained after the 30-day purge. During the pending period the existing identity row stays attached to the `deleting` account, so login is denied. Once purged, later sign-in creates an empty account.

## Security and concurrency checks

- User A deletion cannot affect User B, shared content, or an administrator's separate enrollment record.
- Anonymous, invalid-CSRF, stale-auth, and forged-owner requests fail without changing data.
- All sessions for the deleting user fail after the request; sessions for another user remain valid.
- Concurrent login, profile mutation, progress writes, saved-vocabulary mutations, and repeated DELETE calls cannot restore or partially expose a deleting account.
- The reauthentication challenge must use Spring's verified OIDC flow and provider-supported `max_age`/`auth_time` semantics; do not trust a browser timestamp or a client-supplied user ID.
- Logs and responses contain no provider subject, email, or private learning data.

## Verification and rollout

- Security review covers OIDC freshness, CSRF, owner isolation, session invalidation, deletion job concurrency, restoration behavior, and logs.
- Disposable PostgreSQL 17 checks cover fresh V1–V11 and V1–V10 upgrade, account-only cascade, transactional rollback, purge batching, repeated execution, and concurrency. Guarded H2 verification is supplemental.
- Frontend browser checks cover confirmation, locale, keyboard access, pending-deletion and unavailable states, and session logout.
- Local rollout only. Production migration/deployment, live user-data deletion, and backup operations remain excluded. Recovery before purge may be an explicit cancellation path only if approved; after purge, restore follows the approved backup policy and replays deletion records before serving traffic.

## Approved decisions

1. Keep the account unavailable while deletion is pending and purge it after 30 days; backup expiry follows the same 30-day expectation.
2. Deletion cannot be cancelled or reactivated during the pending period.
3. Require a new verified Google OIDC authentication with `max_age=300` and an `auth_time` no older than five minutes.
4. After final purge, a later Google sign-in creates a new empty account with a new local UUID.

The approval covers implementation and disposable local/CI verification only. Production rollout remains out of scope.

## Remaining manual verification (AUTH-005-V3)

Use a disposable local learner account with configured Google OIDC. In VI/EN/ES, inspect the retention/no-cancellation copy and keyboard focus at desktop/mobile sizes. Start reauthentication, complete Google login with the same identity, and verify that returning to the profile only shows the final confirmation. The deletion request must require the acknowledgement checkbox. Confirm deletion, verify sign-out, and verify that both an older session and a new Google login cannot access the pending account. Report the observed locale, browser, and result before marking V3 passed. Controlled-provider protocol tests and fixture-backed browser tests do not replace this manual observation.

Automated verification on 2026-10-25: seven PostgreSQL migration/purge/concurrency tests passed; three targeted fresh-authentication protocol tests passed; guarded backend verification ran 78 tests with zero failures/errors and seven PostgreSQL-only skips. Frontend: 52 unit tests and nine focused profile browser tests passed. The concurrent identity/profile/deletion test exposed a stale managed-user overwrite; refreshing the managed user under its row lock fixes it and the PostgreSQL regression passes. Backup expiry and deletion replay after a restore remain deployment-operation requirements.
