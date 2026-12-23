# ARCH-002 server foundation review

Final status: **completed** after the user-authorized UI/test follow-up. Full frontend verification passed:237 units,lint,typecheck,build and704 browser cases, with130 configured duplicate-matrix skips and zero failures. Historical failures below are retained as edit-loop evidence.

2026-11-15, STRICT; scope is the server foundation and approved V16 disposable-database plan. Spring routing remains active. This review follows the repository security-review workflow. Authentication and owner authorization implementation belongs to ARCH-003 onward.

## Trust boundaries reviewed

- `FE/src/server/*.ts` uses `server-only`; configuration accepts server environment values, PostgreSQL URLs and bounded pool size. Production disables development CORS. No session/provider token, database password or credential is placed in browser configuration or source. The Vitest server-only alias exists only in test configuration.
- `db.ts` uses parameterized pg queries and one checked-out connection per transaction. Failed transactions roll back before release; failed rollback destroys that connection and preserves the original error. Connection, statement and query timeouts are bounded.
- `schema.ts` compares PostgreSQL types, nullability, defaults, named constraints and indexes against the checked-in catalog; `initializeServer()` exposes this readiness gate for ARCH-003 dispatch. Missing columns are tested within a transaction and restored. Current Spring mode never opens the Next pool.
- `http.ts` returns generic no-store Problem Details for unhandled errors. Registered route templates, safe UUID correlation IDs and allowlisted event fields are logged; request URLs, headers, cookies, body values and exception messages are excluded. `request-context.ts` maps exception types to a fixed allowlist rather than logging attacker-controlled Error.name.
- `harness/server-test-guard.mjs` rejects inherited database, PostgreSQL, Spring, Flyway and remote Docker environment. `server-tests.mjs` also checks the active Docker context uses a local Unix socket, creates an unpredictable owned container, publishes PostgreSQL on loopback only and verifies its owner label before teardown. Test credentials are generated internally. Flyway receives SQL through docker cp because macOS Docker bind access to Documents was unavailable; there is no developer-database fallback.
- V1–V15 are byte-identical to HEAD and SHA-256 hashes for V1–V16 are checked before execution. Existing-history adoption compares Flyway version/checksum rows before/after V16. Fresh and adopted databases use the same catalog contract. V16 adds only new tables and does not change existing owner/user/session data.

## Findings and disposition

| Severity/type | Location | Finding and correction |
| --- | --- | --- |
| Medium, corrected | `FE/src/server/request-context.ts`, failed() | Arbitrary Error.name could contain input. Replaced with fixed exception-type allowlist. Log test checks one error event, correlation and absence of private values. |
| High, corrected | `harness/server-tests.mjs`, runServerTests() | Rejecting DOCKER_HOST alone misses an active remote Docker context. Added an explicit local Unix endpoint check before creating containers. |
| Medium, corrected | `FE/src/server/db.ts`, runTransaction() | Rollback failure could hide the original error or return a broken connection. Preserve original error and release the connection with destruction. |
| Remaining scope boundary | Browser suite / ARCH-002-V3 | Full frontend verification must pass before feature completion. Existing-page failures must be reported and investigated; source review is not a substitute for that result. |

No confirmed unresolved high/critical defect was found in the reviewed foundation. This does not certify future Next authentication, API authorization, deployment ingress or server-only modules not yet wired to dispatch. No live OIDC, pronunciation provider, production data or existing local database was used. Production dependency audit reported zero vulnerabilities; this is a point-in-time package check, not an application security certification.

## Verification and remaining gate

- Final approved SQL uses standard `TIMESTAMP WITH TIME ZONE` spelling; its PostgreSQL catalog is identical to the `TIMESTAMPTZ` alias. V1–V15 remain byte-identical to HEAD; V16 hash is recorded in the manifest.
- PASS: owned PostgreSQL17 existing-history adoption and fresh V1–V16 apply, three Node integration cases on each database (6 executions), negative missing-column readiness, rollback/no partial writes, and Spring AccountPersistenceIntegrationTests 9/9 with Flyway/Hibernate against V16. Final test containers were removed; no development database was used.
- PASS: 20 harness/guard regression tests. Runtime npm audit: zero reported vulnerabilities. A production-client chunk scan found none of the server configuration/catalog markers across 26 JS chunks; the `server-only` guard remains the import boundary.
- Full `node harness/verify.mjs --frontend`, under Node24.15.0: lint, initial236 units, typecheck and build passed; browser run finished **670 passed, 33 failed, 128 explicitly skipped**, 831 cases total. No UI source, browser spec, route or Spring rewrite changed in ARCH-002. No clean-HEAD baseline browser rerun was performed, so do not claim every failure's cause has been independently established.
- An additional full unit run while browser tests were active hit two 5-second timeouts (IPA quiz generation/guide). Final isolated verification is recorded in feature evidence; these intermediate timeouts are not hidden by the original passing run.

