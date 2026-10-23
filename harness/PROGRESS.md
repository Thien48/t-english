# Progress

Feature status lives in [feature_list.json](feature_list.json). This log records material sessions; [session-handoff.md](session-handoff.md) is the current restart point.

## 2026-10-22 — ADMIN-001 Google login implementation

- User approved ADMIN-001 migration plan revision 1. Added Spring Security/OIDC with PKCE, configured one-time Google admin enrollment, minimal persisted principal, JDBC sessions, 30-minute idle/8-hour absolute policy, CSRF bootstrap/logout, protected `/api/v1/me`, Next `/login` and server-protected `/admin`, EN/VI/ES UI, safe errors, configuration examples, and V3/V4 migrations.
- PostgreSQL 17.11 disposable container `tenglish-admin-001-20261022201415` applied V1–V4, retained six IPA rows, exposed the expected named constraints, and rolled back a deliberate singleton conflict. Backend verify passed 14/14 on PostgreSQL and H2. The identity-checked fixture was removed; no production/staging database or Google account was accessed.
- Frontend lint, 16 unit/component tests, strict typecheck, production build, and 18 Chromium browser tests passed across desktop/tablet/mobile. Final normal production build restored `.next` after fixture browser execution.
- ADMIN-001 remains `in_progress`: a controlled OIDC provider suite covering invalid protocol claims/state/nonce/replay and full authenticated session rotation/restart/expiry/logout replay is still required. Real Google activation also needs owner-supplied private OAuth/admin configuration; credentials are not committed.

### Follow-up: safe OAuth configuration and login-first routing

- Diagnosed the observed Google 401 as the placeholder OAuth client being sent to Google. Backend now loads ignored `BE/.env.local`, guards Google initiation behind `GOOGLE_OAUTH_CONFIGURED`, and returns a localized configuration error instead of navigating to Google's `invalid_client` page when credentials are absent.
- `/` now redirects to `/login`; the existing public learning dashboard moved to `/learn`. Backend verification passed 15 tests and frontend lint, 16 unit tests, typecheck, build, and 24 browser tests passed across all three viewports.

## 2026-10-21 — read-only audit and approved harness setup

- Audited baseline `fd95f7a` on `main`; working tree initially clean. Next 16.4.2 / React 19.3.1 / TypeScript 5.9.3 and Boot 4.1.1 / Java 21 verified from repository inputs; frontend installed versions matched the lockfile.
- Existing implementation: public six-sound IPA prototype, translations/themes, DTO-based Spring API, V1/V2 Flyway migrations, eight HTTP tests, frontend build/typecheck and PostgreSQL CI. Authentication/user learning storage are absent; frontend lint/component/browser tooling is absent.
- User explicitly approved the proposed harness-only plan. Created instruction hierarchy, four skills, architecture/product/API/authentication/database/security/verification documents, ADR 0001, feature backlog, validator, and validator regression tests. Integrated harness checks into existing CI and aligned README direction with Google OIDC.
- Chosen future direction: Spring-owned OIDC and JDBC sessions behind a same-origin gateway, provider/issuer/subject identities, explicit linking, ownership checks, and CSRF. No product implementation or migrations are authorized by this session.
- Backlog: twelve requested features plus FOUNDATION-001, DATA-001, and CONTENT-001; all pending. Existing IPA observations are recorded separately from completion evidence.
- Validation results: harness validation and all 16 regression tests passed; frontend typecheck and production build passed. No backend test/migration execution occurred. The Python launcher is installed, but the supplementary skill-creator validator cannot start because PyYAML is missing; no dependencies were installed. Repository Node validation passed for all four skills.
- Open decisions: hosting/Google redirect configuration, session lifetime, retention policy, content format, streak timezone UX, feedback provider/consent. See documents for proposed defaults; none require credentials during harness setup.

### Verification evidence

