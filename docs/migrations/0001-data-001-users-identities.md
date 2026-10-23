# DATA-001 migration plan — revision 2

- Prepared: 2026-10-22; revised and approved 2026-10-23 against revision `775aa0df7a79fd4eae9226c9338f85c312582834` and the current dirty working tree.
- Status: **approved for local implementation and disposable verification**. Revision 2 changes the migration number from V3 to V5 because committed V3/V4 now own the separately scoped singleton admin account and Spring Session tables. Those migrations and their data are preserved; no production/staging migration, deployment, commit, or push is authorized.
- Owner/scope: DATA-001, local account and external identity persistence in the existing Spring Boot modular monolith. FOUNDATION-001 is completed and its reviewed-scope fingerprint still matches.
- Approval requested: implement the schema/model/tests described here; run existing and new migrations only on newly created disposable local PostgreSQL 17 and in-memory H2; start the local Docker engine if needed; remove only the test container created by this run. Production/staging migration, deployment, commits, and pushes remain outside this request.

## Existing state and compatibility

`ipa_sounds` and six seed rows, the singleton `admin_accounts` table, and Spring Session tables are the existing application schema. V1–V4 are preserved byte-for-byte. Reference SHA-256 values for the IPA migrations:

| Migration | SHA-256 |
| --- | --- |
| V1__create_ipa_sounds.sql | `53ebfc920a90732b858c17d579601095146fb9a0094ef3875fda432f822ae064` |
| V2__seed_ipa_sounds.sql | `9e2319b44c5abd04596fbb1645c5b3e17eaa4037977fdfff4c83552484c861b9` |

Approved next migration: `V5__create_users_and_user_identities.sql`. It adds two initially empty tables. No backfill, IPA/admin/session rewrite, extension, trigger, account import, provider credential storage, or account linking is required. Existing application versions ignore these tables, so an application rollback can leave them in place. There is no API or frontend change. Spring remains the authentication owner under [ADR 0001](../decisions/0001-authentication-ownership.md).

Use portable UUID, VARCHAR, and TIMESTAMP WITH TIME ZONE types so existing H2 checks remain usable; PostgreSQL is the required source of constraint/transaction evidence. UUID values are generated in Java, with no database extension requirement. Flyway owns DDL; Hibernate remains `ddl-auto: validate`. Add minimal JPA model mappings and persistence tests so startup validation covers these new tables. Login resolution, role assignment, and concurrent callback retry logic belong to AUTH-002, not this migration.

## Tables and decisions included in approval

### users

| Column | Proposed type and rules |
| --- | --- |
| id | UUID, named primary key `pk_users`; not derived from email/provider subject |
| contact_email | VARCHAR(320), nullable, no unique constraint/index; duplicate and missing contact emails are supported |
| display_name | VARCHAR(200), nullable; untrusted display metadata |
| avatar_url | VARCHAR(2048), nullable; stored metadata, never fetched by this feature |
| preferred_language | VARCHAR(2), not null, default `vi` matching the existing initial UI language; named check `ck_users_preferred_language` permits only `en`, `vi`, `es` |
| timezone | VARCHAR(100), nullable until explicitly selected; null means unset, not an inferred learning timezone. Named nonblank check when present. Java validation requires membership in the runtime IANA zone set; no timezone is inferred from locale, server location, or provider data |
| status | VARCHAR(16), not null, default `active`; named check `ck_users_status` permits `active`, `deleting`, `disabled` |
| created_at | TIMESTAMP WITH TIME ZONE, not null, default current transaction timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE, not null, default current transaction timestamp; model writes maintain this value and reject a value earlier than created_at with `ck_users_timestamps` |

Nullable profile metadata avoids inventing values when a provider omits them. Preference defaults do not overwrite a returning user's explicit choices. This feature establishes persistence bounds; later profile endpoints must validate metadata content, supported HTTPS avatar policy, and authorization at their own boundary. No role column or password/token fields are introduced.

### user_identities

