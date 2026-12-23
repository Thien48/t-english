# Verification and harness operation

## Commands that exist

ARCH-002 server foundation (approved test plan: [V16 plan](migrations/0013-arch-002-next-server-foundation.md)): `node harness/verify.mjs --server-integration --allow-test-migrations` creates an owned disposable PostgreSQL17 container, applies/validates Flyway12.4.0 history, runs Node catalog/transaction tests, then removes only its container. Since ARCH-007 retired Spring, the history it applies is `FE/db/migration`. It rejects inherited DB/PG/Spring/Flyway and remote Docker configuration. It never targets Compose/development databases. Docker must be available; Apple Silicon runs the pinned AMD64 Flyway image through emulation. `node --test harness/server-test-guard.test.mjs` verifies rejection without starting Docker. V1–V16 hashes are in `harness/migration-manifest.json`; they are never repaired or rewritten by the test runner. The catalog contract is `FE/src/server/schema-catalog.json`; regeneration is an explicit reviewed operation, never a test side effect. Next-mode readiness must call `initializeServer()` before serving requests; Next is the only backend since ARCH-007.

ARCH-003: the same command also runs the session store, OIDC (fake provider on loopback, never Google), identity, handler, dispatch and worker integration tests. On Windows run Vitest from an upper-case `D:\` path. The browser suite additionally starts a second instance on 127.0.0.1:3102 without the test profile hook and against an unreachable database (`tests/e2e/next-backend-mode.spec.ts`); a logged-in Next-mode browser flow needs a disposable database and is covered by the PostgreSQL handler tests instead.

Run from the repository root unless the table specifies another directory. FE tooling requires Node `^22.22.2 || ^24.15.0 || >=26.0.0` (the jsdom 30 engine range); CI uses Node 24. No runner installs dependencies automatically.

| Command | Directory | Effect / prerequisites |
| --- | --- | --- |
| `node harness/verify.mjs` | Root | Read-only harness/schema/metadata/reference/command validation; no application or database startup |
| `node --test harness/verify.test.mjs` | Root | Node built-in tests of state validation and database-execution guards; no migrations or network |
| `node harness/evidence-manifest.mjs --write` | Root | Records path, size and SHA-256 of every file under the gitignored `docs/reviews/evidence` in tracked `harness/evidence-manifest.json`. `verify.mjs` then fails when an open feature references unrecorded evidence or a recorded file changed or is missing locally, warns about unrecorded files, and reports the review queue (warning above 5) |
| `node harness/metrics.mjs [--json]` | Root | Read-only delivery metrics from `feature_list.json` evidence: status counts, review queue size and wait, verification span of completed features, completions per month, evidence outcomes, first-attempt pass rate and dirty-tree share |
| `node harness/feature-context.mjs <FEATURE-ID>` | Root | Prints the selected feature and compact direct-dependency status/evidence; does not print unrelated or transitive feature records |
| `npm.cmd ci --no-audit --no-fund` | FE, Windows | Clean installation of the committed lockfile; downloads npm packages |
| `npx.cmd --no-install playwright install chromium` | FE, Windows | Downloads the pinned runner's Chromium browser; CI uses `--with-deps chromium` for Linux libraries |
| `node harness/verify.mjs --frontend` | Root | Harness checks, then FE lint, unit/component tests, typecheck, build, and browser tests; requires dependencies and Chromium already installed |
| `npm.cmd run lint` | FE, Windows | ESLint with matching Next core-web-vitals/TypeScript presets; warnings fail |
| `npm.cmd test` | FE, Windows | Vitest + Testing Library in jsdom; API, preferences, and IPA dashboard samples |
| `npm.cmd run test:e2e` | FE, Windows | Builds/starts a fresh loopback production server and runs Chromium desktop/tablet/mobile tests against synthetic API fixtures |
| `npm.cmd run typecheck` | FE, Windows | `next typegen && tsc --noEmit --incremental false`; generates Next declarations/types |
| `npm.cmd run build` | FE, Windows | Production Next build; not a frontend unit, lint, or browser test |
| `node scripts/import-lessons.mjs --check` | FE | CONTENT-004 source validation of the four-skill lesson documents; no database. The default dry run and `--apply` need `DATABASE_URL` and are deployment steps, not tests. Database behavior is covered by `tests/server/content-import.test.ts` in `--server-integration` |
| `node harness/verify.mjs --server-integration --allow-test-migrations` | Root | Only after an approved test-migration plan; owned disposable PostgreSQL 17 containers, Flyway history from `FE/db/migration`, Next server tests and logged-in Next browser flows. Replaces the removed `--backend` (Spring/Maven) mode |
| `git diff --check` | Root | Whitespace/conflict-marker check on tracked changes; inspect untracked files separately |

On Linux/macOS use `npm` in place of `npm.cmd`. The root runner selects the platform-specific executable. The default runner returns nonzero on invalid state/metadata/references/inputs; selected application command failures also return nonzero. It prints explicit skipped checks. A green harness result is not full application verification.

## Verification ladder

Use the narrowest level that can catch the current mistake, and keep command output summarized unless exact failure lines are needed.

| Level | When | Frontend | Backend |
| --- | --- | --- | --- |
| 1: edit loop | After a relevant change | Target one Vitest file (`npm.cmd test -- <file>`); run `npm.cmd run typecheck` for TypeScript/API-shape changes | Pure server logic: a targeted unit test; database behavior needs the approved disposable runner |
| 2: feature handoff | Before claiming feature criteria | Lint plus affected unit/browser scenarios; add build when routing, rendering, or bundling is affected | Affected unit/integration/security tests, including required negative cases |
| 3: commit/merge | Confirm required evidence covers the code being committed | Reuse passing checks from levels 1–2. Run only missing or invalidated checks. FAST changes use focused verification. STANDARD/STRICT changes need lint, typecheck, affected unit/browser checks and build when routing, config or server code changed. Full unit runs are scope-driven as described below | Reuse applicable passing integration/security evidence, or run missing/invalidated checks under an approved disposable test plan |

Passing results remain valid when the tested code, relevant dependencies, configuration and test environment are unchanged. Review the staged diff against the tested scope before commit, especially when other work is uncommitted. Tests that depend on unstaged changes do not establish that the staged revision passes. Record reused commands and their original outcomes without claiming a new run. Changes after verification invalidate only checks whose inputs or behavior they affect. Commit, push and handoff alone do not invalidate evidence.

For FAST changes such as local copy or styling edits, run focused checks appropriate to the change. Documentation-only edits need consistency and diff checks, not application tests. Run the full unit suite when the user requests it, acceptance criteria require it, or shared code, dependency or test configuration changes warrant broad regression coverage. Preserve all required STRICT, security, negative and integration checks.

Affected browser specs are found by searching `FE/tests/e2e` for the changed feature's components, routes and copy, plus specs for existing pages that use the changed code. Shared code (`src/lib/api-client.ts`, `src/components/providers.tsx`, `src/i18n/messages.ts`, design tokens, the learning layout or navigation) affects every page, so a change there calls for the full `--frontend` suite. Evidence lists the specs that ran and states "full --frontend not run" when it did not (decided by the project owner on 2026-12-04 to keep commits fast).

Level 3 does not authorize migrations, production services, live credentials, or unrelated-stack verification. Feature criteria and STRICT rules can require broader checks earlier.

During harness setup **do not run the server-integration runner**, create migration SQL, or start Compose. These paths run migrations. Passing `--allow-test-migrations` records deliberate selection, not user authorization; the approved test plan must already exist. The runner rejects inherited database, Flyway and remote Docker configuration and never accepts arbitrary database URLs. A wrapper cannot sandbox arbitrary test code, so recheck test source before execution.

The CI `server-integration` job runs the same runner on GitHub's Docker (it replaced the Spring/Maven job at ARCH-007). Any new local PostgreSQL plan must name a newly created disposable database/container, confirm its resolved target, and avoid production/inherited credentials. No CI execution was triggered during harness authoring.

## Frontend verification foundation

Implemented by FOUNDATION-001 on 2026-10-22: ESLint 9.39.5 with eslint-config-next 16.4.2, Vitest 5.0.5/Testing Library/jsdom, and Playwright 1.64.1 with axe. Exact versions are locked in `FE/package-lock.json`. The CI frontend job runs all five checks after `npm ci`; the `server-integration` job covers PostgreSQL. Remote CI execution is separate from a local passing result.

See [frontend test conventions](../FE/tests/README.md) for fixture boundaries, async Server Components, authentication mocking, accessible selectors, and the manual walkthrough. Browser tests build into `.next-e2e` with `NEXT_PUBLIC_API_URL=http://127.0.0.1:3100`, refuse an existing server, and intercept data requests. They can run while `npm run dev` is running; do not run two browser-test runs at once. They start no backend/database and require no Google credentials. Server-rendered pages on the 3100 instance read the signed-in profile from the synthetic fixture server on 3101 through the loopback-only hook in `FE/src/server/e2e-fixture.ts` (`TENGLISH_E2E_FIXTURES=1`, never set in a deployment); API routes never use it. Routing is checked on the 3102 instance and logged-in flows in the `--server-integration` browser phase. A local database is migrated only explicitly, with `docker compose --profile migrate run --rm flyway migrate` (Next does not migrate at startup). Failure traces/screenshots/reports are ignored by Git; CI retains them for seven days.

