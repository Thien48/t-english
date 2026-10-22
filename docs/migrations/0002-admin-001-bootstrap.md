# ADMIN-001: initial Google admin — plan revision 1

- Prepared: 2026-10-22; status **approved for local implementation and isolated verification on 2026-10-22**.
- User-selected objective: one initial admin using Google. The earlier general DATA-001 plan remains deferred.
- Base: `fd95f7a520d64cd0037442431e7e2998714ea3e4`, existing dirty tree preserved.
- Design: [ADR 0002](../decisions/0002-initial-google-admin.md). No migration SQL, account, or authentication implementation exists yet.

## Reviewable result

One configured Google account can enroll once, sign in, see a protected admin identity page, and sign out. Other Google accounts are denied admin access and are not registered. The existing public IPA experience stays available. No password login, public registration, user-management UI, or content-management functions are included.

Spring owns OIDC validation and server sessions. Add the minimal Next login/admin pages and same-origin routing needed to use this flow. Store Google OAuth client credentials only in backend/private configuration. Real account activation requires the owner to configure a Google web OAuth client and complete Google consent; controlled-provider tests do not create or impersonate a real Google account.

## Additive schema

Proposed `V3__create_admin_account.sql` creates one initially empty table, `admin_accounts`:

| Field | Contract |
| --- | --- |
| id | UUID primary key `pk_admin_accounts`, generated in Java |
| singleton_key | SMALLINT NOT NULL, fixed 1 via `ck_admin_accounts_singleton`; unique `uq_admin_accounts_singleton` permits at most one record |
| provider | VARCHAR(32) NOT NULL; named check restricts this feature to `google` |
| issuer | VARCHAR(255) NOT NULL, nonblank; trusted validated canonical issuer |
| provider_subject | VARCHAR(255) NOT NULL, nonblank; exact case-sensitive subject |
| contact_email | VARCHAR(320), nullable mutable metadata; not unique and not a returning-login key |
| display_name | VARCHAR(200), nullable display metadata |
| status | VARCHAR(16) NOT NULL; named check permits `active` or `disabled` |
| created_at, updated_at | TIMESTAMP WITH TIME ZONE NOT NULL; named check requires updated_at >= created_at |

Add named unique `(provider, issuer, provider_subject)` and nonblank identity constraints. Require deterministic identity-column collation. No password, provider token, user-managed role, language, timezone, or learning-profile fields are needed in this admin record. Hibernate validates the mapping; Flyway owns DDL.

Proposed `V4__create_admin_sessions.sql` installs the Boot-managed Spring Session JDBC schema from its resolved framework version: sessions, attributes, primary/unique/foreign keys and principal/expiry indexes. Record the exact source version and keep framework schema initialization disabled. Serialized authenticated attributes contain only the local admin identity/authorities and necessary application session/CSRF data, not retained provider tokens. Anonymous OIDC state is short-lived and removed after completion/failure.

V1/V2 and all IPA rows remain unchanged. Their reference hashes are recorded in the [deferred DATA-001 plan](0001-data-001-users-identities.md). No backfill or real admin row is seeded in SQL. General `users`/`user_identities` tables are not part of this narrowed schema.

## Enrollment and session policy included in approval

- Initial enrollment is disabled by default and requires the owner's server-only configured address or pinned Google subject. The first accepted OIDC callback creates the admin atomically. Full email-authority rules and concurrent-conflict handling are in ADR 0002; email alone never grants ongoing authority.
- A stored identity cannot be replaced by changing its email/configuration. Non-admin, disabled, wrong-subject, unverified-email, invalid-provider and invalid-token paths fail closed. No public enrollment reset or role editing exists.
- Admin sessions: 30-minute idle timeout, 8-hour absolute lifetime, no persistent remember-me cookie; JDBC persistence supports backend restarts within these limits. Use secure production cookies, session rotation, CSRF token refresh, server-side logout/revocation, and active-account checks.
- This approval covers local implementation and isolated tests only, including necessary Boot-managed dependencies. It does not authorize production/staging migrations, deployment, commits, pushes, remote CI dispatch, or live Google account actions on the owner's behalf.

