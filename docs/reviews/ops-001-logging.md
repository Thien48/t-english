# OPS-001 — Structured backend logging and request correlation

2026-11-14. User approved T1–T4 and existing migrations on the guarded disposable H2 fixture. SEC-001 was returned to pending with its code/evidence preserved so only OPS-001 is in progress. No new dependency, schema, service, deployment or frontend change.

## Changed files

- `BE/src/main/java/com/tenglish/common/RequestCorrelationFilter.java`: outer servlet filter, UUID-only X-Request-ID (single header, canonical lowercase), generated ID otherwise, response header before the security chain; MDC request_id scoped/restored in finally; request completion event.
- `BE/src/main/java/com/tenglish/common/RequestLog.java`: allowlisted event/status, matched route template instead of raw path/query, exception class only, request-scoped duplicate-error guard, generic no-store 500 problem+json.
- `BE/src/main/java/com/tenglish/common/RequestErrorConfiguration.java`: final MVC resolver after existing advice/framework resolvers. Preserve existing domain/framework error status and body behavior. Handle only otherwise unresolved exceptions, avoiding DispatcherServlet exception logging containing a raw exception message.
- `BE/src/main/java/com/tenglish/account/service/AccountDeletionService.java`: log-only change from a formatted count message to accounts_purged/purged_count fields; deletion behavior unchanged.
- `BE/src/main/resources/application.yml`: correlation ID and safe structured key/value fields visible in the normal console level pattern.
- `BE/src/main/resources/application-prod.yml`: Boot's existing ECS JSON encoder, explicit JSON member allowlist. Free-form messages, exception messages, stack traces, other MDC/extra fields are omitted from production JSON, including framework-originated events. Keep timestamp/severity/logger/service and safe operational fields. No external log subscription/service.
- `BE/src/test/java/com/tenglish/common/RequestLoggingTests.java`: eight security-chain/servlet tests, actual development PatternLayout and production JSON encoder assertions.
- `docs/reviews/jpn-001-card-ui.md`: repaired exactly one historical link to a concurrently deleted test, retaining its filename as historical text; no Japanese product/test changes.
- Harness feature evidence, progress and current handoff.

## Behavior and privacy boundaries

Request IDs are diagnostic correlation only, never identity or authorization. Incoming arbitrary labels, emails, control characters, oversized/repeated IDs are not echoed. No principal, owner ID, cookie, Authorization/CSRF header, body, query or raw path is read for logging. Request path field is the trusted matched MVC route template, or [unmapped] for early/filter failures. Security-chain 401/403 responses keep the correlation header. Only an exception's class is logged; generic error bodies omit its message/stack.

The production JSON allowlist intentionally omits arbitrary textual messages and throwable content. Operational consumers should use event/status/path/exception_type/request_id; the account purge count remains available as purged_count. Adding a new logged field requires privacy review and explicitly updating the allowlist. Existing domain error responses are preserved, not broadly rewritten. Application logs outside request scope (e.g. scheduled purge) naturally have no request ID.

Current MVC controllers are synchronous; no new async/streaming functionality is added. If the response has already committed, its status/body cannot be replaced; the error is still logged without exposing its message. Container-rejected requests before servlet dispatch, external proxy/access logs, externally configured logging appenders and arbitrary logging overrides are outside this application-level guarantee. No live deployment, transport-failure simulation, OIDC protocol change or PostgreSQL verification is claimed.

## Verification

- Baseline focused PublicDictionarySecurityTests + DictionarySensesSecurityTests: PASS 8/8, guarded backendEnvironment fixture.
- Initial OPS test run: five new failures due to nested probe controller not registered in the MVC slice; fixed fixture by importing it explicitly. No product route was added.
- After fixture correction: PASS 14/14. After adding production JSON allowlist/extra-field redaction test and structured purge event: PASS 15/15 (7 new tests + 8 existing security regressions).
- First full backend run: 141 tests, 127 passed, 13 skipped, only the pre-existing AccountPersistenceIntegrationTests:47 migration-count failure (expected14, actual15). Subsequent output review found the development console omitted key/value fields; appended %kvp and added an actual PatternLayout rendering test. Final focused16/16 PASS (8 new +8 regression). Final full guarded run repeated for those last changes.
- Tests exercise safe/unsafe/repeated incoming IDs, generated uniqueness, normal and 401/403 headers, framework/domain 400/404/405 preservation, MVC and outer-filter failures, exactly one error event, MDC cleanup/restoration and User A/B separation. Captured Logback events are encoded using Boot StructuredLogEncoder loaded with the actual production YAML; JSON parsing confirms correlation/event fields and absence of planted email/token/cookie/body/path/throwable values. A foreign-style event verifies production excludes extra sensitive MDC/key-value fields, raw messages and stack traces.
- `node --test harness/verify.test.mjs`: PASS 17/17.
- Full guarded backend and final repository verification recorded below after execution. The first full command was stopped by Harness's broken historical JPN test link before Maven; repaired only that link and restarted the same guarded command.

## Focused security review

Reviewed filter ordering and UUID input bounds, MDC ownership/lifetime, resolver ordering, generic problem output, logging field provenance, production encoder allowlist and current application logger inventory. No confirmed defect in these scoped controls. Existing Spring authentication/CSRF/session/role/owner checks remain unchanged; negative security-chain regressions pass. Mock users establish header/log separation only, not OIDC verification. No new secrets or sensitive-token storage, forwarding or logging. No architecture/schema change or dependency advisory-scan claim.

Rollout: use the existing prod profile to emit structured JSON to stdout; collect with existing container/system tooling. Recovery: revert only OPS logging/filter/resolver/config changes; no data rollback. No deployment performed.

## Final result

Final guarded backend: 142 tests, 128 passed, 13 skipped, 1 unchanged baseline failure at AccountPersistenceIntegrationTests:47 (14 migrations expected, 15 actual). All eight new OPS tests pass. Production packaging is not claimed because Maven stops at the failing gate; PostgreSQL-only tests remain skipped on H2. T1–T3 done; T4 incomplete; OPS-001 remains in_progress. Next action is separate authorization for the stale persistence-test correction, then rerun the guarded gate.

Reviewed source/test fingerprint (sorted relative path/NUL/raw bytes/NUL SHA-256): d41f879cb2875e77383a7124b03fd4b4897ecf2e18849ee8fbe46576e07e0f24.
`node harness/verify.mjs` PASS (79 features/59 completed); Harness tests17/17 PASS; `git -c core.safecrlf=false diff --check` PASS. No frontend checks run for this backend-only scope.