Known tooling limitations checked on 2026-10-22: the locked React and JSX accessibility plugins declare ESLint 9 support, but not ESLint 10. ESLint 9 is past its [published support window](https://eslint.org/version-support/); keep the compatible Next preset together and re-evaluate when its plugins support a maintained major. Full `npm audit` reports five high development-chain entries rooted in the unfixed [braces nested-glob stack-exhaustion advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm), through Next's ESLint plugin, fast-glob, and micromatch. No patched braces version was available; the suggested Next preset downgrade would mismatch this application. No forced override/downgrade was applied. `npm audit --omit=dev` reports zero vulnerabilities for this lockfile. This does not certify the application as vulnerability-free; dependency scanning is not yet a CI gate.

Manual coverage for FOUNDATION-001 is a representative agent-guided Chromium walkthrough with visual inspection, keyboard focus, mobile/tablet/desktop layouts, EN/VI/ES, and light/dark preferences. Automated axe coverage is WCAG A semantics, not full accessibility conformance. Physical-device/touch ergonomics, real screen-reader announcements, 200% browser zoom, complete AA contrast review, and Firefox/WebKit are **skipped in this foundation session** because those environments/reviews were not exercised. Keep these checks explicit in feature evidence when relevant; do not convert them into passing results from axe or viewport emulation.

## Backend tests

The backend is `FE/src/server/` (Spring was retired by ARCH-007; last commit with `BE/` is b71acb4). Pure logic is unit-tested with Vitest; handlers, sessions, authorization and SQL are tested in `FE/tests/server` against the disposable PostgreSQL runner. Do not invent a security or PostgreSQL result that does not exist.

## Required coverage by change

| Change | Verification |
| --- | --- |
| Frontend behavior | ESLint, strict TypeScript, component/unit tests, production build; browser tests for affected journeys; manual keyboard/visual checks where automation cannot establish behavior |
| Auth UI/routes | Anonymous/expired navigation, verified server session, callback error display, locale/theme states, safe return paths, direct API rejection, private cache/account switching |
| Responsive/accessibility | Mobile ~390px, tablet ~768px, desktop ~1440px; keyboard/focus, screen-reader names/status, zoom, reduced motion, light/dark and EN/VI/ES |
| Backend logic | Unit tests, validated request/problem+json contracts, authorization tests (User A versus User B, CSRF, roles) and handler integration tests on disposable PostgreSQL |
| Database/concurrency | Approved migrations on disposable PostgreSQL 17; FKs/uniques, rollback, concurrent identity/progress/attempt operations, idempotency, owner-scoped reads/writes/deletes |
| Security-sensitive changes | Focused security review and applicable negative tests from [security guidelines](security-guidelines.md); API compatibility and redacted logs/serialized session contents |

## Security verification

STRICT authentication, authorization, session, and personal-data changes use the trust boundaries and review checklist in [security guidelines](security-guidelines.md), plus [authentication](authentication.md) when OIDC/session behavior changes. Exercise actual protocol validation with a controlled provider; mock principals cover authorization only. Personal-data isolation tests need a positive owner control and a distinct non-owner denial. Never replace required negative checks with a build or source review.

## Scoped feature context

Run `node harness/feature-context.mjs <FEATURE-ID>` before tracked implementation or verification. The command parses the canonical backlog internally but emits only the full selected feature and compact summaries for its direct dependencies. Use dependency status/blocker/latest required-evidence summaries to decide readiness. Load the full backlog only for backlog-wide analysis, dependency-graph/schema maintenance, or validator work.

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

ARCH-007 Next-mode browser phase: after the Vitest runs, the same `--server-integration` runner starts a production build with `APP_BACKEND=next` on `127.0.0.1:3104` against the owned disposable database (`FE/playwright.next.config.ts`, specs in `FE/tests/e2e-next`; Spring deliberately unreachable) and runs logged-in flows with seeded session rows. It needs Chromium (`npx playwright install chromium`) and an extra production build (a few minutes). See [cutover readiness](migrations/0014-arch-007-cutover-readiness.md).