## Data impact, rollout, and recovery

Both migrations are additive: one empty admin table and framework session tables/indexes, with no modification of existing IPA schema/data. DDL takes catalog/new-table locks; use bounded lock/statement timeouts during a future deployment and avoid concurrent schema changes. No existing data rewrite is planned.

A future authorized rollout must confirm target, PostgreSQL 17, valid V1/V2 history/checksums, no conflicting V3/V4 or tables, compatible collation, and tested backups. Use a migration role, then validate schema/IPA preservation, then deploy the application with a separate restricted runtime role. Configure exact trusted external origin/callback and enable the explicit enrollment window only for the selected account. Disable enrollment after binding. No live target is accessed by this task.

On transactional migration failure, stop and verify rollback/history before retrying; do not blindly run clean/repair. After successful schema installation, application rollback leaves the additive tables. Never edit an applied migration or drop a real admin identity/session dataset as routine rollback; use a new reviewed forward migration. Production restore needs a separate approved incident procedure. Test containers may be recreated under the cleanup boundary below.

## Disposable test boundary

Use a newly created PostgreSQL 17 Alpine container named `tenglish-admin-001-<run-id>`, labeled `com.tenglish.verification=ADMIN-001`, with database `tenglish_admin001_test`, a synthetic test user/password, a loopback-only ephemeral host port, and temporary container storage. No existing Compose database, host directory, or named volume is reused. Resolve and record the owned container ID/image digest/host port/database identity before connecting. The installed Docker Desktop engine may be started in the background after approval if needed.

Reject inherited database/Spring/JVM/Maven overrides and set the test connection from the owned fixture. Preserve existing PostgreSQL CI regression coverage. The fixed in-memory H2 harness may run separately; H2 is supplementary, never a replacement for PostgreSQL. Ordinary tests use a local OIDC provider double with synthetic keys/subjects and no live Google credentials.

On completion/failure, remove only the container created by this run after matching its ID/name/label. Never prune or delete unrelated resources. Starting Docker, creating that fixture, running V1–V4 in it and fixed H2, and disposing of that fixture are part of the requested approval.

## Required verification

1. Review approved plan/ADR, unchanged V1/V2, actual framework session schema, dependency/configuration changes, API boundaries and secret handling.
2. PostgreSQL: fresh and V2-upgrade migrations, full IPA preservation, UUID/length/nullability/named constraints, singleton and external-key uniqueness, concurrent enrollment rollback, disabled identity, repeated migration validation, and transactional DDL failure recovery in isolated namespaces.
3. Real security chain with a local OIDC provider: allowed account versus other accounts; state/nonce/signature/issuer/audience/expiry/PKCE and replay failures; same subject/changed email, same email/different subject, initial-authority checks, safe redirects and no credential logging. Mock principals alone are insufficient.
4. Session integration: ID rotation, cookie attributes, idle/absolute expiry with controlled time, restart persistence, CSRF rejection/refresh, logout and old-cookie replay, disabled-account rejection, minimal serialized attributes.
5. Browser/HTTP: admin login and denied/error states, direct private API rejection, server-protected admin page, logout, EN/VI/ES, keyboard and three viewports, no private cache leakage. Run FE lint/unit/typecheck/build/browser checks and existing backend public HTTP tests; report real-Google activation separately from controlled tests.

Complete ADMIN-001 only after required evidence passes. Do not mark general DATA/AUTH features complete based on this narrower slice. A missing Docker engine or OAuth credentials must be reported accurately; real Google credentials are not a prerequisite for the automated suite.

## Approval record

Approved by the user on 2026-10-22 for local implementation and the disposable executions described above. This does not authorize production/staging execution, deployment, commit, push, or live Google account actions. The intended admin email belongs in private runtime configuration, not committed documentation or fixtures.
