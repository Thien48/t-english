# T-English working agreements

## Token Efficiency

- Read only files relevant to the current task.
- Do not repeatedly read unchanged documentation.
- Use FAST mode for small changes.
- Use STANDARD mode for normal features.
- Use STRICT mode for auth, security and database changes.
- Run targeted tests before full verification.
- Avoid unnecessary subagents.
- Keep reports concise.
- Do not repeat previously established architecture decisions.
- Preserve required security checks.

## Scope and safety

- Preserve the `FE/` Next.js App Router application; it is also the whole backend (`FE/src/server/`, Flyway history in `FE/db/migration`). The `BE/` Spring Boot service was retired by ARCH-007 (last commit with `BE/`: b71acb4). Read `FE/AGENTS.md` before editing.
- Inspect Git status and relevant source first. Preserve existing changes. Do not commit, push, deploy, reset, or perform destructive operations without explicit authorization.
- Work on one tracked feature at a time. Product authorization does not silently include prerequisites, migrations, or unrelated refactoring. Harness/documentation work does not authorize product changes.
- Prefer one small feature per session; finish material work with `$session-handoff`, then start a fresh session for the next feature.
- Checkpoint at V1: when a feature's automated verification passes but it waits on a user review, ask for authorization to commit it on a `wip/<feature-id>` branch (never `main`) before starting another feature, so the review and its evidence refer to a stable revision. Do not start a second feature on top of an uncommitted one without the user's explicit choice.
- `harness/feature_list.json` owns feature status, criteria, dependencies, and evidence. `harness/PROGRESS.md` is the material session log; `harness/session-handoff.md` is the short current restart point.

## Task modes

- **FAST** — localized, reversible, low-risk work with no security, privacy, schema, migration, breaking API, or architecture impact. Use a one-line intent, inspect only relevant files, run focused checks, and report briefly.
- **STANDARD** — normal feature development. Use a concise criteria-based plan, scoped implementation, focused tests while editing, and broader verification for the affected stack before handoff or merge.
- **STRICT** — authentication, authorization, sessions, personal data, database schema/migrations, security-sensitive configuration, breaking API changes, and architecture decisions. Plan explicitly, load the relevant decision/security documents, run negative and integration checks, and perform a focused security review. Migration work still requires an approved impact, rollout, verification, and recovery plan.

Choose the strictest applicable mode. A mode never weakens acceptance criteria, authorization boundaries, security checks, or completion evidence.
When the client exposes reasoning control, use low effort for FAST, normal effort for STANDARD, and high effort only for STRICT security, migration, or architecture decisions.

## Context routing

- For tracked work, run `node harness/feature-context.mjs <FEATURE-ID>` and load only the selected feature plus its direct dependency summaries. Read the full backlog only for backlog-wide or harness-schema maintenance.
- Load documentation by change type: architecture for boundary changes, API contracts for HTTP changes, authentication and security guidelines for identity/private data, and database design for persistence. Do not load unrelated documents or full progress history by default.
- Do not read `README.md`, lockfiles, generated output, or dependency trees by default. Inspect lockfiles only for dependency/version work; exclude `node_modules/`, `.next/`, `target/`, `coverage/`, `playwright-report/`, and `test-results/` from searches.
- Locate files with `rg`/`rg --files`, then read only the relevant sections. Do not reopen unchanged files, and summarize long command output instead of copying it into chat or evidence.
- Use MCP tools only when repository/local evidence is insufficient. Do not use subagents unless the user or an applicable instruction explicitly requests delegation.
- Prefer repository Playwright CLI tests; use Playwright MCP only for visual or interactive debugging that tests cannot establish. Use Context7 only for narrow, version-dependent Next.js 16 or Tailwind 4 questions unresolved by repository evidence.

## Security and verification

- The Next server (`FE/src/server/auth`) owns OIDC authentication and application sessions. Use trusted framework verification; never custom JWT verification, browser-stored sensitive tokens, or secrets in `NEXT_PUBLIC_*`, committed files, logs, or evidence.
- Resolve users from verified security context. Scope personal data to that user, identify external accounts by provider + validated issuer + subject, and test User A against User B. Never merge accounts by email alone.
- Cookie authentication requires CSRF, session rotation, secure production cookies, bounded expiry, and server-side invalidation. Client guards and CORS are not authorization.
- Tests use disposable local/CI databases and controlled providers. Never use production data or require live Google credentials for ordinary tests.
- Follow the verification ladder in `docs/verification.md`: focused checks while editing, affected checks before feature handoff, and affected checks plus the full unit run before commit. Run the full `node harness/verify.mjs --frontend` suite only when the user asks for it or a change touches shared code (see the ladder). Never run both full stacks automatically for an isolated change. Evidence lists the specs that ran and says when the full suite did not.
- Status values are `pending`, `in_progress`, `blocked`, and `completed`. At most one feature is `in_progress`. Never complete a feature unless dependencies are complete and every required verification has current passing evidence. Record failures and skips honestly.

Use `$implement-feature`, `$verify-feature`, `$security-review`, and `$session-handoff` for their named workflows. Skills do not grant additional authorization.
