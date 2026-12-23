# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Read first

`AGENTS.md` (root) is the binding working agreement: task modes (FAST / STANDARD / STRICT), security rules, Harness tracking, and context routing. `FE/AGENTS.md` adds app rules and must be read before editing `FE/`. This file summarizes; it does not override them.

Key non-obvious rules from those files:
- Never commit, push, deploy, reset, or run migrations without explicit authorization. The working tree is often intentionally dirty — preserve existing changes. Check `git status`/`git diff` on shared files (e.g. `src/i18n/messages.ts`, `src/features/japanese/data/catalog-source.json`) before editing them.
- One tracked feature at a time. Feature status/criteria/evidence live in `harness/feature_list.json`; load a feature's context with `node harness/feature-context.mjs <FEATURE-ID>` instead of reading the whole backlog.
- **Next.js 16 has breaking changes vs. training data.** Read the relevant guide in `FE/node_modules/next/dist/docs/` before writing Next code.
- For unfamiliar or complex features, research before building (AGENTS.md "Research before building"): check what the repo already has, then compare two or three open-source approaches on GitHub (license, maintenance, security, fit with Next 16/React 19) and pick the simplest fit. Borrow only from permissive licenses; new dependencies need the user's approval.
- Optional code graph (AGENTS.md "Code graph"): when `graphify-out/graph.json` exists, use `graphify def/callers/importers/tests/outline/query` before broad `rg` for structural lookups, verify by reading the lines, and run `graphify update .` after a pull or large edit. No LLM extraction, hooks or skills without the user's request.
- Do not read `README.md`, lockfiles, or generated dirs (`node_modules/`, `.next/`, `target/`, `playwright-report/`, `test-results/`) by default. The `*.log` files in `FE/` are old check outputs, not source.

## Commands