| Column | Proposed type and rules |
| --- | --- |
| id | UUID, named primary key `pk_user_identities` |
| user_id | UUID, not null; `fk_user_identities_user` references users.id with ON DELETE CASCADE, matching the existing logical deletion design |
| provider | VARCHAR(32), not null, nonblank; configured canonical registration key, initially `google` |
| issuer | VARCHAR(255), not null, nonblank; canonical trusted issuer after framework validation, never an arbitrary discovery/fetch target |
| provider_subject | VARCHAR(255), not null, nonblank; exact, case-sensitive external subject |
| created_at | TIMESTAMP WITH TIME ZONE, not null, default current transaction timestamp |

Named unique constraints:

- `uq_user_identities_external`: `(provider, issuer, provider_subject)`, the sole external identity lookup key.
- `uq_user_identities_user_provider`: `(user_id, provider)`, enforcing the approved initial policy of at most one identity per provider per local user.

Add named nonblank checks for provider/issuer/subject. Never lowercase, trim into a different identity, normalize Unicode, or merge subjects/emails as a substitute for trusted validation. Use ordinary case-sensitive VARCHAR with deterministic PostgreSQL collation, not CITEXT or a nondeterministic collation; preflight/tests verify the actual columns have deterministic collation and reject an incompatible database configuration. Test case-distinct subjects and distinct issuers/providers explicitly.

The external-key unique index supports login lookup. The user/provider unique index has user_id as its leading column and supports owned identity lookup/deletion, so a second standalone user_id index would be redundant. No email index is needed by this feature. Foreign keys do not by themselves guarantee that every user has an identity: user-plus-identity creation must be one transaction. DATA-001 proves rollback of the complete pair on insert failure; AUTH-002 will implement the real resolver and race-recovery path.

## Data impact, locks, and rollout

1. Generate only V5, the minimal account mappings/validation, and scoped tests. Keep V1–V4 unchanged and retain existing IPA/admin/session checks and CI PostgreSQL service.
2. Before any actual deployment, an operator must confirm target/environment, PostgreSQL 17, V1/V2 Flyway success/checksums, absence of conflicting tables, deterministic identity-column collation, and a tested backup/restore point. This session does not authorize a deployed database connection or rollout.
3. The additive migration creates empty tables and their constraints/indexes in one Flyway transaction. There is no scan/rewrite of IPA, admin, session, or existing user data. New-table DDL still takes catalog/schema locks; deployment should use a bounded lock/statement timeout and fail/retry deliberately if another schema change is running.
4. Production rollout order is dedicated migration credentials first, validation of V5 and unchanged existing data second, application deployment third. Grant runtime DML only as needed; runtime must not have schema-creation privileges. Keep Hibernate validation and never enable auto-update/create. Do not introduce automatic Spring Session schema creation.
5. Before enabling login in a later feature, complete AUTH-002 and required security checks. Merely creating these tables does not enable account registration or make private APIs safe.

## Disposable verification boundary

Local PostgreSQL plan: create a fresh Linux container from the PostgreSQL 17 Alpine image with a unique name `tenglish-data-001-<run-id>` and label `com.tenglish.verification=DATA-001`; database `tenglish_data001_test`, user `tenglish_test`, a disposable fixture password, and port published only on `127.0.0.1` at an OS-assigned host port. Use temporary in-container storage, no bind mount or existing named volume. Record the created container ID, resolved image ID/digest, host port, server version, and confirmed database name in evidence without printing credentials. Refuse an existing name/container/database and do not reuse the project's Compose database.

The Docker client exists, but its Linux engine was unavailable during plan preparation. Once approved, start Docker Desktop in the background if needed, then verify connectivity before provisioning. If it cannot start, record PostgreSQL verification as unavailable and leave DATA-001 incomplete; H2 cannot replace it.

Before Maven connects, explicitly set the test profile and all TEST_DB_* values from this newly created container. Clear/reject inherited Spring/JVM/Maven/database overrides that could redirect the run, and bind the test HTTP server to loopback. A small scoped runner may encapsulate this setup for reproducibility; it must not accept arbitrary external database URLs or weaken the existing H2 guard.