Recorded on 2026-10-21, Asia/Bangkok; reference time 23:40 (16:40 UTC), final checks immediately afterward. Base revision: `fd95f7a520d64cd0037442431e7e2998714ea3e4`; working tree contains this uncommitted harness. This evidence covers harness readiness and existing FE commands, not completion of any product feature.

| Check | Directory | Result |
| --- | --- | --- |
| `node harness/verify.mjs` | Root | PASS: instruction files/budget, four skill manifests, local links, 15 feature records, dependency DAG, criterion/evidence consistency, existing command inputs |
| `node --test harness/verify.test.mjs` | Root | PASS: 16/16; duplicate IDs, cycles, active-feature limit, prerequisites, completion evidence, later failure/skip, criterion coverage, dirty/placeholder evidence, metadata, and migration/database guards |
| `node harness/verify.mjs --frontend` | Root | PASS: actual `npm.cmd run typecheck` and `npm.cmd run build` in FE, both exit 0; Next 16.4.2 compiled and generated static pages |
| `git diff --check` and changed/new-file scope/whitespace inspection | Root | PASS: 20 new files and two modified files, all in approved scope; no conflict markers/trailing whitespace; no tracked product source, manifests, Compose, or migration changes |
| FE lint/component/browser/security/UI checks | FE | SKIPPED: tooling/implementations unavailable; tracked as prerequisites; build/typecheck do not replace these checks |
| Maven/backend/PostgreSQL/security integration checks | BE | SKIPPED: setup prohibits migration execution; existing test suite runs Flyway |
| Bundled `quick_validate.py` via `py` | Root | UNAVAILABLE: process exits before validation with missing `yaml` module; Node metadata checks passed instead |
| GitHub Actions execution | Remote | NOT RUN: CI configuration reviewed locally; no commit, push, or workflow dispatch |

### File inventory

- New instructions: `AGENTS.md`, `FE/AGENTS.md`, `BE/AGENTS.md`.
- New skills: `.agents/skills/{implement-feature,verify-feature,security-review,session-handoff}/SKILL.md` (four files).
- New documents: `docs/architecture.md`, `docs/product-requirements.md`, `docs/api-contracts.md`, `docs/authentication.md`, `docs/database-design.md`, `docs/security-guidelines.md`, `docs/verification.md`, `docs/decisions/0001-authentication-ownership.md`.
- New harness artifacts: `harness/feature_list.json`, `harness/PROGRESS.md`, `harness/session-handoff.md`, `harness/verify.mjs`, `harness/verify.test.mjs`.
- Modified: `README.md`, `.github/workflows/ci.yml`.

Harness setup complete. No product feature is marked completed; no Google credentials, migrations, application endpoints/UI, commits, or pushes were created. Next work requires a separately scoped implementation request, beginning with FOUNDATION-001.

## 2026-10-22 — AUTH-001 implementation request blocked by prerequisites

- User explicitly authorized AUTH-001 through `$implement-feature`. Inspected root/FE/BE instructions, the skill, backlog, handoff, manifests, source inventory, and Git state.
- FOUNDATION-001 and AUTH-002 are pending with no completion evidence; AUTH-002 depends on pending DATA-001, which depends on FOUNDATION-001. FE has no lint/component/browser commands; BE has no user/identity module or schema. AUTH-001 cannot yet resolve verified identities to local users or satisfy required browser verification.
- Marked only AUTH-001 blocked with the concrete dependency reason. Other 14 features remain pending; none is in progress. No product code, dependencies, migrations, or authentication design changed. No commit, push, or deployment occurred.
- Changed files this session: `harness/feature_list.json`, `harness/PROGRESS.md`, `harness/session-handoff.md`. Preserved the pre-existing uncommitted harness, README, and CI work.
- Review recorded at 2026-10-22T00:12:12+07:00; cwd repository root; revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty working tree. AUTH-001-V1 through V4 remain unperformed because implementation prerequisites are absent; no product passing evidence was added. Frontend builds, backend tests/Flyway, and remote CI were not run.
- Next scoped action: request FOUNDATION-001 implementation, then DATA-001 with its approved migration plan, then AUTH-002. Resume already-authorized AUTH-001 after those dependencies are completed; do not silently expand this request to other features.
- PASS: `node harness/verify.mjs`, repository root, same revision/dirty worktree, after recording the blocked feature; structure, links, skill metadata, dependency/evidence consistency, and command inputs validated. This is harness consistency evidence only.

