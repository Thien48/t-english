# ARCH-001 backend parity and rollout plan

Revision 1, approved by the user on 2026-11-15 (“Tôi duyệt”) with [ADR 0005](../decisions/0005-nextjs-backend-consolidation.md); no migration execution approval or implementation evidence is implied. Inventory is based on `BE/src/main/java`, `BE/src/test/java`, application configuration and Next rewrites. All rows are **planned**; ARCH-007 must replace that state with evidence for every row before cutover. Paths/classes below are exact source identifiers, not claims that target handlers exist.

## HTTP parity inventory

Preserve DTO fields, validation, pagination, ordering, statuses, media types, no-store/cache behavior and error bodies. Security rules apply to HEAD/OPTIONS and unsupported verbs too. Route templates never serve as authorization. Owner = active user resolved from verified session; roles remain as in SecurityConfig.

| Methods and path | Spring source | Target | Required behavior |
| --- | --- | --- | --- |
| GET `/api/v1/ipa/sounds` | IpaSoundController | ARCH-004 | Public list/category filter |
| GET `/api/v1/ipa/sounds/{id}` | IpaSoundController | ARCH-004 | Public detail/not-found |
| GET `/api/v1/dictionary` | DictionaryController | ARCH-004 | Public lookup; optional owner; rate bounds |
| GET `/api/v1/dictionary/senses` | DictionaryController | ARCH-004 | USER or VOCABULARY_OWNER; remains private |
| GET `/api/v1/auth/csrf` | AdminProfileController | ARCH-003 | Public bootstrap, no-store, existing token/header names |
| GET `/api/v1/me` | AdminProfileController | ARCH-006 | Authenticated profile including legacy principal compatibility |
| PATCH `/api/v1/me` | AdminProfileController | ARCH-006 | Validated own preferences/profile, CSRF |
| POST `/api/v1/me/deletion/reauth` | AccountDeletionController | ARCH-006/003 | USER, CSRF, bound fresh OIDC reauth |
| DELETE `/api/v1/me` | AccountDeletionController | ARCH-006 | Confirmed reauth, 30-day lifecycle, all sessions revoked |
| GET `/api/v1/admin/accounts` | AdminAccountController | ARCH-006 | Database ADMIN, bounded page/search |
| PUT `/api/v1/admin/accounts/{userId}/roles/ADMIN` | AdminAccountController | ARCH-006 | ADMIN, CSRF, additive role grant |
| DELETE `/api/v1/admin/accounts/{userId}/roles/ADMIN` | AdminAccountController | ARCH-006 | ADMIN, CSRF, last-admin and self-action invariants |
| GET `/api/v1/me/progress` | LearningProgressController | ARCH-005 | Owner list |
| GET `/api/v1/me/progress/{lessonId}` | LearningProgressController | ARCH-005 | Owner detail |
| PUT `/api/v1/me/progress/{lessonId}` | LearningProgressController | ARCH-005 | Validated resume/completion, conflict/idempotency |
| POST `/api/v1/me/exercise-attempts` | ExerciseAttemptController | ARCH-005 | Server grading, idempotency, transactional progress/streak |
| GET `/api/v1/me/exercise-attempts` | ExerciseAttemptController | ARCH-005 | Owner history |
| GET `/api/v1/me/exercise-attempts/{attemptId}` | ExerciseAttemptController | ARCH-005 | Owner-safe 404 |
| GET `/api/v1/me/streak` | LearningStreakController | ARCH-005 | Effective timezone/date semantics |
| GET `/api/v1/me/ipa-completions` | IpaCompletionController | ARCH-005 | Owner explicit completion keys |
| PUT `/api/v1/me/ipa-completions/{soundKey}` | IpaCompletionController | ARCH-005 | Idempotent mark/unmark |
| GET `/api/v1/me/saved-vocabulary` | SavedVocabularyController | ARCH-005 | Owner vocabulary |
| PUT `/api/v1/me/saved-vocabulary/{vocabularyId}` | SavedVocabularyController | ARCH-005 | Idempotent save |
| DELETE `/api/v1/me/saved-vocabulary/{vocabularyId}` | SavedVocabularyController | ARCH-005 | Idempotent owner delete |
| GET `/api/v1/me/word-notes` | WordNotesController | ARCH-005 | USER/VOCABULARY_OWNER, bounded paging |
| POST `/api/v1/me/word-notes` | WordNotesController | ARCH-005 | Owner notebook, 64 KiB streamed body bound |
| POST `/api/v1/me/word-notes/{id}/part-of-speech` | WordNotesController | ARCH-005 | Owner-checked enrichment and provider limits |
| DELETE `/api/v1/me/word-notes/{id}` | WordNotesController | ARCH-005 | Owner delete |
| POST multipart `/api/v1/me/pronunciation-feedback` | PronunciationFeedbackController | ARCH-005 | Disabled by default; consent, media/rate/timeout limits preserved |
| DELETE `/api/v1/me/pronunciation-feedback` | PronunciationFeedbackController | ARCH-005 | Existing deletion/no-audio-persistence contract |
| GET `/oauth2/authorization/google` | SecurityConfig + DeletionAwareAuthorizationRequestResolver | ARCH-003 | PKCE/state/nonce, config guard, deletion intent |
| GET `/login/oauth2/code/google` | SecurityConfig OAuth callback/success/failure handlers | ARCH-003 | Verified token, account resolution, rotated session, safe redirect |
| POST `/logout` | SecurityConfig logout | ARCH-003 | CSRF, server invalidation, 204, clear cookies/cache |
| Other `/oauth2/*`, `/login/oauth2/*`, framework `/login` | Spring OAuth framework/default login handling | ARCH-003 | Explicit supported Google routes, safe errors for unknown registration/path; preserve application `/login` page; no wildcard auth bypass |
| GET `/actuator/health` | Actuator + SecurityConfig | ARCH-002/007 | Status only, deployment probe contract |
| `/actuator/info`, health subpaths, all other unmatched paths | SecurityConfig denyAll | ARCH-002/007 | No accidental operational exposure; explicitly test denials and methods |

