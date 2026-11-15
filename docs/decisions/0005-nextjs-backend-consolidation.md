# ADR 0005: Consolidate backend responsibilities in Next.js

- Date: 2026-11-15; revision 1; feature: ARCH-001; mode: STRICT.
- Status: accepted revision 1. On 2026-11-15 the user replied “Tôi duyệt” to the submitted ADR, parity inventory, rollout/recovery plan and adjusted follow-ups (ARCH-001-V1).
- Current authority: this record supersedes [ADR 0001](0001-authentication-ownership.md) for the target architecture. Spring remains the running backend and authentication authority until the staged ARCH-007 cutover.
- Scope: architecture and backlog only. No dependencies installed, SQL generated/executed, credentials read, or product code changed.
- Companion: [complete parity inventory and rollout/recovery plan](../migrations/0012-arch-001-backend-to-nextjs.md).

## Accepted decision

Move all application backend responsibilities into server-only TypeScript modules in `FE/src/server/`, exposed through Next.js App Router Route Handlers on the Node.js runtime. Keep PostgreSQL and the existing domain schema. Retain Flyway as an offline deployment tool; the web process will not need Java. Choose a long-running Node container with a private database and a separate scheduled worker command from the same application image. Production hosting procurement remains OPS-002.

| Concern | Keep Spring | Consolidate into Next.js (proposed) |
| --- | --- | --- |
| Authentication | Existing tested Spring Security OIDC/JDBC sessions | Port protocol integration, session lifecycle, CSRF and all authorization tests; no second identity authority |
| Data | Existing JPA/JDBC transactions and schema validation | Explicit PostgreSQL SQL repositories and transaction helpers; preserve constraints and validate schema before readiness |
| Migrations | Boot invokes Flyway | Pinned standalone Flyway migration job retains the same history; no automatic migration in web startup |
| Hosting | Node + JVM web processes and PostgreSQL | Node web + Node jobs and PostgreSQL; Flyway remains a deployment dependency |
| Tests | Existing Java integration and protocol coverage | Port 30 test classes plus browser journeys, real PostgreSQL and fake OIDC/provider fixtures |
| Effort | Lowest immediate cost, two implementation languages | Substantial rewrite across six follow-ups; auth, transaction parity and rollback dominate effort |
| Recovery | Current baseline | Whole-backend switch, compatible schema, independent session stores and forced re-login |

Consolidation simplifies application development and runtime ownership; it is not evidence of faster responses or lower operating costs. Do not promise a measured gain before implementation. Planning estimate: ARCH-002 3–5, ARCH-003 6–10, ARCH-004 2–4, ARCH-005 5–8, ARCH-006 4–7, ARCH-007 3–5 developer-days (23–39 total), including tests/review, excluding approval/hosting delays. These are estimates, not measured delivery results.

## Concrete technology choices

Versions below are proposed pins, not installed dependencies. npm registry metadata was checked on 2026-11-15; recheck exact dependency advisories and compatibility during the owning feature before installation. Do not silently float versions.

| Responsibility | Choice/version | Application decision |
| --- | --- | --- |
| Runtime/routes | Existing Next.js 16.4.2; Node.js 24 LTS major | `export const runtime = 'nodejs'`; thin handlers, domain services, SQL repositories in `FE/src/server/`; enforce server-only imports and explicit no-store for private/auth responses |
| Google OIDC | `openid-client` 6.9.0 | Library-verified authorization-code flow and ID token, configured issuer/client, PKCE S256, state, nonce, replay protection; no handwritten JWT verifier |
| Sessions | Application opaque-session design v1; Node 24 `node:crypto`; PostgreSQL 17 via `pg` | 32 random bytes in HttpOnly cookie, SHA-256 token digest in separate session table; no JWT application session or provider token storage |
| PostgreSQL | `pg` 8.23.1, parameterized SQL | A bounded pool and one checked-out client per transaction; rollback before retry; preserve row locks, idempotency and constraints |
| Validation | `zod` 4.6.7 | Explicit request schemas, unknown/forged owner fields rejected, errors mapped to existing Problem Details; byte limits applied before JSON/multipart parsing |
| Migrations | Flyway CLI 12.4.0 | Matches locally resolved Boot 4.1.1 Flyway core 12.4.0; retain `flyway_schema_history` and V1–V15 byte-for-byte; pin CLI image/digest during ARCH-002 |
| Logs/correlation | `pino` 10.4.0; Node 24 AsyncLocalStorage | Allowlisted JSON fields; safe UUID X-Request-ID or generated UUID; one error event and one completion event, route template only |
| Rate limits | PostgreSQL fixed-window/lease design v1 via `pg` 8.23.1 | Atomic counters and expiring concurrency leases shared across replicas; no extra Redis dependency; new additive tables require ARCH-002 migration-plan approval |

