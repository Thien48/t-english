# ARCH-007 cutover readiness (default switched to Next 2026-11-23; retirement pending)

Status 2026-11-15: the safe, reversible slice of ARCH-007 is done. Nothing here changes the default (`APP_BACKEND` unset means Spring), removes `BE/` or `BACKEND_URL`, deploys, or touches a non-disposable database. The items under "Still required" cannot be completed in one session and need the user.

## Parity ledger against ARCH-001

Evidence lives in `harness/feature_list.json` (ARCH-002..006) and the tests named below. All DB-backed checks ran on a harness-owned disposable PostgreSQL 17, on both an adopted V1–V15 + V16 database and a fresh V1–V16 database; Spring `AccountPersistenceIntegrationTests` ran against the same schema.

| ARCH-001 inventory area | Next implementation | Evidence |
| --- | --- | --- |
| IPA sounds, dictionary, senses | ARCH-004: `server/ipa`, `server/dictionary`, `server/rate-limit.ts` | `ipa`, `dictionary`, `provider`, `rate-limit` tests |
| Auth: csrf, Google login/callback, logout, other `/oauth2/*` | ARCH-003: `server/auth/*` | `oidc`, `auth-handlers`, `identity`, `session-store`, `worker` tests; fake OIDC provider |
| `/api/v1/me` GET/PATCH, deletion reauth, `DELETE /me`, admin accounts and roles | ARCH-006: `server/account/*` | `account-admin`, `account-deletion` tests, `fe-contract` |
| Progress, attempts, streak, IPA completions, saved vocabulary, word notes, pronunciation | ARCH-005: `server/owner`, `progress`, `vocabulary`, `pronunciation` | `owner-*` tests, `fe-contract` |
| `/actuator/health`, other `/actuator/**`, `/api/internal/**` | ARCH-007: `operationalRoute` wired into the Next handler (liveness only, everything else 404) | `tests/e2e-next` operational test |
| RequestCorrelationFilter (X-Request-ID, one sanitized log per request) | ARCH-002 `serverHandler`, now wrapping the Next dispatch handler | `tests/e2e-next` operational test; `tests/unit/server-primitives.test.ts` |
| Jobs: session cleanup, account purge, limiter cleanup | `node jobs/auth-worker.mjs` (advisory lock, idle unless `APP_BACKEND=next`) | `worker`, `account-deletion` tests |
| Java test classes | Ported per the ARCH-001 table (ARCH-002..006); content/migration classes verified by `schema.test.ts` plus the Spring compatibility run | harness runner |
| Logged-in browser flow in Next mode | `FE/playwright.next.config.ts`, `FE/tests/e2e-next` (seeded session row, real UI and API, disposable DB, Spring deliberately unreachable) | runner phase "Next-mode logged-in browser flows" |

Not provable by tests in this repository: real Google sign-in and reauthentication, live dictionary/Azure providers, production ingress headers, performance.

## Added this session

- Next-mode browser suite (5 tests): anonymous refusal and CSRF, learner profile/IPA/notebook/logout with user-A-versus-user-B isolation, administrator role management with the last-administrator rule, deletion 428 behavior, operational routes and request ids. It runs as a phase of `node harness/verify.mjs --server-integration --allow-test-migrations` after the Vitest phase.
- `AUTH_ALLOW_LOOPBACK_HTTP=true` (test switch): lets a production build accept an `http://` loopback `APP_PUBLIC_ORIGIN`. It never accepts a non-loopback host (unit-tested) and must not be set in any deployment.
- `/actuator/**` is routed through the dispatcher in Next mode.

## Cutover and rollback checklist

The authoritative runbook is "Cutover and recovery runbook" in [ARCH-001](0012-arch-001-backend-to-nextjs.md). Condensed, with this implementation's specifics:

1. Prepare: record the rollback release SHA and image digests, schema version, and the configuration names (not values) below. Keep the Spring artifact that knows V1–V16.
2. Configuration for Next mode (server-only): `APP_BACKEND=next`, `AUTH_SECRET_KEY` (32 bytes base64), `APP_PUBLIC_ORIGIN` (HTTPS), `GOOGLE_OAUTH_CONFIGURED=true`, `GOOGLE_CLIENT_ID/SECRET`, `ADMIN_ENROLLMENT_*`, `DATABASE_URL`, `TRUSTED_CLIENT_IP_HEADER` (set only if the ingress overwrites or strips it), optional pronunciation variables with `PRONUNCIATION_FEEDBACK_ENABLED` left false while IPA-003 is blocked. Run `node jobs/auth-worker.mjs` and make sure Spring (and its purge scheduler) is stopped, so exactly one backend owns jobs.
3. Back up PostgreSQL and verify a restore into a separate database. Drain writes. Switch `APP_BACKEND`, redeploy the prepared build (the selector is read at request time, but the build must contain the Next routes), confirm readiness, then smoke-check: guest lessons, Google sign-in, profile, IPA mark, notebook save/delete, exercise/history/streak, admin denial and grant, logout, deletion start.
4. Sessions: Spring and Next sessions are separate tables and cookies, so users sign in again after a switch in either direction. Revoke leftovers of the side being left (`DELETE FROM next_sessions` when returning to Spring).
5. Roll back: drain writes, set `APP_BACKEND=spring`, redeploy the retained Spring artifact, stop the Node worker, start Spring jobs, validate Next-created data through Spring (same schema, no data conversion) and re-run the auth/write/logout smoke checks. Never restore an old backup over newer data without the disaster-recovery approval described in ARCH-001.
6. Observation: keep the switch and Spring artifact for at least seven stable days and one successful rollback rehearsal before any retirement.

## Still required (cannot be done by the agent alone)

- Cutover and rollback rehearsal on a disposable environment with a real Google test client (ARCH-007-V2, manual).
- Seven stable observation days after a separately approved cutover (AC2), then a separately approved retirement: remove `BACKEND_URL` rewrites and server readers, `BE/` and the `--backend` harness mode, update `AGENTS.md`, `FE/AGENTS.md`, `CLAUDE.md` and the architecture, database, security and verification docs, change CI, record the last `BE/`-containing commit (AC3, AC4). These documents deliberately still describe the dual-backend state.
- Final security review of the consolidated app and the user's approval of `BE/` removal (ARCH-007-V3).
- `node harness/verify.mjs --frontend` on the final tree (V1) and resolution of the AUTH-005 manual gate before exposing account deletion in production.

## Worker on platforms without a long-lived process (Vercel)

`node jobs/auth-worker.mjs --once` (from `FE/src/server/jobs/` in the source tree) runs one advisory-locked cleanup pass (expired sessions, OIDC transactions, limiter data, 30-day account purge) and exits; it needs `APP_BACKEND=next` and a **direct** (non-pooler) `DATABASE_URL`, because the lock is session-level. With another worker holding the lock it logs and exits 0; with `APP_BACKEND=spring` it exits immediately. Schedule it every minute to match Spring's cadence, or less often at first (expired sessions are rejected regardless of cleanup; only the account purge and table size depend on it). The scheduler (a cron host or a CI schedule with the database URL stored as a secret) is not part of the repository yet and needs the owner's decision.

## Default cutover to Next (approved and landed 2026-11-23)

Requested by the user on 2026-11-23: move everything to Next now, but keep the seven-stable-day rule before `BE/` is removed. At retirement, migrations move to `FE/db/migration` and `BE/.env.local` stays in place. No production exists yet (OPS-002), so this cutover is a **code-default switch**, not a deployment.

**Changes**
1. `FE/src/server/backend.ts`: an unset `APP_BACKEND` now means `next`. `spring` stays an explicit opt-in fallback, and an unknown value still fails closed (503). `FE/src/server/jobs/auth-worker.mjs` uses the same default, so the Node worker owns jobs unless `APP_BACKEND=spring`.
2. Tests:
   - `tests/unit/proxy.test.ts`: unset → Next rewrite; `spring` → pass-through. An unset value without `AUTH_SECRET_KEY` → 503.
   - The main e2e server (port 3100, synthetic API fixtures on 3101) sets `APP_BACKEND=spring` explicitly, because those UI specs replace the backend with a fixture server by design. Next-mode behavior stays covered by the 3102 instance and the PostgreSQL browser suite.