## Filters, security components and shared infrastructure

All custom servlet filters discovered by `extends OncePerRequestFilter` are listed individually. Framework filters are mapped by configured responsibility rather than copied as Java internals.

| Component | Target | Preservation/replacement |
| --- | --- | --- |
| RequestCorrelationFilter | ARCH-002 | Outer HTTP wrapper; UUID X-Request-ID, context isolation, error/completion logs |
| OAuthConfigurationGuardFilter | ARCH-003 | Configured-provider gate and existing safe login error |
| SessionPolicyFilter | ARCH-003 | Absolute lifetime, active/deleting/disabled accounts and legacy admin checks |
| WordRequestLimitFilter | ARCH-005 | Content-length plus streamed 64 KiB bound, 413 no-store |
| SecurityConfig authorization/entrypoint/access-denied handlers | ARCH-003 | Default-deny dispatch, role policy, compatible 401/403 problems |
| SecurityConfig OAuth success/failure handlers | ARCH-003 | Minimal principal, bootstrap identity, no retained provider tokens, redirects |
| DeletionAwareAuthorizationRequestResolver | ARCH-003/006 | PKCE and reauth prompt/max_age/auth_time, same-user binding |
| SessionRevocationService | ARCH-003/006 | Indexed account-wide revocation, transactional account state check |
| Spring OAuth redirect/callback filters and authorized-client service | ARCH-003 | openid-client protocol verification and one-use server transaction store |
| Spring security-context/session fixation/anonymous filters | ARCH-003 | Opaque-session load, rotation, bounded expiry, anonymous state |
| Spring CsrfFilter/CookieCsrfTokenRepository/CsrfTokenRequestAttributeHandler | ARCH-003 | Server-bound synchronizer tokens with existing client contract |
| Spring LogoutFilter | ARCH-003 | POST-only CSRF logout and invalidation |
| Spring Session JDBC SessionRepositoryFilter/cookie serialization | ARCH-003 | Separate PostgreSQL session rows and cookie; no Java deserialization |
| Spring CORS, security headers and exception translation filters | ARCH-002/003 | Same-origin policy, preserve security headers, safe failures even before handler |
| WebConfig | ARCH-002/003 | Exact-origin dev policy, all supported methods; no production CORS need |
| UserIdentityResolver, UserIdentityPersistenceService, VerifiedExternalIdentity | ARCH-003 | Trusted identity tuple, transaction race retry, no email merging |
| LocalUserPrincipal, LearningOwnerPrincipal, ApplicationRole | ARCH-003 | Minimal typed principal, server-derived owner and DB roles |
| AdminEnrollmentService, AdminPrincipal, AdminLearnerPrincipal | ARCH-003 | Configured bootstrap and legacy admin eligibility |
| AdminAccountManagementService, AdminAccountRepository, AdminAccount | ARCH-006 | Additive USER/ADMIN roles and authorization_lock serialization |
| AccountProfileService, AccountDeletionService | ARCH-006 | Profile validation, own deletion, revocation, bounded purge |
| ApiExceptionHandler, RequestErrorConfiguration, RequestLog | ARCH-002 | Problem Details, one sanitized 5xx log, no raw path/query/body |
| Domain exception handlers (account, progress, streak, attempt, IPA, vocabulary, pronunciation) and WordProblem | ARCH-004/005/006 | Preserve domain statuses/messages without exposing internal exceptions |
| ApplicationClockConfig | ARCH-002 | Injected clock for auth, limits, jobs and date-boundary tests |
| JPA/JDBC repositories, transactions, optimistic locks, content contracts | ARCH-002/005/006 | Parameterized repositories, same-client transactions, published content/resume/grading schemas |
| Flyway auto-migration and Hibernate validate | ARCH-002 | Offline Flyway job, schema catalog validation/readiness, no web DDL |
| Next BACKEND_URL rewrites and auth/admin server readers | ARCH-003/007 | Whole-backend selector, trusted proxy in Spring mode, in-process services in Next mode |

