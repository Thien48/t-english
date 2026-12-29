Feature AI-016 (T-English study agent), read-only STRICT review. Revision 65e9cb3.
Worktree: <worktree> (read files only under this path).

Read in full, because the parent has not summarized them for you:
- FE/src/server/ai/agent/*.ts, FE/src/server/ai/tool-loop.ts, FE/src/server/ai/call.ts, FE/src/server/ai/budget.ts
- FE/src/server/ai/tools/study-tools.ts, FE/src/server/ai/providers/claude-cli.ts
- .claude/hooks/guard.mjs, harness/verify.mjs (changedMigrations), harness/dispatch.mjs (buildArgs)
- FE/tests/unit/ai-agent-*.test.ts
- The latest change: docs/reviews/ai-016-subagent/input.diff

Question: which defects in this revision can break one of these promises?
1. A word is saved only after approval, and never twice, also after a crash and resume.
2. One learner's memory never reaches another learner; credentials are not stored.
3. Every run ends within its turn, cost and time limits.
4. Compaction and the token budget never drop required task data without escalating.
5. guard.mjs denies shell writes to an applied migration when the path is visible in the command, and --checks-only refuses commands that write.

Rules: use only Read, Glob and Grep. Change nothing, run nothing, start no other agent. Do not report limits already written in docs/ai-agent-checklist.md or docs/decisions/0012-ai-016-study-agent.md.

Report at most 8 findings, most severe first, under 700 words in total. For each: ID (F1, F2...), severity, file:line, one exact quoted line of code, the concrete input or sequence that triggers it, the wrong result, and a one-line fix. The parent will reproduce each one with code, so leave out anything you cannot describe as a concrete input. End with the list of files you read and anything you could not check.
