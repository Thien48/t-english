# Verification and harness operation

## Commands that exist

Run from the repository root unless the table specifies another directory. FE tooling requires Node `^22.22.2 || ^24.15.0 || >=26.0.0` (the jsdom 30 engine range); CI uses Node 24 and Java 21. No runner installs dependencies automatically.

| Command | Directory | Effect / prerequisites |
| --- | --- | --- |
| `node harness/verify.mjs` | Root | Read-only harness/schema/metadata/reference/command validation; no application or database startup |
| `node --test harness/verify.test.mjs` | Root | Node built-in tests of state validation and database-execution guards; no migrations or network |
| `npm.cmd ci --no-audit --no-fund` | FE, Windows | Clean installation of the committed lockfile; downloads npm packages |
| `npx.cmd --no-install playwright install chromium` | FE, Windows | Downloads the pinned runner's Chromium browser; CI uses `--with-deps chromium` for Linux libraries |
| `node harness/verify.mjs --frontend` | Root | Harness checks, then FE lint, unit/component tests, typecheck, build, and browser tests; requires dependencies and Chromium already installed |
| `npm.cmd run lint` | FE, Windows | ESLint with matching Next core-web-vitals/TypeScript presets; warnings fail |
| `npm.cmd test` | FE, Windows | Vitest + Testing Library in jsdom; API, preferences, and IPA dashboard samples |
| `npm.cmd run test:e2e` | FE, Windows | Builds/starts a fresh loopback production server and runs Chromium desktop/tablet/mobile tests against synthetic API fixtures |
| `npm.cmd run typecheck` | FE, Windows | `next typegen && tsc --noEmit --incremental false`; generates Next declarations/types |
| `npm.cmd run build` | FE, Windows | Production Next build; not a frontend unit, lint, or browser test |
| `node harness/verify.mjs --backend --allow-test-migrations` | Root | Only after a separately approved test-migration plan; existing Maven verify with a fixed disposable H2 test environment |
| `.\mvnw.cmd -B -ntp verify` | BE, Windows | Existing raw Maven command; starts test server and runs Flyway; inspect environment before use |
| `sh ./mvnw -B -ntp verify` | BE, Linux/macOS | Existing CI command; same migration effects; CI explicitly supplies disposable PostgreSQL settings |
| `git diff --check` | Root | Whitespace/conflict-marker check on tracked changes; inspect untracked files separately |

On Linux/macOS use `npm` in place of `npm.cmd`. The root runner selects the platform-specific executable. The default runner returns nonzero on invalid state/metadata/references/inputs; selected application command failures also return nonzero. It prints explicit skipped checks. A green harness result is not full application verification.

During harness setup **do not run either backend command**, create migration SQL, start the Spring application, or start Compose. These paths run existing migrations. Passing `--allow-test-migrations` records deliberate selection, not user authorization; the approved test plan must already exist. The runner rejects inherited external `TEST_DB_URL` and Spring/JVM/Maven configuration overrides and replaces database credentials with a fixed H2 fixture. It does not accept arbitrary database URLs. Recheck test source and Maven configuration before future execution; a wrapper cannot sandbox arbitrary test code.

The existing PostgreSQL CI job provisions `tenglish_test` in a disposable service and supplies only fixture credentials. Preserve that test coverage. H2 passing is not evidence of PostgreSQL locking/constraint behavior. Any new local PostgreSQL plan must name a newly created disposable database/container, confirm its resolved target, and avoid production/inherited credentials. No CI execution was triggered during harness authoring.

## Frontend verification foundation

Implemented by FOUNDATION-001 on 2026-10-22: ESLint 9.39.5 with eslint-config-next 16.4.2, Vitest 5.0.5/Testing Library/jsdom, and Playwright 1.64.1 with axe. Exact versions are locked in `FE/package-lock.json`. The CI frontend job runs all five checks after `npm ci`; the existing disposable PostgreSQL backend job is preserved. Remote CI execution is separate from a local passing result.

See [frontend test conventions](../FE/tests/README.md) for fixture boundaries, async Server Components, authentication mocking, accessible selectors, and the manual walkthrough. Browser tests build into `.next` with `NEXT_PUBLIC_API_URL=http://127.0.0.1:3100`, refuse an existing server, and intercept data requests. Do not run them alongside a development server/build in the same checkout; rebuild normally before using the artifact outside tests. They start no backend/database and require no Google credentials. Failure traces/screenshots/reports are ignored by Git; CI retains them for seven days.

