---
name: implement-feature
description: Implement one authorized T-English backlog feature with dependency checks, scoped changes, verification, and recorded evidence. Use for product implementation, not harness-only planning.
---

1. Read the root `AGENTS.md`, applicable application instructions, `harness/session-handoff.md`, and the selected record in `harness/feature_list.json`. Inspect Git status and relevant source. Paths in this workflow are relative to the repository root.
2. Confirm the user's request authorizes this feature. Harness approval alone does not authorize product implementation. Reuse existing authorization; ask only for a missing required decision or approval. Read relevant architecture/API/security documents, not every document by default.
3. Validate dependencies and acceptance criteria. Do not work around unfinished dependencies by implementing them silently. If a prerequisite is missing, explain it and record a concrete blocker; choose another feature only within the user's scope. Keep at most one `in_progress` record.
4. State a short plan mapping changes and tests to criteria. Identify any migration plan or authentication architecture review required before that work. Preserve current APIs unless an explicit contract change is part of scope.
5. Implement the scoped behavior and meaningful tests, including negative ownership/CSRF cases when applicable. Follow the existing frameworks and libraries; avoid unrelated refactoring. Do not use real Google credentials for ordinary tests.
6. Follow `docs/verification.md` and the feature's verification requirements. Run the relevant checks that exist; record missing tooling as skipped with a reason. Review the diff and security implications. Required skipped/failed checks prevent completion.
7. Update feature evidence using the schema documented in `docs/verification.md`. Set `completed` only when all required checks and dependencies pass; otherwise retain `in_progress` or record a concrete `blocked` reason. Update progress and handoff, run `node harness/verify.mjs`, and report results and remaining work. Do not commit or push automatically.