| Browser failure group | Cases | Observation |
| --- | --- | --- |
| auth.spec.ts | 3 | Test expects an E2E account-name heading absent in the current home composition. |
| course-selection.spec.ts | 11 | Forced h1 click while a select portal is open removes the expected combobox; investigate portal hit-testing/test target. |
| gap-fill.spec.ts | 9 | Storage allowlist excludes the existing `tenglish-text-size` preference. |
| japanese-game.spec.ts | 3 | Same forced outside-click/combobox expectation issue. |
| mobile-scroll.spec.ts | 3 | Test expects the header to scroll out; current UI-009 header is sticky. |
| reading.spec.ts | 1 | Desktop axe reports scrollable-region-focusable; requires an accessibility fix/review of the reading region. |
| saved-vocabulary.spec.ts | 3 | Test expects the old notebook heading. |

The original ARCH-002-V3 run was **FAIL**. On 2026-11-15 the user explicitly approved repairing these UI/test findings (“có tôi đồng ý”). The implementation remains in_progress until the new full verification result is recorded; original failure evidence is retained.

## Authorized UI/test remediation

- `reading-practice.tsx`: the question scroll body is now a named region with tabIndex0 and a visible focus indicator. It remains keyboard-reachable after submitted fieldsets become disabled. Existing radio behavior, grading, content and persistence are unchanged.
- `auth.spec.ts` checks the actual profile-menu identity after restart/account change, retaining no-store, stale-account absence and expiry-redirect assertions. `saved-vocabulary.spec.ts` checks the current Vocabulary heading plus localized empty copy and region lang, retaining absence of the legacy saved-vocabulary request.
- `gap-fill.spec.ts` permits only the existing locale/theme/text-size preference keys; all other storage keys and private API requests remain prohibited. `mobile-scroll.spec.ts` verifies the existing sticky header and viewport bounds rather than obsolete scroll-away behavior.
- Course/Japanese select tests use an actual outside pointer location after visible popup layout, retaining Escape, unchanged value/route and actual option selection checks. They wait one animation frame for the popup's document pointer listeners; forced clicks through an open portal are removed. No AppSelect product behavior was changed.
- Focused final run:52 passed,2 duplicate-project skips. An earlier edit-loop run was interrupted after discovering stale test definitions loaded before the final edits; its results are not completion evidence.

## Visual and keyboard QA

The project UI skill constrained this fix to the existing layout/tokens and required keyboard/real-screen verification. No visual redesign was needed, so no new art direction was selected. Reading review was exercised at375 and1440px, light/dark, M/L; eight original captures were inspected and retained in `docs/reviews/evidence/arch-002-ui-2026-11-15-focused/`. Each was copied from the real focused-run screenshot before the full run could overwrite its output. The full-page captures include sticky controls at the current scroll offset; they do not independently prove sticky positioning.

- PASS: Tab/Shift+Tab restore focus to the named region; End scrolls the inner region when it overflows; disabled answers remain readable. Axe checks cover the entire reading lesson. No new horizontal overflow or focus-ring clipping observed in the eight inspected states. Existing dictionary/answer interactions remain in the browser regression suite.
- Actual computed focus-ring colors: light rgb(24,116,86) over rgb(255,255,255),2px, contrast5.72:1; dark rgb(145,214,172) over rgb(24,37,31),2px, contrast9.38:1. Measured in the built guest reading page, not inferred from token names.
- Existing typography/tokens were not changed; no claim of a new whole-site text-contrast audit. Physical-device, screen-reader and Safari/WebKit review remains unperformed.

Reviewed image names (all under the focused directory): `reading-review-{375,1440}-{light,dark}-{M,L}.png`. The `select-debug.png` is diagnostic only and is not part of the eight-image visual pass.

Capture metadata, pixel hashes and reviewed-file list: [focused visual manifest](evidence/arch-002-ui-2026-11-15-focused/manifest.json).

## Final gate result

PASS: `npm exec --yes --package=node@24.15.0 -- node harness/verify.mjs --frontend` on the final code: lint,237/237 units,strict typecheck,production build,704 browser passes and130 configured skips (834 total cases,11.2-minute browser run). This supersedes the original33-failure run; no failing assertion or accessibility rule was disabled. The extra Reading matrix accounts for one additional passing desktop case and two duplicate-project skips.

PostgreSQL/Spring evidence from the approved foundation stage remains valid: the UI follow-up did not change migrations, database guard or server foundation code. V1–V15, runtime routing and API/auth/data-persistence behavior remain unchanged. No local database migration, commit, push or deployment was performed. ARCH-003 remains the next separate implementation slice.
