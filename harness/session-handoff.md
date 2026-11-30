# Session handoff

## 2026-11-27 — CONTENT-007 awaiting decision approval

- Branch `main`, HEAD `1da265d`; working tree remains dirty. Preserve the prior CONTENT-005/006 work and the Impeccable 4.11.1 update. No commit, push, deployment or migration was made.
- CONTENT-007 is the only `in_progress` feature. CONTENT-006 is complete. JPN-004 remains pending user review.
- Implemented AC1: lesson activity credits require a well-formed four-skill key that matches a current published DB lesson inside the owner-locked transaction. The runtime handler no longer imports the generated allowlist. Updated owner activity and daily-goal PostgreSQL fixtures.
- PASS V1: lint, typecheck, allowlist unit 1/1, disposable PostgreSQL 193/193 on upgraded and fresh databases, Next-mode flows 5/5. Focused security review: no confirmed issue. No schema change.
- AC2/V2 is pending explicit user approval. Review [decision proposal](../docs/decisions/0007-content-007-progress-paths.md) and [migration rollout/recovery proposal](../docs/migrations/0021-content-007-progress-paths.md). Recommendation: retain `learning_progress` for future resume; retire `exercise_attempts` until trusted server grading can withhold answers from public lesson bodies. Do not write V23 or remove UI/API until approved.
- Feature files: `FE/src/server/progress/lesson-activities.ts`, `FE/tests/server/owner-lesson-activities.test.ts`, `FE/tests/server/owner-daily-goal.test.ts`, `docs/decisions/0007-content-007-progress-paths.md`, `docs/migrations/0021-content-007-progress-paths.md`; evidence/status in `harness/feature_list.json` and `harness/PROGRESS.md`.
- Next action: obtain the user's decision on the two progress paths and migration proposal; then implement only the approved option, run its migration/security verification if applicable, record V2, and finish CONTENT-007.