Known tooling limitations checked on 2026-10-22: the locked React and JSX accessibility plugins declare ESLint 9 support, but not ESLint 10. ESLint 9 is past its [published support window](https://eslint.org/version-support/); keep the compatible Next preset together and re-evaluate when its plugins support a maintained major. Full `npm audit` reports five high development-chain entries rooted in the unfixed [braces nested-glob stack-exhaustion advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm), through Next's ESLint plugin, fast-glob, and micromatch. No patched braces version was available; the suggested Next preset downgrade would mismatch this application. No forced override/downgrade was applied. `npm audit --omit=dev` reports zero vulnerabilities for this lockfile. This does not certify the application as vulnerability-free; dependency scanning is not yet a CI gate.

Manual coverage for FOUNDATION-001 is a representative agent-guided Chromium walkthrough with visual inspection, keyboard focus, mobile/tablet/desktop layouts, EN/VI/ES, and light/dark preferences. Automated axe coverage is WCAG A semantics, not full accessibility conformance. Physical-device/touch ergonomics, real screen-reader announcements, 200% browser zoom, complete AA contrast review, and Firefox/WebKit are **skipped in this foundation session** because those environments/reviews were not exercised. Keep these checks explicit in feature evidence when relevant; do not convert them into passing results from axe or viewport emulation.

## Remaining backend tooling

Backend has eight HTTP integration tests but no dedicated service-unit or Spring Security test suite. Add tests with the feature that introduces the behavior. Add Boot-managed security test support with authentication work. Do not invent an `npm test`, security test result, or PostgreSQL result that does not exist.

## Required coverage by change

| Change | Verification |
| --- | --- |
| Frontend behavior | ESLint, strict TypeScript, component/unit tests, production build; browser tests for affected journeys; manual keyboard/visual checks where automation cannot establish behavior |
| Auth UI/routes | Anonymous/expired navigation, verified server session, callback error display, locale/theme states, safe return paths, direct API rejection, private cache/account switching |
| Responsive/accessibility | Mobile ~390px, tablet ~768px, desktop ~1440px; keyboard/focus, screen-reader names/status, zoom, reduced motion, light/dark and EN/VI/ES |
| Backend logic | Service unit tests, validated DTO/error contracts, Spring Security authorization tests, real HTTP integration tests, Maven verify |
| Database/concurrency | Approved migrations on disposable PostgreSQL 17; FKs/uniques, rollback, concurrent identity/progress/attempt operations, idempotency, owner-scoped reads/writes/deletes |
| Security-sensitive changes | Focused security review plus negative tests below; API compatibility and redacted logs/serialized session contents |

## Authentication and isolation matrix

| Scenario | Expected evidence |
| --- | --- |
| Missing/invalid session | Private API 401 with Problem Details; browser route redirects before private data renders |
| Valid authorized session | Only the authenticated user's data; intended public IPA reads remain available |
| Expired session | Idle/absolute limits enforced with a controlled clock; old cookies fail; no silent private cache fallback |
| Login/session fixation | Pre-login session identifier changes; old identifier cannot authenticate |
| Logout | Missing/invalid CSRF rejected; valid POST invalidates server session/cookie; replayed cookie cannot access private data |
| Invalid OAuth state | Missing, mismatched, expired, other-browser, and replayed state cannot complete login |
| Invalid OIDC token | Reject bad signature/algorithm/issuer/audience/expiry/nonce and relevant claim failures through the real security pipeline |
| PKCE/code replay | Challenge/verifier bound to request; incorrect verifier/reused code fails; callback consumed once |
| Duplicate identities | Simultaneous first logins produce one identity and one user; losing transaction leaves no orphan |
| Linking edges | Changed email preserves account; same email/different subject does not merge; foreign-owned identity cannot be claimed; last identity cannot be removed |
| User isolation | With distinct A/B sessions and records, A cannot list/read/update/delete B's profile, progress, attempts, streak/activity, saved vocabulary, or future audio; try guessed IDs, nested URLs, forged bodies and direct requests |
| Privilege escalation | Client/provider role/owner/score inputs cannot grant privilege or bypass service checks |
| CSRF/CORS | Unsafe methods require a current token; token refresh after login/logout; credentialed preflight exact-origin behavior; disallowed origin fails |
| Proxy/cache/secrets | Untrusted forwarded hosts cannot change callbacks; no credentials forwarded to external redirects; no cross-user SSR/CDN/query cache; no secrets/tokens in bundles/logs |
| Deleted/disabled user | Existing sessions and in-flight login/data operations cannot reactivate or access the account |

Use Spring Security mock principals for authorization/service tests. Separately exercise actual redirects/callbacks/token validation with a local OIDC provider double serving discovery, JWKS, and controlled token/userinfo responses. Stub only the external provider boundary, not the validators being tested. Keep test keys/subjects synthetic. Live Google credentials are not required by ordinary automated tests; an optional real-provider staging smoke check needs a separate controlled task.

Each isolation test needs a positive control: the owner can perform the supported operation on a real fixture while the other user cannot. A nonexistent route returning 404 proves nothing about ownership. For intentionally unsupported operations (such as editing immutable attempts), verify both users are rejected. AUTH-004 establishes the boundary for private resources it actually exposes; every subsequent personal-data feature must supply its own positive and negative cases before completion.

## Feature state and evidence format

`harness/feature_list.json` schema version 1 has `updated_at` and `features`. Every feature has stable `id`, `name`, `description`, P0/P1/P2 `priority`, `status`, dependency IDs, acceptance criteria, verification requirements, evidence, `blocked_reason`, and source observations.

- Acceptance IDs are `<feature>-AC<n>`. Verification IDs are `<feature>-V<n>` and map to acceptance IDs, with kind `automated`, `manual`, or `review` and boolean `required`.
- Every criterion must be covered by a required verification. Dependencies must exist and form a DAG. Starting/completing a feature requires completed dependencies; at most one feature can be `in_progress`.
- `blocked` needs a concrete `blocked_reason`; other statuses use null. Pending prerequisites are represented as dependencies; do not call every unstarted feature blocked automatically.
- `completed` requires the latest evidence for every required verification to pass. Failed/skipped required checks block completion. Source observations and prior narrative reports do not count as execution evidence.
- Keep evidence append-only when useful; latest `checked_at` wins (later array entry breaks equal timestamps). A newer failed/skipped run invalidates an earlier pass. Relevant implementation changes invalidate affected evidence; reopen the feature and rerun it.

Example evidence shape, illustrative only and never prefilled as a real result:

```json
{
  "requirement_id": "AUTH-001-V1",
  "outcome": "skipped",
  "checked_at": "2026-10-21T12:00:00Z",
  "revision": "0000000000000000000000000000000000000000",
  "working_tree": "clean",
  "cwd": "BE",
  "command": "record the actual scoped command here",
  "scope": "OIDC protocol verification",
  "summary": "Not executed",
  "reason": "Protocol tests are not implemented"
}
```

Actual records use `git rev-parse HEAD` for the full revision, an ISO timestamp with timezone, repository-relative cwd, exact command for automated checks or `procedure` for manual/review checks, scope, and a factual summary. When the reviewed code is dirty, set `working_tree: dirty` and include a SHA-256 `diff_fingerprint` of the reviewed changes (include relevant untracked content). Capture the reviewed product diff before updating tracking artifacts to avoid self-referential hashes. Record which files/artifacts the fingerprint covers in `scope`. Do not use the all-zero example revision for real evidence.

The validator checks structure and completion consistency, not whether a command truly ran, the digest matches source, or a reviewer genuinely observed the result. Evidence truth and freshness require source/diff review. Split a verification requirement when checks need independent evidence rather than hiding multiple skipped cases behind one pass.

## Skills and context

Use a skill by naming it explicitly (Codex CLI/IDE: `$implement-feature`, `$verify-feature`, `$security-review`, `$session-handoff`; ChatGPT Work may expose selection with `@`). Automatic selection also remains enabled. Skills are repository-local, instruction-only, and require `name`/`description` frontmatter. No optional UI manifest or external connector is needed.

The root instructions route to FE/BE instructions explicitly. Codex automatic instruction discovery is sensitive to startup directory; do not assume starting at root loaded every descendant file. Keep shared constraints at root and application details in the nested files. [Official instruction guidance](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [local skill guidance](https://learn.chatgpt.com/docs/build-skills).

The bundled skill-creator Python validator is an optional supplementary authoring check. The `python` command was unavailable; the Windows `py` launcher provides Python 3.13.15, but the validator could not start because PyYAML is missing. No dependency was installed during harness setup. The repository's dependency-free validator checks the deliberately simple two-field frontmatter, names, descriptions, bodies, and local references instead. Expanding metadata beyond these simple scalars requires updating this validator or adding a proper YAML validator deliberately.

## AUTH-001 walkthrough without implementation

Example request: `Use $implement-feature to plan AUTH-001 only. Do not edit product files or run migrations.`

1. Read applicable instructions, handoff, AUTH-001, and relevant authentication/API contracts; inspect current source and Git status.
2. Inspect current prerequisites in the backlog: AUTH-001 requires FOUNDATION-001 and AUTH-002; AUTH-002 requires DATA-001. Report any unfinished prerequisites. This planning-only example does not change status or fabricate completed prerequisites; the actual request and current backlog control the workflow.
3. Draft future scope: login entry, Spring OIDC configuration, controlled provider tests, callback handling, identity-service integration, and safe errors. List required Google/deployment settings as environment inputs without inventing credentials. Separate basic authenticated-session creation from AUTH-003's durable lifetime/logout work.
4. Map AC1-AC5 to V1-V4. Specify valid flow plus bad state/nonce/signature/audience/expiry/replay, safe redirects/errors, session-ID rotation, accessible UI, and secret handling checks.
5. Record planning outcome in handoff when actually requested. No endpoint, dependency, migration, UI, or test implementation is authorized by this demonstration.

Later, after prerequisites and explicit implementation authorization, the normal sequence is `$implement-feature AUTH-001`, `$verify-feature AUTH-001`, focused `$security-review`, and `$session-handoff`. A review request itself does not authorize remediation.
