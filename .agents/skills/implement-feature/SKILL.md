---
name: implement-feature
description: Implement one authorized T-English backlog feature with scoped context, dependency checks, verification, and evidence. Use for product implementation, not harness-only planning.
---

1. Read root and applicable app instructions, inspect Git status, then run `node harness/feature-context.mjs <FEATURE-ID>`. Use the selected record and direct dependency summaries; read the full backlog only when changing backlog structure.
2. Confirm authorization and unfinished dependencies. Do not implement prerequisites or migrations silently. Keep at most one feature `in_progress`.
3. Select FAST, STANDARD, or STRICT from root policy. Read only documents triggered by the change. STRICT work must include applicable architecture/security/database decisions and any required approval.
4. State a plan proportional to the mode: one-line intent for FAST, concise criteria/test plan for STANDARD, explicit boundaries/negative tests/rollout concerns for STRICT.
5. Implement only the selected feature and meaningful tests. Run focused checks while editing; avoid unrelated refactoring, live Google credentials, and production services.
6. Before handoff, run the feature's required verification and broader checks for affected stacks. STRICT work includes a focused security review. Failed or skipped required checks prevent completion.
7. Record current evidence, status, and blocker facts without duplicating specifications. Update progress/handoff only for a material session, run `node harness/verify.mjs`, and report briefly. Do not commit or push automatically.
