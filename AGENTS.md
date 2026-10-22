# T-English working agreements

## Start with the task

- Preserve the existing `FE/` Next.js App Router and `BE/` Spring Boot modular monolith. Read `FE/AGENTS.md` or `BE/AGENTS.md` explicitly before editing that application's files, even when Codex starts at the repository root.
- Inspect Git status and relevant source before editing. Preserve user changes. Do not commit, push, deploy, or perform destructive operations without explicit authorization.
- The harness setup approved on 2026-10-21 covers instructions, documentation, skills, backlog, and verification configuration only. Product code, authentication endpoints, UI, dependency installation, and database migrations require a separate implementation task. Do not execute migrations during harness setup, including migrations triggered by backend tests.
- For product implementation, work on one tracked feature at a time. An explicit user implementation request authorizes that feature's ordinary scoped work; do not repeatedly request the same approval. Validate dependencies before starting. Avoid unrelated refactoring and speculative infrastructure.

## Sources of truth

- `harness/feature_list.json` owns feature status, acceptance criteria, dependencies, and verification evidence. `harness/PROGRESS.md` records session outcomes; `harness/session-handoff.md` is the current restart point. Neither replaces feature status.
- Read [architecture](docs/architecture.md) for boundaries, [API contracts](docs/api-contracts.md) for HTTP changes, [authentication](docs/authentication.md) and [security guidelines](docs/security-guidelines.md) for identity or private data, and [database design](docs/database-design.md) for persistence changes. Load only what the task needs.
- These documents distinguish observed implementation from approved design and unresolved product policy. A documented endpoint or table is not evidence that it exists.
- Review changes to authentication architecture through an updated decision record before implementing them. Every migration needs an approved plan describing data impact, verification, rollout, and recovery. Never edit an already-applied migration.

## Security invariants

- Spring owns OIDC authentication and application sessions. Use trusted framework verification; never custom JWT verification or browser-stored sensitive tokens. Never expose secrets through `NEXT_PUBLIC_*`, committed files, logs, or evidence.
- Resolve the local user from the verified security context. Scope every personal-data read, update, and delete to that user; never trust a request's `userId`. Test User A against User B's resources.
- Identify external accounts by provider + validated issuer + subject. Never merge accounts solely by matching email. Keep account linking explicit and authenticated.
- Cookie authentication requires CSRF protection, session ID rotation, secure production cookies, expiration, and server-side logout invalidation. Client route guards and CORS are not authorization.
- Tests may use only disposable local/CI databases and controlled providers. Never use production databases or require live Google credentials for ordinary tests.

## Verification and state

- Run `node harness/verify.mjs` for harness consistency. It does not start applications or databases. See [verification](docs/verification.md) for actual application commands and missing checks.
- Record pass, fail, or skipped honestly, including command/procedure, working directory, time, revision, relevant changes, and reason for skips. A successful harness check does not prove product correctness.
- Use only `pending`, `in_progress`, `blocked`, and `completed`. At most one feature may be `in_progress`; `blocked` requires a concrete blocker. No `completed` status without passing evidence for every required verification and completed dependencies. Relevant code changes invalidate affected evidence and reopen completion until reverified.
- When ending a material work session, update progress and handoff with changed files, results, blockers, and the next scoped action. Do not store transcripts, credentials, or duplicate full specifications.

## Local workflows

Use `$implement-feature` for an authorized tracked feature, `$verify-feature` to assess acceptance criteria, `$security-review` for a review without code changes, and `$session-handoff` to record restart state. Skills live in `.agents/skills/` and do not grant additional implementation or migration authorization.
