# T-English working agreements

## Scope and safety

- Preserve the `FE/` Next.js App Router and `BE/` Spring Boot modular monolith. Read the applicable nested `AGENTS.md` before editing either application.
- Inspect Git status and relevant source first. Preserve existing changes. Do not commit, push, deploy, reset, or perform destructive operations without explicit authorization.
- Work on one tracked feature at a time. Product authorization does not silently include prerequisites, migrations, or unrelated refactoring. Harness/documentation work does not authorize product changes.
- `harness/feature_list.json` owns feature status, criteria, dependencies, and evidence. `harness/PROGRESS.md` is the material session log; `harness/session-handoff.md` is the short current restart point.

## Task modes

- **FAST** — localized, reversible, low-risk work with no security, privacy, schema, migration, breaking API, or architecture impact. Use a one-line intent, inspect only relevant files, run focused checks, and report briefly.
- **STANDARD** — normal feature development. Use a concise criteria-based plan, scoped implementation, focused tests while editing, and broader verification for the affected stack before handoff or merge.
- **STRICT** — authentication, authorization, sessions, personal data, database schema/migrations, security-sensitive configuration, breaking API changes, and architecture decisions. Plan explicitly, load the relevant decision/security documents, run negative and integration checks, and perform a focused security review. Migration work still requires an approved impact, rollout, verification, and recovery plan.

Choose the strictest applicable mode. A mode never weakens acceptance criteria, authorization boundaries, security checks, or completion evidence.

## Context routing

- For tracked work, run `node harness/feature-context.mjs <FEATURE-ID>` and load only the selected feature plus its direct dependency summaries. Read the full backlog only for backlog-wide or harness-schema maintenance.
- Load documentation by change type: architecture for boundary changes, API contracts for HTTP changes, authentication and security guidelines for identity/private data, and database design for persistence. Do not load unrelated documents or full progress history by default.
- Use MCP tools only when repository/local evidence is insufficient. Do not use subagents unless the user or an applicable instruction explicitly requests delegation.

## Security and verification

- Spring owns OIDC authentication and application sessions. Use trusted framework verification; never custom JWT verification, browser-stored sensitive tokens, or secrets in `NEXT_PUBLIC_*`, committed files, logs, or evidence.
- Resolve users from verified security context. Scope personal data to that user, identify external accounts by provider + validated issuer + subject, and test User A against User B. Never merge accounts by email alone.
- Cookie authentication requires CSRF, session rotation, secure production cookies, bounded expiry, and server-side invalidation. Client guards and CORS are not authorization.
- Tests use disposable local/CI databases and controlled providers. Never use production data or require live Google credentials for ordinary tests.
- Run focused checks during implementation. Before handoff or merge, run the checks required by the changed stack and feature criteria; do not run both full stacks automatically for an isolated change.
- Status values are `pending`, `in_progress`, `blocked`, and `completed`. At most one feature is `in_progress`. Never complete a feature unless dependencies are complete and every required verification has current passing evidence. Record failures and skips honestly.

Use `$implement-feature`, `$verify-feature`, `$security-review`, and `$session-handoff` for their named workflows. Skills do not grant additional authorization.
