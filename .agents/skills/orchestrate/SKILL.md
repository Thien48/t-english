---
name: orchestrate
description: Coordinate T-English work across Codex and Claude Code - split a task, pick the agent, respect this machine's limits and the daily token budget. Use when the user asks to điều phối / chia việc / giao việc cho Codex và Claude, or to run both AIs on a feature.
---

# Orchestrate (điều phối Codex + Claude)

The session you are in is the coordinator (Claude or Codex). It plans, sends slices to workers with `harness/dispatch.mjs`, checks their output, runs heavy checks and owns `harness/`. All AGENTS.md rules apply; asking for orchestration is the explicit request for a writing worker, not for commit, push or migrations.

## 1. Look first

`node harness/dispatch.mjs status` prints the machine profile, the agent limit, today's tokens and running workers. Follow those numbers.

## 2. Decide how much help is worth it

A worker re-reads the repository from zero, so each one costs tokens before doing anything.

| Task | Workers |
| --- | --- |
| FAST: small, local fix | none; do it yourself |
| STANDARD: one slice | 1 writer, then at most 1 review by the other model |
| STANDARD: broad or unclear | 1 research (read-only), then 1 writer, then 1 review |
| STRICT: auth, sessions, personal data, migrations | you write; 1 review by the other model |

Use two workers at once only when their work is independent (for example research beside writing). There is one writer per working tree.

## 3. Who gets what

`--agent auto` sends implement/verify to Codex and research to Claude, moves work to whichever has far more budget left, and sends a review to the model that did not write (`--writer`). Override it when the user says so or one agent failed the same slice.

## 4. Send a task

Write the prompt to a file under `tmp/dispatch/`, self-contained: feature ID, the slice or question, allowed files, criteria, focused checks, report format. Do not paste file contents or secrets; name paths.

```
node harness/dispatch.mjs run --role implement --mode STANDARD --feature <ID> --task tmp/dispatch/<name>.md
node harness/dispatch.mjs run --role review --writer codex --task tmp/dispatch/<name>-review.md
```

`--dry-run` shows the chosen agent and command without spending tokens. Run long workers in the background.

Run `implement` only when `git status` shows nothing you cannot tell apart from the worker's changes: note the changed files before, and compare `git diff` after. Workers edit the current tree, including uncommitted work.

## 5. Accept the result

Read the diff, run the affected checks yourself (heavy checks one at a time, following the profile's `e2e` line), and report to the user which agent did what, what was verified, what was skipped and the tokens used. A worker's claim is not evidence.

## Two machines

The Mac and the PC do not share a working tree, ledger or budget. Work on one feature on one machine at a time; moving it needs a commit on a `wip/` branch, which needs the user's authorization. Prefer the PC for long checks the user asks for, and the Mac for editing and focused checks. The PC's GPU does not matter: both agents run their models in the cloud.
