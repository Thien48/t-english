# ARCH-002: Next.js server foundation migration plan

Status: approved on 2026-11-15 by the user's reply “Tôi duyệt”. Approval covers V16 SQL and the newly owned disposable PostgreSQL test target only. Existing local/development and production databases remain outside this approval.

## Purpose and scope

ARCH-002 establishes the Next.js server foundation while Spring remains the active backend. Existing Flyway SQL `V1` through `V15`, `flyway_schema_history`, Spring Session tables and all existing application tables remain unchanged. The migration job uses Flyway CLI 12.4.0 and validates the existing history before applying any new version.

The proposed `V16__create_next_server_foundation.sql` is additive. It creates only tables needed by later ARCH features: opaque Next sessions/OIDC transactions (ARCH-003) and cross-instance request limits/leasing (ARCH-004). No route changes, data backfill, session migration, account deletion, provider calls, or frontend-visible behavior belongs to this migration.

## Proposed schema

| Table | Columns and constraints | Purpose |
| --- | --- | --- |
| `next_sessions` | `id UUID PK`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `token_digest CHAR(64) NOT NULL UNIQUE`; `authenticated_at`, `last_seen_at`, `idle_expires_at`, `absolute_expires_at`, `created_at` timestamptz NOT NULL; `CHECK (idle_expires_at <= absolute_expires_at)` | Opaque session reference only. Browser cookie token is SHA-256 hashed before persistence. |
| `next_oidc_transactions` | `id UUID PK`; `browser_digest CHAR(64) NOT NULL`; `state_digest CHAR(64) NOT NULL UNIQUE`; `nonce_digest CHAR(64) NOT NULL`; `pkce_verifier_ciphertext BYTEA NOT NULL`; `intent VARCHAR(32) NOT NULL CHECK (intent IN ('login','deletion_reauth'))`; `expected_user_id UUID NULL REFERENCES users(id) ON DELETE CASCADE`; `return_path VARCHAR(256) NOT NULL`; `expires_at`, `created_at` timestamptz NOT NULL; check requires `expected_user_id` only for deletion reauth | One-use OIDC transaction. Encryption key stays in server secret configuration; plaintext state/nonce/verifier never enter logs or tables. |
| `next_rate_windows` | `scope VARCHAR(48) NOT NULL`; `bucket_digest CHAR(64) NOT NULL`; `window_start timestamptz NOT NULL`; `request_count INTEGER NOT NULL CHECK (request_count >= 0)`; `expires_at timestamptz NOT NULL`; composite PK `(scope, bucket_digest, window_start)` | Atomic shared fixed-window request counters. Bucket digest is HMAC of trusted client/user identifier, never raw IP. |
| `next_provider_leases` | `scope VARCHAR(48) NOT NULL`; `lease_id UUID PK`; `expires_at`, `created_at` timestamptz NOT NULL | Cross-instance provider concurrency leases. ARCH-004 uses fixed scope `dictionary-provider`; no user information. |

Indexes: `next_sessions(user_id, absolute_expires_at)`, `next_sessions(idle_expires_at)`, `next_oidc_transactions(expires_at)`, `next_oidc_transactions(browser_digest, expires_at)`, `next_rate_windows(expires_at)`, and `next_provider_leases(scope, expires_at)`. PostgreSQL type checks must be exact and the schema catalog validator will verify tables, columns, nullability, types, primary/foreign/unique/check constraints and these indexes.

`token_digest`, browser/state/nonce digests and bucket digests use lowercase 64-character hex SHA-256/HMAC output. The application rejects anything else. `pkce_verifier_ciphertext` is AES-256-GCM payload including version, nonce and authentication tag; an absent/invalid runtime key fails Next mode startup. It is intentionally separate from session rows so deletion/revocation never needs to inspect OIDC secrets.

## Compatibility, rollout and recovery

The V16 schema is unused by Spring and does not alter its reads/writes. Spring Boot's Flyway continues to resolve V1–V16 after deployment; Hibernate validation ignores unmapped additive tables. Spring deployment remains rollback-compatible before or after V16. Next remains in `APP_BACKEND=spring` mode, so no Next table is read on production traffic.

Flyway adoption procedure:

1. Use `BE/src/main/resources/db/migration` as the common Flyway source for Spring and the Next test/deployment tooling; record filename/SHA-256 manifest. Keep V1–V15 byte-for-byte. Physical relocation to a shared directory is deferred to ARCH-007 retirement, as specified by ADR 0005, to avoid duplicate migration authorities during transition.
2. Against an existing disposable copy, use `flyway validate` only. Abort on absent/unknown history, version/name/checksum differences, or baseline/repair/replay request.
3. Apply V16 only after validation passes. Run the catalog validator before Next readiness.
4. On a brand-new disposable database, apply V1–V16 once, then run the same catalog validator.

Rollback is forward repair: retain V16. Set `APP_BACKEND=spring`, stop only Next worker/test containers, revoke any experimental Next sessions and remove their cookies. No existing schema/data is deleted. Dropping V16 is prohibited because it would make later Flyway history diverge. If V16 itself fails before release, restore the disposable test database from its created-before-test state and fix with V17; never edit V16 after it has been applied anywhere outside an isolated failed test run.

## Disposable PostgreSQL test boundary

ARCH-002 adds an explicit opt-in harness command that creates a fresh `postgres:17-alpine` container with an unpredictable name, loopback-only published port and a random database name. The command rejects `DATABASE_URL`, `DB_URL`, `TEST_DB_URL`, PostgreSQL connection environment variables, `PG*` values and external Docker targets inherited from the shell. It constructs its own fixture credentials internally and accepts only its own container ID/name before Flyway or tests run. Teardown removes only that created container/database, including on failure.

The test path never uses the developer `tenglish` database, Compose service, a pre-existing container, a remote host, production credentials or H2. It records only container/image identifiers and schema version/checksum outcomes, never URLs, passwords, cookies or row contents.

## Verification plan

- Unit: server-only import boundary, configuration rejection, parameterized transaction sequence/rollback, request correlation, sanitized structured logging, Problem Details and exact-origin CORS/default-deny helpers.
- PostgreSQL: fresh V1–V16 apply; adopted V1–V15 history plus V16; catalog pass; missing table/column negative case fails readiness; Spring Flyway/Hibernate starts against V16 on the disposable target; stale `AccountPersistenceIntegrationTests` count is changed from literal 14 to the V1–V15 manifest count and rerun on PostgreSQL.
- Security: tests prove secrets only come from server variables, no `NEXT_PUBLIC_*` database/session configuration, no raw IP/cookie/token/body/query in logs, and external/inherited DB configuration is rejected before Docker/Flyway invocation.

## Approval request

Approval authorizes generating V16, adding the guarded disposable PostgreSQL harness, running only its newly created container/database, and correcting the stale migration-count assertion. It does not authorize a local/development database migration, a production deployment, OIDC activation, user-data access or switching `APP_BACKEND`.
