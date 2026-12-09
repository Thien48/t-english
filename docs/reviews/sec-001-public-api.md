# SEC-001 — Public API hardening

Date: 2026-11-14. STRICT. User approved T1–T4 and disposable H2 verification. No new migration, external database, live provider, dependency, frontend or authentication change.

## Scope and decisions

- `BE/src/main/java/com/tenglish/config/WebConfig.java`: retain exact configured credentialed origins; reject wildcard, non-HTTP and non-origin values at startup. Allow GET/HEAD/POST/PUT/PATCH/DELETE/OPTIONS, retaining the existing Content-Type/Accept/X-XSRF-TOKEN header allowlist. CORS is never authorization.
- `BE/src/test/java/com/tenglish/dictionary/PublicDictionarySecurityTests.java`: five real MVC/security-chain tests with the real DictionaryService, a controlled provider and clock; no live network or database in this test slice.
- Existing dictionary behavior already satisfies the rate-limit requirement: 20 requests/minute per direct remote address for guests and per verified owner UUID for signed-in users, including cache hits; 429 problem+json with no-store; 60-second reset. Keep the existing shared upstream/global/concurrency bounds. Do not add a duplicate filter or alter authenticated quotas.
- `/dictionary/senses` remains private. No route, role, session, CSRF, principal or owner-resolution rule changed.

## Verification

- Baseline: `node harness/verify.mjs --backend --allow-test-migrations` — FAIL, 129 tests: 115 passed, 13 skipped, 1 pre-existing failure. `AccountPersistenceIntegrationTests.migratesAdditivelyAndPreservesExistingSchemaData:47` expects 14 successful migrations, actual 15 (V15 already exists). Baseline ran before product edits; compiled baseline sources were unchanged. This unrelated persistence assertion is not changed here.
- Focused: Maven `-Dtest=PublicDictionarySecurityTests,DictionaryServiceTests,DictionarySensesSecurityTests test`, executed from BE using the repository's `backendEnvironment(process.env)` guard exported by `harness/verify.mjs` — PASS 21/21. Covers preflight allow/reject, all configured methods, disallowed headers, CORS without authentication/CSRF authorization, invalid origin configuration, anonymous exhaustion including cache hits, spoofed identity/forwarding headers, another client, exact 60-second reset, User A versus User B and guests, private senses.
- `node --test harness/verify.test.mjs` — PASS 17/17.
- Final `node harness/verify.mjs --backend --allow-test-migrations` — FAIL with the same pre-existing migration-count assertion (expected 14, actual 15). All five new security tests passed in the full run. No new SEC-001 failure. Production packaging is not claimed: Maven stops at the failing test gate. PostgreSQL-specific tests are skipped on this approved H2 boundary.

## Focused security review

No confirmed defect in the changed CORS policy or tested direct-client limiter behavior. The existing security chain still owns authentication, CSRF and role checks; both allowed-origin unauthenticated access and an authenticated write without CSRF are rejected. Client keys come from the security principal or servlet remote address; arbitrary X-User-ID/Forwarded/X-Forwarded-For headers in MVC requests do not change the quota key. Public and private responses retain no-store.

Operational limits: limiter/cache state is process-local and resets on restart; the client map retains at most 1024 keys with eviction. This is an application abuse bound, not distributed DDoS protection. Behind a reverse proxy, guests may share the proxy address unless deployment explicitly establishes a trusted client-address policy. These tests do not verify an external proxy, distributed enforcement, PostgreSQL, or OIDC protocol validation; existing authentication/data regression tests are reported separately. No infrastructure changes are authorized here.

Rollout: deploy normal backend build with the existing exact origin list; paths/trailing slashes/wildcards in CORS_ALLOWED_ORIGINS now fail startup and should be replaced with origins such as https://example.com. Recovery: revert only the WebConfig change; no schema/data recovery required. No deployment performed.

## Checklist

- [x] T1 baseline and existing behavior inspected.
- [x] T2 scoped CORS change; existing limiter preserved.
- [x] T3 focused negative/integration checks passed.
- [ ] T4 full required verification must pass before completion.

SEC-001 remains in_progress. Next action: separately authorize correction of the stale persistence-test assertion, then rerun the guarded backend gate. No feature is marked completed with failing evidence.
`node harness/verify.mjs` PASS (79 features/59 completed); `git -c core.safecrlf=false diff --check` PASS. Final full suite: 134 total, 120 passed, 13 skipped, 1 unchanged baseline failure.