On Windows use `npm.cmd` / `npx.cmd`; on Linux/macOS use `npm` / `npx`. Full table: `docs/verification.md`.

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
node harness/verify.mjs --frontend    # harness + all five FE checks incl. the whole e2e suite (on request or for shared-code changes)
node harness/verify.mjs --server-integration --allow-test-migrations   # disposable PostgreSQL 17 + Next server tests (approved plan only)
git diff --check
```

Backend: Next.js is the whole backend (`FE/src/server/`, served in-process; Spring `BE/` was retired by ARCH-007 on 2026-11-23, last commit with it b71acb4). It needs `DATABASE_URL`, `AUTH_SECRET_KEY` etc. from `FE/.env.example`. Next does not migrate at startup: run `docker compose --profile migrate run --rm flyway migrate` (migrations in `FE/db/migration`). The server-integration runner **runs Flyway migrations** on owned disposable containers — only run it under an approved test-DB plan.

On the owner's Mac (Apple M2 Air, fanless) run Playwright on one project with one worker: `npx --no-install playwright test <specs> --project=desktop --workers=1`. Run the affected specs, not the whole suite; add `--project=mobile` only for a layout change on phones. Never start the full three-project suite unless the user asks for it, and say what was not run.

Verification ladder: focused checks while editing, then affected checks before feature handoff. Before commit, reuse passing results for the current code and run only missing or invalidated checks. FAST changes need focused verification only. STANDARD/STRICT changes require lint, typecheck, affected unit/browser checks and applicable build/integration/security checks. Run the full unit suite when requested, required by feature criteria, or warranted by shared code, dependencies or test configuration changes. Commit/push alone never triggers a rerun. The full `--frontend` suite runs only when the user asks or shared code changed (api-client, providers, `i18n/messages.ts`, design tokens, layout/navigation). Details: `docs/verification.md`.

## Architecture

**App:** `FE/` Next.js 16 App Router (React 19, Tailwind 4, TanStack Query, next-themes, Radix Select, Lucide) that is also the backend: server-only modules in `FE/src/server/` (PostgreSQL 17 via `pg`, `openid-client` OIDC, opaque database sessions, `zod`, `pino`), Flyway history in `FE/db/migration`.

**Request path:** `FE/src/proxy.ts` rewrites `/api/*`, `/oauth2/*`, `/login/oauth2/*`, `/logout`, `/actuator/*` to the internal `/next-backend` route handler (server code in `FE/src/server/`), so the browser talks same-origin and Next owns OIDC login and the session cookie. Any `APP_BACKEND` value other than unset/`next` answers 503. Next server code reads the verified session via `src/features/auth/server` (`getAdminProfile`); `/home` layout redirects to `/login` when there is no profile. `/guest` is a public route tree with a `GuestProvider` that restricts shared learning components and has no identity.

**FE routing:** `src/app/home/[section]/page.tsx` (and the guest equivalent) dispatches a section slug (`english`, `japanese`, `ipa`, `listening`, `reading`, `speaking`, `vocabulary`, `history`, `profile`, …) to a feature component; the slug list comes from `src/features/home/navigation.ts`. Some sections additionally require a profile server-side.

**FE layout of code:**
- `src/features/<domain>/` — components, API hooks, and types per domain (japanese, listening, reading, vocabulary, ipa, progress, account, admin, …).
- `src/lib/api-client.ts` — the single shared HTTP client (10s timeout); keep transport logic here.
- `src/i18n/` — typed EN/VI/ES dictionaries split per feature, plus `locale-provider.tsx`.
- `src/components/` — shared primitives: `AppCard` (content card surface), `AppSelect` (Radix; **native `<select>` is banned by ESLint**), `text-size-provider` (S/M/L), `providers.tsx`.
- Theme tokens: `src/app/design-tokens.css` and `src/app/card-surfaces.css` (card palette; see `docs/frontend-card-surfaces.md`). Do not create parallel palettes or type scales.
- Japanese course content is static JSON in `src/features/japanese/data/`, generated/updated by `FE/scripts/*.mjs` (import + example enrichment).

**Server layout:** `FE/src/server/<domain>` (account, auth, dictionary, ipa, owner, progress, pronunciation, vocabulary, content, jobs). Handlers validate requests with `zod`, own transactions and authorization, scope personal data to the session owner, and never expose rows directly. API is versioned under `/api/v1` and errors are `application/problem+json`. Flyway migrations in `FE/db/migration` are forward-only (never edit an applied `V*` file); readiness checks the schema against `FE/src/server/schema-catalog.json`.

**Tests:**
- FE unit: Vitest + Testing Library in jsdom, `tests/unit/setup.ts` resets state; API origin is `http://api.test` and fetch rejects unless the test stubs it. Use role/name queries, not snapshots.
- FE e2e: import `test`/`expect` from `tests/e2e/fixtures.ts`; synthetic API fixtures, unexpected requests fail the test, axe checks in light/dark. Conventions: `FE/tests/README.md`.
- Server: `FE/tests/server` runs on the disposable PostgreSQL 17 runner (`--server-integration`), including User A versus User B, CSRF and constraint tests.

## UI work

Apply `.agents/skills/tenglish-ui-rules/SKILL.md` (plus `responsive-ui-ux` for phone/tablet/desktop layout and the viewport test matrix, `web-design-guidelines`, `design-taste-frontend`, `vercel-react-best-practices` under `.agents/skills/`). Project-specific constraints include: 44×44px touch targets, ≥14px secondary text, ≥4.5:1 contrast in both themes, feedback that does not rely on color alone, and starting layouts at 375px before checking tablet/desktop and the L text size. Preserve keyboard/focus, reduced motion, light/dark, EN/VI/ES, and loading/error/empty states.

## Learning-domain skills

Knowledge skills in `.agents/skills/` (also linked from `.claude/skills/`) for pedagogy and content decisions. Load the ones a change touches; they add domain judgment and never grant feature authorization:
- `english-language-teaching`, `cefr-curriculum-design`, `english-grammar`, `vocabulary-acquisition`, `phonetics-ipa` — lesson, level, grammar, word and pronunciation design.
- `learning-science`, `adaptive-learning`, `language-assessment` — review scheduling, personalization, scoring and tests.
- `option-feedback` — every multiple-choice item has a note per wrong option; a wrong pick shows why it is wrong, then why the key is right (required for all MCQ content and renderers, see `AGENTS.md`).
- `educational-ux` (with `tenglish-ui-rules`), `educational-content-generation`, `ielts-toeic-preparation` (exam tracks only), `ai-tutor-design` (any LLM feature; also needs `security-review`).

## Harness workflow skills

`.agents/skills/` also contains `implement-feature`, `verify-feature`, `security-review`, and `session-handoff`, which are the named procedures referenced in `AGENTS.md`. After any change or bug fix, apply `horizontal-rollout`: find the other places with the same pattern or cause and fix them together with one shared fix and a test that enumerates every instance. Material sessions end by updating `harness/PROGRESS.md` (log) and `harness/session-handoff.md` (current restart point). Evidence records need the real `git rev-parse HEAD`, a timestamp, the command, and, when the tree is dirty, a diff fingerprint; never fabricate passing results.