## 2026-10-22 — AUTH-001 architecture preflight and security review

- Rechecked all applicable AGENTS files, implement-feature/security-review skills, backlog/progress/handoff, authentication/database/security/API documents, ADR 0001, actual Next routes/client/providers, Spring controllers/services/repository/configuration, migrations, tests, and CI. Presented the conditional implementation plan and unresolved decisions before edits.
- Confirmed architecture: Spring-owned OIDC authorization code flow with PKCE/state/nonce, server-only provider secrets, local UUID principal resolved by provider/issuer/subject, and same-origin routing. Spring Session JDBC is the approved durable session design; its implementation/lifetime policy belongs to downstream AUTH-003 and is not an extra prerequisite for starting AUTH-001 after its actual dependencies pass.
- Existing foundations: Next App Router, EN/VI/ES, typecheck/build, Boot/JPA/Flyway, V1/V2 IPA migrations, eight public HTTP tests, and disposable PostgreSQL CI configuration. Missing foundations: FE lint/component/browser tooling (FOUNDATION-001), users/user_identities schema (DATA-001), and verified identity resolution (AUTH-002). All three remain pending. No approved identity migration plan was found among repository documents.
- Remaining operational decisions: gateway implementation/trusted external origin and exact Google development/production callback registrations; confirm before affected integration/release. Credentials are not required for controlled-provider tests. Session durations remain a later AUTH-003 decision.
- Conditional AUTH-001 plan: integrate Boot-managed OIDC with environment-backed credentials, real claim/request validation and minimal session principal (AC2/AC3/AC5); add localized login/success/cancellation/error handling and safe relative return paths (AC1/AC4); verify V1/V2 with a controlled provider through the actual chain, V3 with browser fixtures, and V4 through implementation security review. Preserve public IPA routes and existing migrations.
- Security review outcome: NOT READY for authentication release. Findings below are missing controls/readiness gaps, not demonstrated exploits in the existing public-only API. This preflight does not satisfy AUTH-001-V4 for a future implementation.
  - High, identity persistence gap: `BE/src/main/resources/db/migration/V1__create_ipa_sounds.sql:1` defines only the IPA table, and source contains no local account module. If login were shipped without DATA-001/AUTH-002, stable local ownership and concurrent identity uniqueness would lack implementation. Complete the approved identity schema and transactional resolver before wiring login.
  - Medium, routing/session integration gap: `FE/next.config.ts:2`, `FE/src/lib/api-client.ts:1`, `BE/src/main/java/com/tenglish/config/WebConfig.java:20` retain standalone Next output and public cross-origin GET behavior. Enabling login without the planned gateway would leave callback/cookie/SSR behavior unverified. Implement and test same-origin routing with a trusted external callback origin during the affected auth work.
  - High release-verification gap: `BE/pom.xml:32` has no Security/OIDC/session dependencies, `BE/src/test/java/com/tenglish/TEnglishApiApplicationTests.java:13` covers public HTTP only, and `FE/package.json:8` has no lint/component/browser tests. Shipping auth without dedicated checks would leave state/nonce/replay, rotation, CSRF, and user isolation unproven. Add foundation tooling, then the owning auth features' real-chain/negative tests.