## External providers and jobs

| Source/provider/job | Target | Contract |
| --- | --- | --- |
| Google OIDC discovery/JWKS/token/userinfo | ARCH-003 | Trusted configured issuer, bounded calls, stubbed protocol tests; never live credentials in ordinary CI |
| HttpDictionaryProvider → api.dictionaryapi.dev | ARCH-004 | Fixed host, no redirects, 3s connection / 4s total deadline, 128 KiB streamed response cap, safe failure |
| HttpDictionaryProvider → api.mymemory.translated.net | ARCH-004 | Same bounds, encoded term/locale, translation budget, source/license attribution |
| AzurePronunciationProvider → configured Azure Speech region | ARCH-005 | Retain disabled configuration guard and 8s default bound; mocked only, no activation |
| Spring Session JDBC cleanup (`0 * * * * *`) | ARCH-003 | Node worker every minute, bounded expired session/OIDC cleanup |
| AccountDeletionPurgeScheduler / purgeExpiredAccounts | ARCH-006 | Every 60s, enabled flag, 30 days, batch100, SKIP LOCKED, no account details logged |
| DictionaryService cache/client windows/daily translation budget | ARCH-004 | Preserve 15-minute cache, bounded cache capacity, 20/min client, 60/min global, 4 concurrent, UTC budget reset; worker expires shared limit data |
| PronunciationFeedbackService rate-window cleanup | ARCH-005 | Preserve per-user window and bounded memory/expiry semantics when enabled |
| New Node jobs supervisor/readiness and single-backend activation | ARCH-007 | Jobs run from same image with a dedicated command; no request-driven purge; only selected backend owns deletion |

## Every BE test class and its destination

Source root: `BE/src/test/java/com/tenglish/`. These are parity specifications to port, not evidence that tests passed this session. Shared/fake-provider helper classes within a file follow its owner. ARCH-007 runs the complete translated suite and both-mode browser coverage.

| Java test class (relative to source root) | Target |
| --- | --- |
| TEnglishApiApplicationTests | ARCH-004 (public IPA/HTTP baseline), ARCH-007 (whole app) |
| AdminOidcProtocolTests | ARCH-003 |
| config/SecurityConfigTests | ARCH-003 |
| admin/service/AdminEnrollmentServiceTests | ARCH-003 |
| admin/AdminAccountManagementIntegrationTests | ARCH-006 |
| account/UserIdentityResolverIntegrationTests | ARCH-003 |
| account/AccountPersistenceIntegrationTests | ARCH-002 (migration assertion/schema), ARCH-003 (identity persistence/races) |
| account/PostgresMigrationVerificationTests | ARCH-002 |
| account/AccountDeletionPostgresIntegrationTests | ARCH-006 |
| common/RequestLoggingTests | ARCH-002 |
| content/ContentMigrationIntegrationTests | ARCH-002 |
| content/ContentContractTests | ARCH-005 |
| dictionary/DictionaryServiceTests | ARCH-004 |
| dictionary/PublicDictionarySecurityTests | ARCH-004 |
| dictionary/DictionarySensesSecurityTests | ARCH-004 |
| dictionary/HttpDictionaryProviderTests | ARCH-004 |
| ipa/IpaCompletionIntegrationTests | ARCH-005 |
| progress/ProgressMigrationIntegrationTests | ARCH-002 |
| progress/LearningProgressApiIntegrationTests | ARCH-005 |
| progress/LearningProgressConcurrencyIntegrationTests | ARCH-005 |
| progress/ExerciseAttemptApiIntegrationTests | ARCH-005 |
| progress/ExerciseAttemptConcurrencyIntegrationTests | ARCH-005 |
| progress/LearningStreakApiIntegrationTests | ARCH-005 |
| progress/LearningStreakConcurrencyIntegrationTests | ARCH-005 |
| vocabulary/SavedVocabularyApiIntegrationTests | ARCH-005 |
| vocabulary/notes/WordNotesIntegrationTests | ARCH-005 |
| vocabulary/notes/WordNotesMigrationPostgresTests | ARCH-002 |
| vocabulary/notes/WordPartOfSpeechMigrationTests | ARCH-002 |
| vocabulary/notes/WordRequestLimitFilterTests | ARCH-005 |
| pronunciation/PronunciationFeedbackApiIntegrationTests | ARCH-005 |