3. `compose.yaml`:
   - The `be` service moves behind the `spring` profile, so it starts only with `--profile spring`.
   - `fe` gets `APP_BACKEND: ${APP_BACKEND:-next}`, a `DATABASE_URL` pointing at the compose PostgreSQL, and `FE/.env.local` as an optional env file for the secrets.
   - Flyway is not run by compose. Schema changes stay a separate, explicit step.
4. `.env.example`, `FE/AGENTS.md`, `CLAUDE.md`, `docs/authentication.md`, `docs/architecture.md` and `docs/verification.md` now say "Next is the default; Spring is the fallback until retirement". Removing BE/ paths and the `--backend` mode is still part of retirement.

**Unchanged:** `BE/`, the `BACKEND_URL` rewrites, the `--backend` harness mode, the database and the sessions. Rolling back is one setting: `APP_BACKEND=spring` (plus a fresh login).

**Security notes**
- A deployment without the Next secrets now answers 503 on API/auth paths instead of reaching Spring. It fails closed, never open.
- Only one backend may run jobs. Whoever runs the Spring fallback must set `APP_BACKEND=spring` for both the web process and the worker.

**Verification (V1 on the final tree):**
- `node harness/verify.mjs --frontend`: lint, units, typecheck, build, full e2e.
- `node harness/verify.mjs --server-integration --allow-test-migrations` (disposable PostgreSQL only).
- `node --test harness/verify.test.mjs` and `git diff --check`.

**Observation window:** day 1 is the date this change lands. Retirement is no earlier than seven days later, and only if:
- no rollback to Spring was needed;
- the ARCH-007 security review is refreshed for V17–V20 (V3);
- the user approves `BE/` removal in that session.

The first and last day are recorded here.

**Status (2026-11-23):** the user approved this plan ("Duyệt") and it is implemented. V1 passed on the cutover tree; evidence is in `harness/feature_list.json`. One addition beyond the list above: compose gained an opt-in `flyway` service (`--profile migrate`, same pinned image as the harness), because Next does not migrate at startup and a fresh compose database would otherwise fail readiness.
- Observation window: **day 1 = 2026-11-23; earliest retirement = 2026-11-30.**
- Rollback used: none so far.
- Not committed.

## Retirement (2026-11-23)

The user deleted `BE/` from the working tree and then confirmed: "Tôi cố ý xóa: gỡ Spring luôn". With that, the seven-day observation window was **waived by the user**, and retirement was done in the same session. Rollback point: **b71acb4**, the last commit that contains `BE/`. It can be restored with `git checkout b71acb4 -- BE`. `BE/.env.local` was untracked and is gone; the user keeps their own copy.

**What changed**
- Flyway history: V1–V20 restored from git into `FE/db/migration`, byte-for-byte (manifest hashes verified). Compose's `flyway` service and the runner now read that directory.
- Spring paths removed:
  - the `BACKEND_URL` rewrites in `next.config.ts`;
  - the proxy pass-through: `APP_BACKEND` other than unset/`next` now answers 503;
  - the Spring branches of the Server Component readers;
  - the worker's `spring` idle mode;
  - the e2e Spring recorder (port 3103);
  - the compose `be` service;
  - `BACKEND_URL` / `NEXT_PUBLIC_API_URL` in the Dockerfile and `.env.example`.
- The UI e2e suite's server-rendered profile comes from the loopback-only test hook `FE/src/server/e2e-fixture.ts`.
- Harness: `--backend` mode removed (it now errors and points to `--server-integration`). The Spring phase of `server-tests.mjs` is removed. `BE/AGENTS.md` is no longer required. Backlog observations that point at Spring sources are accepted as history only if they exist at b71acb4.
- The V20 constraint tests were ported to `FE/tests/server/lesson-document-schema.test.ts`.
- CI: the Maven job was replaced by a `server-integration` job.
- Docs: `AGENTS.md`, `FE/AGENTS.md`, `CLAUDE.md`, architecture, authentication, database design, security guidelines, verification, and `FE/tests/README.md`.
- Security review: "Retirement review" in `docs/reviews/arch-007-security.md`.

**Follow-up:** the `spring_session*` tables are unused and may hold old serialized sessions. Drop them through a separately approved migration (ARCH-008).