- Verification at 2026-10-22T00:15:57+07:00, cwd repository root, revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty worktree: PASS `node harness/verify.mjs`; PASS `node --test harness/verify.test.mjs` (16/16); PASS `git diff --check`. These results cover harness state only. Product/OIDC/browser tests remain unperformed; no implementation exists to verify. Builds were unnecessary for documentation-only changes; backend/Flyway was not run without an approved disposable migration plan; remote CI was not triggered.
- Status unchanged: AUTH-001 remains blocked, no passing product evidence added. This session changed only `harness/PROGRESS.md` and `harness/session-handoff.md`; no product, dependency, migration, or architecture changes, commit, or push.
- Smallest prerequisite task: implement FOUNDATION-001 alone (lint, component/browser tools, deterministic fixtures and CI wiring, representative locale/theme/keyboard/viewport verification); preserve existing FE and backend checks. Then scope DATA-001 and AUTH-002 in order before resuming authorized AUTH-001.

## 2026-10-22 — FOUNDATION-001 implemented and verified

- User explicitly requested `$implement-feature FOUNDATION-001`. It has no dependencies. Preserved all pre-existing uncommitted harness/README/CI work and implemented only this feature. No backend, authentication endpoint, migration, commit, push, deployment, or remote CI execution occurred.
- Added matching Next ESLint presets, Vitest/Testing Library/jsdom, Playwright/axe, pinned dev dependencies and Node engine requirements. Existing dependency versions were compared with HEAD and are unchanged. Added synthetic IPA DTOs and API/preferences/dashboard tests; browser fixtures own a fresh loopback server, intercept API data, and reject unknown API/auth routes and external origins.
- CI and `node harness/verify.mjs --frontend` now run lint, unit/component tests, typecheck, build, and browser scenarios. The existing PostgreSQL backend CI block is byte-equivalent after line-ending normalization. Generated reports/coverage are excluded from Git, Docker context, and harness document scanning.
- Initial verification caught test selector mismatches (accessible text spacing and Next's additional route-announcer alert), a Testing Library option type error, and a genuine tablet brand link without an accessible name. Fixed the selectors/types and added the brand's `aria-label`. Lint required a named PostCSS config export and two narrowly documented exceptions for existing browser-preference hydration effects; runtime preference behavior is preserved. Final checks below supersede those intermediate failures.
- Changed files this session: `FE/package.json`, `FE/package-lock.json`, `FE/eslint.config.mjs`, `FE/vitest.config.mts`, `FE/playwright.config.ts`, all nine files under `FE/tests/`, `FE/postcss.config.mjs`, `FE/src/components/preferences.tsx`, `FE/src/i18n/locale-provider.tsx`, `FE/src/features/ipa/components/learning-dashboard.tsx`, `.github/workflows/ci.yml`, `.gitignore`, `FE/.dockerignore`, `FE/AGENTS.md`, `FE/README.md`, `README.md`, `docs/architecture.md`, `docs/verification.md`, `harness/verify.mjs`, `harness/feature_list.json`, this progress file, and the handoff.

### Verification evidence

Recorded at 2026-10-22T01:14:44.725Z (08:14 Asia/Bangkok), revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty tree. FOUNDATION-001-V1/V2/V3 have passing evidence in the backlog. Reviewed-scope SHA-256: `2f571e8f94f089d00e88cf8018a79d553bcc1574f012e7e621245485453888e2`; hash input is sorted relative path + NUL + raw bytes + NUL for the 27 files listed in each evidence record's scope, including new test/config files and excluding tracking records/generated artifacts.

| Check | Directory | Result |
| --- | --- | --- |
| `npm.cmd ci --no-audit --no-fund` | FE | PASS: clean lockfile installation; local Node 24.19.0 |
| `npx.cmd --no-install playwright install chromium` | FE | PASS: pinned Chromium and supporting browser artifacts installed |
| `node harness/verify.mjs --frontend` | Root | PASS: lint, 14/14 unit/component tests, strict typecheck, production build, 12/12 Chromium browser tests (four scenarios × three viewports) |
| Fixture/source/CI review | Root | PASS: synthetic data, fetch/route isolation, fixed loopback build origin, fresh contexts/server, no Google or production credential requirement; backend CI retained |
| Agent-guided browser and screenshot review | FE | PASS: desktop EN/light keyboard focus/theme/filter, tablet ES/dark persistence and collapsed link naming, mobile VI/light and EN/dark; 390px content fits 390px viewport; four screenshots visually inspected |
| `npm.cmd audit --omit=dev` | FE | PASS: zero reported production dependency vulnerabilities |
| `npm.cmd audit` | FE | FAIL: five high development-chain entries for one unfixed braces advisory; limitation documented below |
| `node harness/verify.mjs`, `node --test harness/verify.test.mjs`, `git diff --check` | Root | PASS: harness consistency, 16/16 validator tests, tracked whitespace checks; rerun after tracking updates |
| Backend/Flyway/PostgreSQL, live Google, remote CI | BE/remote | SKIPPED: outside FOUNDATION-001 scope; no approved migration plan or remote execution requested |
| Real screen readers, physical-device touch, 200% browser zoom, full AA contrast, Firefox/WebKit | Browser/manual | SKIPPED: not exercised; axe WCAG A and viewport emulation do not establish these results |

The manual walkthrough ran against the same synthetic fixture build, finishing at 2026-10-22T01:12:31Z; its owned server was stopped. Temporary screenshots were inspected before the final runner cleared generated results. The final `.next` artifact is an E2E fixture build: run a normal build before non-test use. Nothing was deployed.

Known dependency limitation: Next's current lint chain includes the unfixed [braces nested-glob stack-exhaustion advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm). npm's proposed downgrade to eslint-config-next 14 mismatches Next 16 and was not applied. ESLint 9 is outside its published support window, while the current React/JSX accessibility plugins do not declare ESLint 10 compatibility. Re-evaluate the lint chain when compatible fixes land; no audit exception or forced peer override masks this result. These are documented tooling risks, not passing security-audit evidence.

FOUNDATION-001 is completed; AUTH-001 remains blocked by AUTH-002 and its DATA-001 prerequisite. The other 13 features remain pending, and none is in progress. Next scoped work is DATA-001 with its migration impact/verification/rollout/recovery plan approved before schema changes or migration execution, then AUTH-002, then the already-authorized AUTH-001.

## 2026-10-22 — DATA-001 migration plan prepared; approval pending

- User explicitly requested `$implement-feature DATA-001`. Read root/BE instructions, the skill, current backlog/handoff, architecture, database/authentication/security documents, POM, application/test configuration, existing migrations/entity/repository/HTTP tests, and CI. Preserved all earlier work. FOUNDATION-001 is completed; its evidence fingerprint still matches the reviewed files.
- Prepared [migration plan revision 1](../docs/migrations/0001-data-001-users-identities.md), including exact proposed columns and named constraints, nullable/non-unique email, one provider per user, case-sensitive external identities, nullable unselected timezone, Vietnamese language default, additive compatibility, lock impact, rollback/forward recovery, fresh PostgreSQL/H2 test boundary, positive/negative/transaction tests, and cleanup limited to the newly created test container.
- No migration SQL, product code, dependencies, database, container, or backend test execution was created/run. `BE/AGENTS.md` explicitly says to obtain migration-plan approval before generating or executing migrations; DATA-001-AC1 repeats that requirement. The implementation request does not record approval of a concrete plan that did not yet exist. Asked for approval of revision 1 using the asynchronous input tool; the question remains pending.
- Read-only environment preflight: Java 21.0.12 and Docker Desktop launcher/client exist; Docker Linux engine is stopped. No inherited database/Spring/JVM/Maven/Docker override names were found. Boot's cached dependency management resolves Flyway 12.4.0, Hibernate 7.4.5.Final, H2 2.4.240, JUnit Jupiter 6.0.3, PostgreSQL JDBC 42.7.13. No dependency change was needed during planning.
- V1/V2 raw SHA-256 hashes are recorded in the plan. No production/staging database was accessed. Plan references official PostgreSQL/Flyway documentation for uniqueness/indexes, deterministic identity comparison, and transactional DDL recovery.
- Verification from repository root at approximately 2026-10-22T04:09Z (11:09 Asia/Bangkok), revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty tree: PASS `node harness/verify.mjs`; PASS `node --test harness/verify.test.mjs` (16/16); PASS `git diff --check`. These cover harness/planning consistency only. Required DATA-001-V1/V2 are honestly recorded skipped pending approval and implementation, with exact evidence timestamps in the backlog.
- Plan fingerprint: `22ac30d3bfa8fca799e47e0572ddb1f98b47347b4dec864bf35d1cba3a79d187`, calculated from relative plan path + NUL + raw file bytes + NUL. Changed only the new plan, `harness/feature_list.json`, this progress file, and handoff.
- DATA-001 is blocked on plan approval, not completed; AUTH-001 remains blocked on prerequisite implementation. Next action after approval: record it against this exact plan revision, implement V3/model/tests, provision the plan's isolated fixture, verify PostgreSQL and H2, and update evidence. Reuse the existing DATA-001 implementation authorization without asking for it again.

## 2026-10-22 ? Immediate scope narrowed to initial admin account

- The user answered the DATA-001 plan-approval question by requesting only an initial admin account for now. Recorded this as a scope change, not approval of the full users/identities migration. Plan revision 1 is deferred.
- Rechecked Git state and backend/frontend sources: no authentication implementation, admin account, role model, or password handling exists. Existing approved architecture uses Spring-owned Google OIDC. Asked one necessary preference question: Google under that design, or a separate email/password login. No credentials requested.
- Changed only the plan status, DATA-001 blocker, progress and handoff. No product code, SQL, account, database/container, or dependency change. The next implementation scope depends on the pending login-method answer.
- Recorded at 2026-10-22T04:33:57.433Z, revision fd95f7a520d64cd0037442431e7e2998714ea3e4, dirty tree, repository-root cwd. Prior DATA-001 verification remains skipped; no completion evidence added. Harness consistency is checked after these tracking edits.

## 2026-10-22 — ADMIN-001 post-login learning home

- Extended the authorized ADMIN-001 post-login experience: successful Google login now targets `/home`; `/admin` remains as a compatibility redirect. The authenticated home has a responsive learning sidebar, Features menu, History link, profile menu, course/learning-area cards, and dedicated `/home/[section]` routes. The existing IPA experience remains available at `/learn`; unimplemented learning areas are labelled as planned and do not show fabricated progress.
- The profile menu exposes the verified session display name and email plus Profile and Sign out actions. It uses a generated initials avatar because the current minimal server principal deliberately does not persist or expose Google's picture URL.
- Hardened test isolation after a guarded backend run revealed that a developer's ignored `BE/.env.local` could influence the `test` profile. Local dotenv import is now disabled for the test profile and `app.google-oauth-configured=false` is explicit in test configuration. No credential value was printed, copied, or committed.
- Verification at 2026-10-22 (Asia/Bangkok), revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty worktree: PASS FE lint; PASS 17/17 unit/component tests; PASS strict typecheck; PASS production build; PASS 24/24 Chromium scenarios across desktop/tablet/mobile; PASS guarded backend verification with 15/15 tests and disposable H2 migrations V1–V4. Live Google was not used.
- ADMIN-001 remains `in_progress`: the UI change is working, but completion still requires the previously documented controlled-provider OIDC and full authenticated-session protocol suite. No commit, push, deployment, or production migration occurred.

## 2026-10-22 — IPA-001 authenticated course catalog

- The user authorized direct IPA learning at `/home/ipa`. Paused ADMIN-001 as `blocked` on its already documented controlled-provider/session protocol suite and moved IPA-001 to `in_progress`, preserving the one-active-feature rule.
- Replaced the intermediate IPA launch card at `/home/ipa` with the course itself. Added all requested groups and 44 sounds: 12 monophthongs, 8 diphthongs, 9 fricatives, 6 plosives, 2 affricates, 3 approximants, 1 lateral, and 3 nasals. Each lesson has examples, Vietnamese articulation guidance, session-only completion, browser speech for example words, a practice panel, a deterministic quiz, and a query-specific YouTube search link opened with no referrer.
- Completion is intentionally session-only and starts at zero; persistent account progress belongs to PROGRESS-001. YouTube content is not embedded or presented as approved curriculum because a publisher/licensing decision has not been made.
- Verification at 2026-10-22T21:33:33.9646888+07:00, revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty tree: PASS FE lint, 21/21 unit/component tests, strict typecheck, production build, 24/24 existing Chromium scenarios, and 15/15 guarded backend tests on disposable H2 with migrations V1-V4. Normal production build was rerun after E2E.
- IPA-001-V1 passes. V2 remains skipped because the authenticated route lacks a browser session fixture and real audible/unsupported-audio browser checks. V3 remains skipped pending selected-video licensing/content review, real-device audible playback, and screen-reader review. IPA-001 therefore remains `in_progress`. No commit, push, deployment, schema change, or production migration occurred.

## 2026-10-22 — IPA video popup and complete quiz flow

- Replaced per-sound YouTube search links with an accessible popup containing two fixed BBC Learning English videos: the complete 44-sound guide and the Sounds of English introduction. Embeds use `youtube-nocookie.com`, load only after the learner opens the popup, support switching videos, Escape/close, fullscreen, and a no-referrer YouTube fallback. Both embed URLs returned HTTP 200 during verification.
- Replaced the one-question card exercise with a dedicated quiz flow. Learners choose 10 or 20 questions for the whole lab or current group, answer one question at a time, see immediate correction, then receive score, correct/incorrect counts, performance per sound group, groups below 70%, missed sounds, and detailed answer review. Retry and return actions are provided; return restores the exact IPA group from which the quiz started.
- Verification at 2026-10-22T21:44:49.9081974+07:00: PASS FE lint, 23/23 unit/component tests, strict typecheck, production build, and 24/24 existing Chromium checks. The normal production build was restored after E2E. Latest reviewed-scope fingerprint: `e122073b11c217990f8b6660ca0e193ec44cb5448e54c466d96427220b0404af` over 15 product/test paths.
- IPA-001 remains `in_progress`: the authenticated route still lacks a controlled browser-session fixture, and real-device playback/screen-reader verification is outstanding. No backend/schema/dependency change, commit, push, or deployment occurred.

## 2026-10-22 — Authenticated URL-entry redirect correction

- The user reported that an already authenticated user could manually enter `/` or `/login` and see the login flow. Resumed ADMIN-001 and paused IPA-001 with its concrete browser/manual verification gaps to preserve one active feature.
- Root, login, and unknown-path handling now call Spring's no-store `/api/v1/me` through the fixed backend before redirecting. A verified session goes to `/home`; an anonymous or unavailable session goes to `/login`. Valid routes such as `/home/ipa` are not intercepted. The logic does not trust cookie presence or browser state.
- Added a controlled loopback profile server to the Playwright fixture. It recognizes only a disposable test cookie and provides no real Google credential. Browser coverage now proves anonymous root behavior and authenticated `/`, `/login`, and unknown-URL redirects on desktop, tablet, and mobile.
- Verification at 2026-10-22T22:12:51.0878576+07:00: PASS FE lint, 23/23 unit/component tests, strict typecheck, production build, and 27/27 Chromium scenarios. The normal production build was rerun after E2E. Reviewed-scope fingerprint: `398b3a753c09c6292f7ea43d6938f2b11a42ed529e071cc01533fb340c2f38c2` over 10 auth/entry/home fixture paths.
- ADMIN-001 remains `in_progress` only because V1's controlled OIDC/session protocol coverage is still missing. No backend/schema/dependency change, live Google use, commit, push, or deployment occurred.

## 2026-10-23 — Harness workflow optimization

- Completed the approved harness-only update. No product code, feature status, dependency, schema, or migration changed; the pre-existing formatting-only change in `BE/src/main/java/com/tenglish/config/SecurityConfig.java` was preserved.
- Added FAST, STANDARD, and STRICT task modes; reduced duplicated root/application/skill instructions; and shortened verification guidance while retaining authentication, session, migration, ownership, and evidence requirements.
- Added `node harness/feature-context.mjs <FEATURE-ID>` to return the requested feature and compact direct-dependency summaries. The validator now requires the selector, and its tests cover direct-only selection and unknown IDs.
- Measured text volume, not tokens. The combined root/nested instructions, four project skills, and verification guide decreased from 33,142 bytes/4,304 words to 24,282 bytes/3,139 words. The 62,757-byte/5,577-word full backlog is replaced in routine feature work by 8,633 bytes/791 words for ADMIN-001 or 4,550 bytes/405 words for AUTH-001.
- Verification at revision `c40d9df452f8e5a1d06a3a1a4b1ba374cafcc38c`: PASS `node harness/verify.mjs`; PASS `node --test harness/verify.test.mjs` (17/17); PASS known/unknown feature-selector checks; PASS `git diff --check`. Application builds and tests were skipped because this session changed only harness instructions, tooling, and records.
- Next development task remains ADMIN-001 in STRICT mode: add the controlled local OIDC provider and authenticated session rotation, restart, absolute-expiry, and logout-replay integration coverage required by V1.

## 2026-10-23 — IPA quiz answer audio and selectable question types

- Extended the user-requested IPA quiz without changing feature status or dependencies. Quiz setup now supports independently selecting Minimal Pair and Odd One Out, permits either or both, prevents an empty selection, and retains 10/20-question choices.
- Correct-answer feedback now shows the example word with its IPA symbol and provides an accessible browser-speech button for that word, including an unsupported-browser error state. Odd One Out questions present three examples for the target sound and one word from another sound.
- Verification: PASS focused IPA lint; PASS strict typecheck; PASS all 24 frontend unit/component tests; PASS production build; PASS Docker FE rebuild with the existing healthy BE/PostgreSQL dependencies. Full FE lint remains blocked by the pre-existing Next lint finding in `src/features/auth/components/login-panel.tsx` for the OAuth navigation anchor.
- `IPA-001` remains blocked on its existing controlled authenticated-browser fixture and real-device playback/screen-reader verification. `ADMIN-001` status was not changed. No backend, schema, dependency, commit, push, or deployment change occurred.

## 2026-10-23 — ADMIN-001 controlled OIDC and JDBC-session verification

- Corrected the Spring Boot 4 session dependency so JDBC session auto-configuration is active, and made the minimal admin principal expose its UUID as the bounded principal name. Added a controlled local OIDC provider test for PKCE; state, nonce, audience, issuer, expiry, signature and replay rejection; session rotation/restart/idle/absolute expiry; CSRF logout; stale-cookie replay; and provider-token non-persistence.
- PASS backend `16/16` on fixed disposable H2 and fresh disposable PostgreSQL 17.11. PostgreSQL applied V1–V4, retained six IPA rows, created one singleton admin and both session tables. The explicitly named, identity-checked no-volume container was removed without touching the development Compose services.
- PASS frontend lint, `24/24` unit/component tests, strict typecheck, production build, and `27/27` Chromium scenarios across desktop/tablet/mobile. The OAuth navigation anchor remains a deliberate full-document navigation with a scoped lint rationale.
- Security review sanitized a Google-client-secret-shaped tracked value and personal samples from `BE/.env.example`. Current code/session attributes contain no provider token, and current-tree credential pattern scans pass. Because deletion does not revoke a possibly exposed credential or remove Git history, ADMIN-001 is `blocked` on owner-side Google Cloud secret rotation; V1/V2 pass and V3 fails until rotation is confirmed. No commit, push, deployment, live Google login, or production migration occurred.
