# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Read first

`AGENTS.md` (root) is the binding working agreement: task modes (FAST / STANDARD / STRICT), security rules, Harness tracking, and context routing. `FE/AGENTS.md` and `BE/AGENTS.md` add per-app rules and must be read before editing that app. This file summarizes; it does not override them.

Key non-obvious rules from those files:
- Never commit, push, deploy, reset, or run migrations without explicit authorization. The working tree is often intentionally dirty — preserve existing changes. Check `git status`/`git diff` on shared files (e.g. `src/i18n/messages.ts`, `src/features/japanese/data/catalog-source.json`) before editing them.
- One tracked feature at a time. Feature status/criteria/evidence live in `harness/feature_list.json`; load a feature's context with `node harness/feature-context.mjs <FEATURE-ID>` instead of reading the whole backlog.
- **Next.js 16 has breaking changes vs. training data.** Read the relevant guide in `FE/node_modules/next/dist/docs/` before writing Next code.
- Do not read `README.md`, lockfiles, or generated dirs (`node_modules/`, `.next/`, `target/`, `playwright-report/`, `test-results/`) by default. The `*.log` files in `FE/` and `BE/` are old check outputs, not source.

## Commands

On Windows use `npm.cmd` / `npx.cmd` / `.\mvnw.cmd`; on Linux/macOS use `npm` / `npx` / `sh ./mvnw`. Full table: `docs/verification.md`.

Frontend (run in `FE/`, Node `^22.22.2 || ^24.15.0 || >=26`):
```
npm.cmd run dev                 # dev server (0.0.0.0)
npm.cmd run lint                # ESLint, warnings fail
npm.cmd test                    # Vitest (tests/unit/**)
npm.cmd test -- tests/unit/<file>.test.tsx   # single unit test file
npm.cmd run typecheck           # next typegen + tsc
npm.cmd run build
npm.cmd run test:e2e            # Playwright: builds + serves on 127.0.0.1:3100, desktop/tablet/mobile
npx.cmd --no-install playwright test tests/e2e/<file>.spec.ts --project=desktop   # single e2e spec
```
Playwright tests build into `FE/.next-e2e` and own ports 3100–3103, so they can run while `npm run dev` (port 3000) is running. Never run two `test:e2e` runs at once, and stop dev before `npm ci` (it locks `node_modules`).

Root:
```
node harness/verify.mjs               # harness/schema/evidence validation only (no app)
node --test harness/verify.test.mjs
node harness/verify.mjs --frontend    # harness + all five FE checks (commit/merge level)
git diff --check
```

Backend: since the ARCH-007 cutover (2026-11-23) Next.js serves all API/auth in-process by default (`APP_BACKEND` unset or `next`; needs `DATABASE_URL`, `AUTH_SECRET_KEY` etc. from `FE/.env.example`). Next does not migrate at startup: run `docker compose --profile migrate run --rm flyway migrate`. `BE/` (Spring) is only the `APP_BACKEND=spring` fallback until retirement, no earlier than 2026-11-30 (see `docs/migrations/0014-arch-007-cutover-readiness.md`): `.\mvnw.cmd spring-boot:run` (needs `docker compose up -d postgres` and `.env`). Backend tests (`mvnw verify`, `-Dtest=<Class> test`) **run Flyway migrations** — only run them under an approved disposable test-DB plan, via `node harness/verify.mjs --backend --allow-test-migrations`. There is no safe single-class shortcut: don't run `-Dtest=...` directly unless that plan is approved and points at a disposable DB.

Verification ladder: single test file while editing → lint + affected unit/e2e before feature handoff → `--frontend` (or approved backend) before commit. Don't run both stacks for an isolated change.

## Architecture

**Monorepo:** `FE/` Next.js 16 App Router (React 19, Tailwind 4, TanStack Query, next-themes, Radix Select, Lucide) and `BE/` Spring Boot 4 modular monolith (Java 21, JPA, Flyway, PostgreSQL 17, Spring Security OAuth2 client, JDBC sessions).