Sources: [OIDC library](https://github.com/panva/openid-client), registry metadata for [openid-client](https://registry.npmjs.org/openid-client/6.9.0), [pg](https://registry.npmjs.org/pg/8.23.1), [zod](https://registry.npmjs.org/zod/4.6.7), [pino](https://registry.npmjs.org/pino/10.4.0); [pg transaction rules](https://node-postgres.com/features/transactions); [Flyway validation](https://documentation.red-gate.com/flyway/reference/commands/validate). Library documentation supports the mechanisms; the table's architecture choices are project decisions.

Local Next.js documentation reviewed: `FE/node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`. Handlers own HTTP verbs and do not participate in layouts, so a page/layout guard cannot authorize API calls. Default uncached handlers do not replace explicit private-response cache policy. Route Handlers can precede fallback rewrites: ARCH-003 must use an explicit whole-backend dispatcher/proxy path, not assume today's rewrites override newly added handlers.

## Identity, session and authorization boundaries

Every private handler calls a shared session/authorization wrapper before its service. Private Server Components use the same in-process service in Next mode. Account/role state is loaded from PostgreSQL for each protected request. Identity remains `(provider, validated canonical issuer, subject)`; never merge by email. Preserve bootstrap-admin rules, USER/ADMIN additive roles and the last-active-admin lock.

OIDC transactions have a ten-minute server-side lifetime, a browser-binding cookie, one-use state/nonce/PKCE verifier and a distinct deletion-reauth intent. Atomically consume the transaction before exchanging the code. Validate trusted issuer, signature, audience, expiry, nonce and applicable authorized-party claims with the library. Restrict callbacks/redirects to the configured origin; ignore caller identity headers. Request only openid/profile/email; discard provider tokens after login. Protocol fixture tests must prove these guarantees, including replay and same-email/different-subject cases.

Sessions rotate at login and reauthentication, expire after seven days idle or thirty days absolute, and are revoked server-side on logout/deletion. Renewal never extends the absolute bound. Production cookie: host-only `__Host-tenglish-next-session`, Secure, HttpOnly, Path=/, SameSite=Lax; local HTTP uses a distinct `tenglish-next-session` name. Store local user UUID, authentication/last-access/expiry times and minimal reauthentication state, never Java serialized attributes. Use an additive `next_sessions` table with a user FK/index and digest uniqueness, plus a separate short-lived OIDC transaction table. Exact DDL is deferred to an approved migration plan.

CSRF uses a random synchronizer token bound to a server-side anonymous/authenticated session, constant-time comparison, and the existing `/api/v1/auth/csrf` JSON/header contract. Rotate it with authentication changes; require it on all unsafe cookie-authenticated requests including logout. Exact-origin checks add defense, not a CSRF substitute. Do not accept a merely matching attacker-supplied cookie/header pair. Missing/invalid session returns 401, insufficient authority or CSRF returns 403, foreign resource lookup preserves owner-safe 404 behavior.

## Database and compatibility

Keep Flyway rather than introducing a second migration ledger. For an existing database, run Flyway validation against V1–V15 and the current history; do not run `baseline`, `repair`, reset checksums, or replay SQL already recorded as successful. Reject missing/unrecognized history and schema drift. A fresh disposable test database applies the preserved files once, then approved new migrations. At retirement, move SQL byte-for-byte to a shared migration directory and verify hashes; preserve original names/versions.

Flyway checksum validation alone is insufficient for live schema validation. ARCH-002 adds a checked-in catalog contract for columns, PostgreSQL types/nullability, defaults, primary/foreign/unique/check constraints and required indexes; startup/readiness compares it to `pg_catalog` and fails closed on incompatible drift. Runtime roles have no DDL permission; migration credentials never enter browser or web runtime configuration.

Pre-cutover migrations must be additive and usable by Spring. Spring's rollback release must resolve the same migration files (including approved new versions) and pass Flyway/Hibernate validation on the expanded schema. Retain Spring session tables. Do not rename/drop legacy columns, rewrite user IDs, change shared enum semantics, or introduce domain writes Spring cannot read. Schema rollback is not part of the switch.

## Operations and pending work

Same-origin production APIs need no cross-origin allowlist; development exceptions must be explicit exact origins. Public dictionary lookup gets separate anonymous and authenticated 20/minute client buckets, preserving existing authenticated limits, global 60/minute provider work and four concurrent provider leases. Keep existing cache/translation daily budget and senses authorization. Trust client IP only from a configured ingress which strips incoming forwarded headers; direct Node access is private. Store short-lived HMAC IP bucket identifiers, not raw IPs, with expiry. Limiter-store failure returns a bounded 503 rather than bypassing limits. ARCH-004 verifies cache hits, resets, concurrent replicas, forged headers and upstream failures.

Jobs use a separate Node worker command from the same image, not timers spawned by handlers. Expired sessions/OIDC transactions/rate buckets are cleaned every minute; deletion runs every minute in batches of at most 100 after thirty days, preserving SKIP LOCKED/idempotence. Only the selected backend's deletion worker is active; tests use an injected clock. PostgreSQL locks/expiring leases protect repeated job invocation. Health exposes status only, never configuration or personal data.

| Existing item | Disposition if approved |
| --- | --- |
| SEC-001 | Keep pending; requirements carried by ARCH-002/003 CORS/HTTP controls and ARCH-004 public rate limits. Existing Spring behavior is the baseline, not proof of a new pass. Close only after its own requirements have evidence. |
| OPS-001 | Keep pending; port existing RequestCorrelationFilter/RequestLog in ARCH-002, include HTTP/job tests and the production logging path in ARCH-007. Preserve earlier failure evidence. |
| AUTH-005 | Keep blocked on its outstanding manual verification. ARCH-003/006 port existing reauth, revocation and 30-day purge behavior; the rewrite cannot clear that release gate automatically. |
| IPA-003 | Remains user-deferred. ARCH-005 preserves disabled-provider behavior and media/privacy limits; no Azure activation, paid calls or new pronunciation UI. |
| AccountPersistenceIntegrationTests:47 | Known stale assertion of 14 migrations versus 15 SQL files. ARCH-002 scopes a test-only correction against the actual version/checksum manifest and reruns on disposable PostgreSQL; do not weaken to an arbitrary lower bound or claim the old suite is green. |

ARCH-002..007 remain separate implementation authorizations. ARCH-007's previous instruction to immediately remove the switch conflicts with reversible cutover: keep it throughout a minimum seven-day observation window and a successful rollback rehearsal. Remove fallback/BE only after a separate explicit retirement approval, preserving a deployable Spring rollback artifact and compatible schema.

## Focused security review of this proposal

This is a design review; no runtime security tests or vulnerability scan were executed. All following findings are addressed by required follow-up gates, not claimed fixed in code.

| Severity/type | Location and precondition | Impact and required correction |
| --- | --- | --- |
| High, design gap | ARCH-007 original AC2; remove fallback at first cutover | Prevents one-switch rollback. Revised AC2 retains dispatch/config until observation and approval. |
| High, implementation obligation | Session/OIDC design above; accepting unbound/replayed callback or stale account | Account takeover/access after revocation. ARCH-003 real-provider-double negative tests, rotation and transactional revocation required. |
| High, implementation obligation | Database compatibility above; migration only known to Next | Spring fails startup on rollback. ARCH-002 and ARCH-007 must prove both binaries against the same expanded schema and preserve writes. |
| Medium, implementation obligation | Public client limits above; spoofable forwarded IP or process-local buckets | Limits bypassed across requests/replicas. Trusted ingress, atomic PostgreSQL counters and isolation tests required in ARCH-004. |
| Medium, implementation obligation | Scheduled jobs above; duplicate workers or restore of deleted accounts | Duplicate/late purge or restored access. One active worker family, idempotent locks and deletion-aware restore rehearsal required in ARCH-006/007. |

## Approval and completion

ARCH-001-V1 was approved on 2026-11-15 (“Tôi duyệt”), covering this revision, its companion inventory/rollout and adjusted follow-ups. Completion also requires passing ARCH-001-V2 harness checks. ADR 0001 is superseded for the target architecture; current runtime instructions remain applicable until their staged implementation changes. This approval does not execute a migration, deploy a cutover or remove BE/.
