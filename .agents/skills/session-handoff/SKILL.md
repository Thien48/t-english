---
name: session-handoff
description: Record a short T-English restart point with current Git state, results, blockers, and next action.
---

1. Read root instructions, current handoff, Git status/diff, and the active feature through `node harness/feature-context.mjs <FEATURE-ID>`. Read prior progress entries only when needed to avoid misreporting history.
2. Preserve existing changes. Record only results produced this session; redact credentials and tokens.
3. Update feature evidence/status only when supported. Append one concise progress entry for material work.
4. Replace `harness/session-handoff.md` with short factual bullets: date, branch/HEAD and dirty files, authorized/active scope, completed work, current verification, blockers, and next action. Link to detailed sources instead of copying specifications.
5. Run `node harness/verify.mjs`. Report the handoff path and unresolved work; do not commit, reset, stash, or discard changes.