## Implementation sequence and gates

1. ARCH-001: approve ADR revision 1, this inventory/recovery plan and backlog changes. No product edits.
2. ARCH-002: foundation, Flyway/schema contract, redacted logging, injectable clock, PostgreSQL test harness. Prepare exact additive migration plan for sessions/OIDC/rate tables and obtain its required approval before SQL or migration execution. Fix the stale Java test assertion as scoped here; existing V1–V15 unchanged. Fresh-test and existing-history adoption paths both required.
3. ARCH-003: OIDC/session/CSRF and whole-backend dispatch. `APP_BACKEND=spring|next` is one server-only deployment switch, default spring. All API/auth/private SSR and job ownership derive from it. Build/runtime behavior must be tested explicitly: if Next routing is compiled, redeploy a prepared artifact with the chosen value. Never route an unimplemented Next-mode endpoint to Spring with an incompatible session; return a safe unavailable response in isolated development until its slice exists. Production stays spring.
4. ARCH-004: public content/dictionary/provider bounds. ARCH-005: personal learning transactions. ARCH-006: profile/admin/deletion, with its minimal profile reader available to ARCH-003's session/guard tests. Separate scopes, each with PostgreSQL, owner-negative and protocol/provider fixtures as applicable.
5. ARCH-007: all inventory rows have current passing evidence, full Node/browser checks, schema validation with both binaries, negative/security review, deletion manual gate resolved before exposing deletion, and backup/rollback rehearsal. User approval of actual cutover and eventual BE removal remains separate from this design.

## Cutover and recovery runbook

Preparations on a disposable environment must use generated synthetic users and a controlled OIDC provider. The test harness creates and owns an isolated PostgreSQL17 container/database with an unpredictable run name and loopback port, rejects inherited DB URLs/credentials and non-owned targets, requires an explicit opt-in and cleans up only that run. No local development/production DB access in ARCH-001.

Before real cutover, record the rollback release SHA/image digests, schema version/checksums and validated configuration names (never values of secrets). Keep a deployable Spring artifact that knows every approved additive migration. Rehearse creating personal data on Next, switching back and reading it from Spring; exercise role changes/deletion so revoked sessions cannot return. Maintain an external same-origin ingress so the public origin and Google callback URL stay constant.

1. Enter a brief maintenance/drain period. Stop new writes/auth flows and wait for in-flight requests; pause deletion jobs. Take an encrypted PostgreSQL backup including history and verify restore to a separate disposable database. Record backup identifier, restore result and retention policy. Do not put backup contents in Git.
2. Invalidate old Spring sessions and pending OIDC requests using the planned scoped revocation procedure; retain tables/schema. Invalidate any staging Next sessions too. Clear legacy cookies on the next response and issue the new cookie only after re-login. Reauthenticate on either direction of switching; never deserialize/translate Java session bytes.
3. Set `APP_BACKEND=next` and deploy/restart the prepared release. This selector drives routes, SSR and which worker runs; no mixed backend sessions or simultaneous deletion workers. Confirm schema/readiness, then release maintenance after smoke checks.
4. Verify guest lessons, Google login in the separately approved operational environment, profile, IPA mark/unmark, notebook save/delete, exercise/history/streak, ADMIN denial/grant invariants, logout and account revocation. Check sanitized logs, missing CSRF, non-owner requests, dictionary limits and health. Abort on any auth/isolation error, schema mismatch, incorrect write or repeated 5xx.
5. Roll back by draining writes, setting the same selector to `spring` and redeploying the retained compatible release. Revoke Next and residual Spring sessions so users re-login. Resume only Spring jobs. Validate Next-created domain data through Spring and re-run auth/write/logout smoke checks. Do not restore an old backup over newer writes as routine rollback.
6. Keep the switch and artifact for at least seven days of stable observation and a successful rollback rehearsal. A later explicit retirement approval allows removing BE, rewrites and fallback; record the last BE-containing commit and artifact before removal. Recovery after retirement requires redeploying that artifact, not a claimed switch that no longer exists.

Backup restore is disaster recovery, only if compatible rollback cannot repair the incident. First freeze writes and preserve a backup of the failed state, then approve the recovery point and any data loss. Restore into an isolated database, replay deletion requests/tombstones since the backup before reopening access, revoke all sessions, and validate integrity. Backup retention must honor the account-deletion policy. Never restore purged/deleting accounts into active service accidentally.

## Verification needed before approval

ARCH-001-V2 checks harness metadata, links, regression tests and whitespace. Inventory completeness is checked against controller annotations, custom filters, schedulers, outbound clients and all 30 Java test filenames. These documentation checks do not prove implementation parity, migrations, OIDC or performance. ARCH-001-V1 is the user's explicit review of this concrete package.