**Request path:** `FE/src/proxy.ts` rewrites `/api/*`, `/oauth2/*`, `/login/oauth2/*`, `/logout`, `/actuator/*` to the internal `/next-backend` route handler (server code in `FE/src/server/`), so the browser talks same-origin and Next owns OIDC login and the session cookie. With `APP_BACKEND=spring` the proxy passes through and `FE/next.config.ts` rewrites them to `BACKEND_URL` instead (fallback until retirement). Next server code reads the verified session via `src/features/auth/server` (`getAdminProfile`); `/home` layout redirects to `/login` when there is no profile. `/guest` is a public route tree with a `GuestProvider` that restricts shared learning components and has no identity.

**FE routing:** `src/app/home/[section]/page.tsx` (and the guest equivalent) dispatches a section slug (`english`, `japanese`, `ipa`, `listening`, `reading`, `speaking`, `vocabulary`, `history`, `profile`, …) to a feature component; the slug list comes from `src/features/home/navigation.ts`. Some sections additionally require a profile server-side.

**FE layout of code:**
- `src/features/<domain>/` — components, API hooks, and types per domain (japanese, listening, reading, vocabulary, ipa, progress, account, admin, …).
- `src/lib/api-client.ts` — the single shared HTTP client (10s timeout); keep transport logic here.
- `src/i18n/` — typed EN/VI/ES dictionaries split per feature, plus `locale-provider.tsx`.
- `src/components/` — shared primitives: `AppCard` (content card surface), `AppSelect` (Radix; **native `<select>` is banned by ESLint**), `text-size-provider` (S/M/L), `providers.tsx`.
- Theme tokens: `src/app/design-tokens.css` and `src/app/card-surfaces.css` (card palette; see `docs/frontend-card-surfaces.md`). Do not create parallel palettes or type scales.
- Japanese course content is static JSON in `src/features/japanese/data/`, generated/updated by `FE/scripts/*.mjs` (import + example enrichment).

**BE layout:** `com.tenglish.<domain>` (account, admin, content, dictionary, ipa, progress, pronunciation, vocabulary, common, config), each with controller/api → service → repository → domain. Controllers validate DTOs, services own transactions and authorization, repositories scope personal data to the authenticated owner, entities never leave the HTTP boundary. API is versioned under `/api/v1` and errors are `application/problem+json`. Flyway migrations in `BE/src/main/resources/db/migration` are forward-only (never edit existing `V*` files); Hibernate is `ddl-auto: validate`.

**Tests:**
- FE unit: Vitest + Testing Library in jsdom, `tests/unit/setup.ts` resets state; API origin is `http://api.test` and fetch rejects unless the test stubs it. Use role/name queries, not snapshots.
- FE e2e: import `test`/`expect` from `tests/e2e/fixtures.ts`; synthetic API fixtures, unexpected requests fail the test, axe checks in light/dark. Conventions: `FE/tests/README.md`.
- BE: Spring Boot HTTP integration tests, H2 by default; CI uses a disposable PostgreSQL. H2 passing does not prove PostgreSQL constraint/locking behavior.

## UI work

Apply `.agents/skills/tenglish-ui-rules/SKILL.md` (plus `responsive-ui-ux` for phone/tablet/desktop layout and the viewport test matrix, `web-design-guidelines`, `design-taste-frontend`, `vercel-react-best-practices` under `.agents/skills/`). Project-specific constraints include: 44×44px touch targets, ≥14px secondary text, ≥4.5:1 contrast in both themes, feedback that does not rely on color alone, and starting layouts at 375px before checking tablet/desktop and the L text size. Preserve keyboard/focus, reduced motion, light/dark, EN/VI/ES, and loading/error/empty states.

## Harness workflow skills

`.agents/skills/` also contains `implement-feature`, `verify-feature`, `security-review`, and `session-handoff`, which are the named procedures referenced in `AGENTS.md`. Material sessions end by updating `harness/PROGRESS.md` (log) and `harness/session-handoff.md` (current restart point). Evidence records need the real `git rev-parse HEAD`, a timestamp, the command, and, when the tree is dirty, a diff fingerprint; never fabricate passing results.
