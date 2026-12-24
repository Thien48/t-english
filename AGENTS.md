# T-English working agreements

## Token Efficiency

- Read only files relevant to the current task.
- Do not repeatedly read unchanged documentation.
- Use FAST mode for small changes.
- Use STANDARD mode for normal features.
- Use STRICT mode for auth, security and database changes.
- Run targeted tests before full verification.
- Use subagents only as allowed by Delegation below.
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
- Use MCP tools only when repository/local evidence is insufficient. Use subagents only as allowed by Delegation below.
- Prefer repository Playwright CLI tests; use Playwright MCP only for visual or interactive debugging that tests cannot establish. Use Context7 only for narrow, version-dependent Next.js 16 or Tailwind 4 questions unresolved by repository evidence.

## Code graph (graphify, optional)

A local code graph speeds up structural lookups. It is optional and local: `graphify-out/` is gitignored, so each machine builds its own.

- When `graphify-out/graph.json` exists, use it before broad `rg` for structural questions: `graphify def NAME` (where defined), `graphify callers NAME` / `graphify callees NAME`, `graphify importers FILE`, `graphify tests NAME`, `graphify outline FILE`, and `graphify query "<question>"` for how a feature spans files. Use `rg` for literal text, config values and comments.
- The graph is a navigation aid, not evidence. Read the lines it points to before relying on them, and never cite graph output in harness evidence or reviews.
- The graph goes stale. After a pull, a branch switch or a large edit, run `graphify update .` from the repository root (AST only, no LLM, about 30 seconds). If `graphify` is not installed or the graph is missing, use `rg` as before; do not install it or build it on your own.
- Do not run LLM extraction (`/graphify`, `graphify extract`, `--mode deep`) or install graphify hooks, skills or MCP config without the user's request.
- Per-machine setup: install uv (Windows `winget install --id=astral-sh.uv -e`, macOS `brew install uv`), then `uv tool install --python 3.12 graphifyy==0.9.131`. The version is pinned to the audited release; change it only after reviewing the new one.

## Research before building

For unfamiliar or complex features, research existing solutions before implementing instead of reinventing the wheel:

- First check what the repository already has: existing features, shared code in `FE/src/components/` and `FE/src/lib/`, and the dependencies installed in `FE/package.json`.
- Then study established open-source projects on GitHub and the docs of libraries already in the stack. Compare two or three approaches on architecture, license, maintenance activity, security record, bundle/runtime cost, and fit with Next.js 16, React 19, and the `FE/src/server/` layout.
- Choose the simplest fit for this project and record the choice and the rejected alternatives briefly in the plan or handoff.
- Found code is not automatically usable: borrow only from permissively licensed sources (MIT, BSD, Apache-2.0 or similar), keep required notices, and prefer adapting the idea over copying large blocks. New dependencies need the user's approval before they are added.
- Never put project code, data, secrets, or personal details into external searches.

## Delegation (multi-agent)

Multi-agent work runs in parallel **within one tracked feature**: the single-`in_progress` rule and one-feature-per-branch still apply. Delegation never grants authorization: a subagent receives no more permission than the session that started it, and inherits every rule in this file and in `FE/AGENTS.md`.

- **Codex and Claude together:** start workers only when the user asks to build a feature, or asks for delegation by name. Do bug fixes, refactors, content, research, reviews and questions yourself. For a feature request, assess it with `.agents/skills/orchestrate/SKILL.md` and choose the agent, model and effort yourself; the user has given standing approval for one writing worker at a time started through `node harness/dispatch.mjs`, which works in the current tree and enforces the per-machine agent limit and daily token budget. Workers started by it never delegate further.
- **Allowed without asking:** read-only subagents (search, planning, code/UI/content/security review, verification runs that write nothing tracked). Start one only when it saves real work, such as a broad search, an independent review, or a long check that can run alongside editing.
- **Requires an explicit user request:** other subagents that edit files, multi-agent workflows, and anything that runs more than two subagents at once.
- **Editing subagents** each work in their own git worktree (`.claude/worktrees/`, gitignored) on a branch derived from the feature branch, with an explicit list of files they may change. Shared files (`FE/src/i18n/messages.ts`, `FE/src/features/japanese/data/catalog-source.json`, `FE/src/app/design-tokens.css`, `FE/src/app/card-surfaces.css`, `FE/src/lib/api-client.ts`, providers, layout/navigation) have one owner per run; no two agents edit the same file. The parent session reviews and integrates the results; subagents never commit, push, merge, reset, or run migrations.
- **Tracking stays with the parent.** Only the parent session edits `harness/feature_list.json`, `harness/PROGRESS.md`, `harness/session-handoff.md`, and evidence manifests. Subagents return findings and command results; the parent records evidence with the real revision.
- **One heavy check at a time.** At most one agent runs `test:e2e`, `harness/verify.mjs --frontend`, a build into `.next-e2e`, or `--server-integration` (they share ports 3100–3103 and build output). Unit tests, lint, and typecheck may run in parallel. A new worktree needs its own `npm ci` in `FE/`; never run it while dev or e2e is running from that worktree.
- **Prompts are self-contained:** feature ID, task mode, the slice or question, allowed files, checks to run, and the expected report format. Project agents live in `.claude/agents/tenglish-*.md`.
- Report subagent results to the user honestly, including failed and skipped checks; never present a subagent's claim as verified without checking it.

## Security and verification

- The Next server (`FE/src/server/auth`) owns OIDC authentication and application sessions. Use trusted framework verification; never custom JWT verification, browser-stored sensitive tokens, or secrets in `NEXT_PUBLIC_*`, committed files, logs, or evidence.
- Resolve users from verified security context. Scope personal data to that user, identify external accounts by provider + validated issuer + subject, and test User A against User B. Never merge accounts by email alone.
- Cookie authentication requires CSRF, session rotation, secure production cookies, bounded expiry, and server-side invalidation. Client guards and CORS are not authorization.
- Tests use disposable local/CI databases and controlled providers. Never use production data or require live Google credentials for ordinary tests.
- Follow the verification ladder in `docs/verification.md`: focused checks while editing and affected checks before feature handoff. Before commit, reuse passing evidence for the current code and run only missing or invalidated checks. FAST changes need focused verification only; a commit alone does not require the full unit suite. Run the full `node harness/verify.mjs --frontend` suite only when the user asks for it or a change touches shared code (see the ladder). Never run both full stacks automatically for an isolated change. Evidence lists the specs that ran and says when the full suite did not.
- Status values are `pending`, `in_progress`, `blocked`, and `completed`. At most one feature is `in_progress`. Never complete a feature unless dependencies are complete and every required verification has current passing evidence. Record failures and skips honestly.

Module checklists (`docs/*-checklist.md`, the DoD summaries): when a feature listed in one changes status or finishes, update that checklist (status, DoD table, evidence links, ticked tasks) as part of the same work, without being asked.

Use `$implement-feature`, `$verify-feature`, `$security-review`, and `$session-handoff` for their named workflows. Skills do not grant additional authorization.

Learning content: every multiple-choice item and renderer follows `$option-feedback` (a note for each wrong option, shown with why the key is right; typed-answer drills keep a main-idea explanation only). Apply `$horizontal-rollout` so a change to one quiz reaches all of them.
