---
name: verify-feature
description: Verify a T-English feature against acceptance criteria and record pass, fail, or skipped evidence. Use for readiness checks without silently fixing product code.
---

1. Read applicable `AGENTS.md` files, the selected feature and dependencies, `docs/verification.md`, relevant contracts, and Git status/diff. Inspect implementation rather than trusting existing status or a prior summary.
2. Map every acceptance criterion to its verification requirements. Identify missing tests, unsupported commands, environment needs, and evidence made stale by code changes.
3. Run relevant existing automated checks within authorization. Backend tests execute migrations: require an approved disposable test plan, use the documented boundary, and never start production services. Do not require live Google for ordinary verification. For protocol tests, use the real security chain with a controlled provider; authenticated-principal mocks alone do not validate OIDC.
4. Check API compatibility and the changed files. Perform applicable UI/accessibility/manual checks only when available; record exact scenarios and outcomes. An unperformed check is skipped, not passed.
5. Record evidence per requirement: outcome, time, revision/worktree, command or procedure, cwd, result, and skip reason. Update only tracking artifacts unless fixes are explicitly authorized. Do not manufacture log files or infer passing runtime results from source inspection.
6. Complete only with all required passing evidence and completed dependencies. Reopen previously completed work when new evidence fails or required evidence is stale. Run the harness validator and summarize pass/fail/skipped and remaining blockers. A passing validator checks consistency, not truth of the evidence.