Run the existing Maven verify command in `BE/` against that fixture. Separately use `node harness/verify.mjs --backend --allow-test-migrations` for its fixed disposable H2 profile. Ordinary tests need no Google credentials. CI continues using its existing freshly provisioned PostgreSQL 17 service (`tenglish_test` database) and synthetic credentials; no remote workflow is dispatched by this task.

Cleanup removes only the container ID created by this run after verifying its expected name/label; it removes that container's temporary test data. Do not remove any pre-existing container/volume or run broad cleanup/prune commands. No filesystem/database reset outside the disposable target is permitted.

## Verification matrix and completion evidence

| Requirement | Concrete verification |
| --- | --- |
| V1 / AC1, AC4 | Record explicit plan approval and scope; review JPA mappings/configuration, migration ownership, compatibility/recovery, and exact V1/V2 hashes |
| V2 / AC2, AC4 | Fresh V1→V5 migration and a separate V1–V4→V5 upgrade in isolated test namespaces; capture/compare every seeded IPA column before/after; check existing admin/session objects, empty user/identity tables, UUID/timestamp/length/nullability contract, Flyway history and repeated validation/migrate behavior |
| V2 / AC2, AC3 | Positive inserts plus invalid/null owner FK, duplicate external identity across two users, second identity for the same provider/user, blank identity values, unsupported locale/status, invalid timestamps, nullable/reused email, case-distinct subjects, different provider/issuer identities, and deletion cascade; assert the expected named constraint/SQLState |
| V2 / AC3 | Insert user then deliberately violate identity uniqueness inside one transaction; roll back and prove neither losing user nor identity survives while the existing owner's rows remain. Concurrent contenders demonstrate database uniqueness, with full transaction rollback for the loser; application resolver/retry remains AUTH-002 |
| V2 / AC4 | Simulate a failing DDL migration only in an isolated PostgreSQL test namespace; prove transactional rollback leaves the pre-migration state and no successful failed-version history. Do not corrupt V5 or use Flyway clean/repair against ordinary databases |
| Regression | Existing eight public HTTP tests, H2 checks, backend packaging, harness validator/tests, and diff review; no FE behavior changes |

Use synthetic UUIDs, subjects, profile metadata, and fixed timestamps only. Every negative case has a valid positive control and checks persisted state after failure. H2-only results are identified as such. Keep per-run timings, revision/dirty-scope fingerprint, migration hashes, database identity, command, outcomes, and skips in backlog/progress evidence. DATA-001 remains incomplete until both required verification records pass.

## Recovery

- If transactional V5 fails on PostgreSQL, let Flyway roll the transaction back. Inspect the database/history and cause before retrying; do not blindly repair metadata or continue an aborted transaction. Verify this behavior in the disposable test namespace.
- If application validation fails after a successful V5, roll back the application binary and leave the additive tables. Do not edit/revert an applied migration or delete account rows.
- If a successfully applied schema needs correction, prepare a new approved forward migration (V6 or the next unused version). If real account data exists, preserve it and explicitly plan any backfill/repair. Dropping the tables is not the default rollback.
- Restore a production backup only under a separately approved incident/restore procedure accounting for intervening writes and identity ownership. The disposable container may instead be removed and recreated within this plan's cleanup scope.

## Approval record

Approved in chat on 2026-10-23 in two explicit steps: first the DATA-001 revision-1 model and disposable verification boundary, then revision 2's additive V5 adaptation after the committed V3/V4 conflict was disclosed. Approval covers local implementation and the named disposable PostgreSQL/H2 verification only. It does not authorize production/staging migration, deployment, commit, or push.

## References

- [Repository database design](../database-design.md) and [verification boundaries](../verification.md).
- [PostgreSQL unique indexes](https://www.postgresql.org/docs/17/indexes-unique.html): unique constraints provide indexes; avoid redundant duplicates.
- [PostgreSQL collations](https://www.postgresql.org/docs/17/collation.html): deterministic comparison preserves byte-distinct identities.
- [Flyway migration transactions](https://documentation.red-gate.com/fd/migration-transaction-handling-273973399.html): PostgreSQL transactional DDL permits rollback of a failing transactional migration.
