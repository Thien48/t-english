
---
name: implement-feature
description: Implement one authorized T-English backlog feature with scoped context, dependency checks, verification, and evidence. Use for product implementation, not harness-only planning.
---

# Implement Feature

1. Read root and applicable app instructions, inspect Git status,
   then run `node harness/feature-context.mjs <FEATURE-ID>`.
   Read the selected feature and direct dependencies.
   Read the full backlog only when changing backlog structure.

2. Confirm authorization, acceptance criteria, and dependencies.
   Do not silently implement prerequisites or migrations.
   Keep at most one active feature per working branch/session.
   Preserve unrelated and uncommitted changes.

3. Select FAST, STANDARD, or STRICT using root policy.
   Read only documents relevant to the change.
   STRICT work must respect approved architecture,
   security/database decisions, and approval requirements.

4. Plan proportionally:
   - FAST: one-line intent and targeted check.
   - STANDARD: concise scope, acceptance criteria, and tests.
   - STRICT: explicit boundaries, security risks,
     negative tests, and rollout concerns.

5. Implement only the selected feature.
   Add meaningful tests.
   Run focused checks during development.
   Do not access production services or live Google credentials.
   Avoid unrelated refactoring and unnecessary dependencies.

6. Verify acceptance criteria individually.
   Run required checks and relevant stack-level verification.
   STRICT work includes a focused security review.
   Record PASS, FAIL, SKIP, or NOT_APPLICABLE.
   Required checks that fail or cannot run block completion.
   Fix feature-caused failures; report unrelated failures
   without expanding scope.

7. Record concise evidence, status, and blockers.
   Update progress/handoff only when materially useful.
   Run `node harness/verify.mjs`.
   Report changed files, verification results,
   remaining risks, and next action.
   Do not commit or push automatically.
