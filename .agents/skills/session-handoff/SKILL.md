---
name: session-handoff
description: Record a T-English session restart point with Git state, completed work, verification results, blockers, and next actions. Use at a work-session boundary.
---

1. Read root `AGENTS.md`, current feature state, progress, and handoff. Inspect Git status and diff; distinguish existing user changes from this session's edits. Do not commit, reset, stash, or discard changes.
2. Record actual completed work and exact check results, including skipped checks and reasons. Never carry a prior session's test result forward as a new run. Redact credentials and tokens.
3. Update `harness/feature_list.json` only when new evidence supports the status change; follow `docs/verification.md`. Keep feature details there instead of duplicating them in both Markdown files.
4. Append a concise dated session entry to `harness/PROGRESS.md`. Replace `harness/session-handoff.md` with the current branch/base revision, dirty-file summary, authorized scope, active feature or none, blockers/open decisions, verification evidence, and next concrete action.
5. Run `node harness/verify.mjs` and report the handoff path and any unresolved work. Distinguish implementation complete, verification incomplete, and externally blocked states.
