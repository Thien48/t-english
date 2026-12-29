---
name: orchestrate
description: Decide whether to do a T-English feature directly or hand it to Codex or Claude, and with which model and effort level. Use only when the user asks to build a feature, or asks for delegation by name (điều phối / chia việc / giao việc cho Codex và Claude). Do not use for bug fixes, refactors, content, research, reviews, questions, chat or git commands, or when you are a worker started by harness/dispatch.mjs.
---

# Orchestrate (điều phối Codex + Claude khi làm tính năng)

Use this only when the user asks to build a feature or asks for delegation by name; otherwise do the task yourself and start no worker. The session you are in is the coordinator (Claude or Codex). It assesses the task, does it or sends slices to workers with `harness/dispatch.mjs`, checks their output, runs heavy checks and owns `harness/`. Do not ask the user which agent, model or level to use; a choice they state wins. The user gave standing approval for one writing worker at a time. That does not cover commit, push, migrations or starting work they did not ask for.

## 1. Assess the task

Judge from the request and a quick look at the files involved, not a full read. Take the highest level that any line matches.

| Level | Signs | Who does it |
| --- | --- | --- |
| trivial | 1-2 known files, obvious change, or less work than writing the prompt | you, no worker |
| easy | clear pattern to copy, no design choice, low risk | 1 worker |
| normal | several files, some design, new tests | 1 writer, then 1 review by the other model |
| hard | unclear cause, cross-cutting or shared code, architecture, or STRICT mode (auth, sessions, personal data, migrations) | 1 research if unclear, 1 writer, 1 review; for STRICT you write |

A worker re-reads the repository from zero (thousands of tokens before it does anything), so when two levels fit equally, take the lower one. If you already hold the context, writing it yourself is usually cheaper; use a worker for the review.

Tell the user the decision in one line before starting, for example: "Mức normal: Codex viết (gpt-6.2-sol, medium), Claude review."

## 2. Model and effort

`--level easy|normal|hard` picks both from `harness/dispatch.config.json`, the only place that maps levels to models. STRICT always runs as hard. Level a review by the risk of the change, not its size. If a worker fails or its result is wrong, retry once one level higher or with the other agent, then take over yourself.

You cannot change the model of your own session. If it is clearly wrong for a hard task you must write yourself, say so in one line and continue.

## 3. Agent and machine limits

`node harness/dispatch.mjs status` prints the machine profile, agent limit, today's tokens and running workers. Follow those numbers. Run two workers at once only when their work is independent; there is one writer per working tree.

`--agent auto` sends implement to Codex, research and verify to Claude (verify never runs on Codex, which would need write access to the whole tree), moves work to whichever has far more budget left, and sends a review to the model that did not write (`--writer`; name yourself there when you wrote the change).

## 4. Send a task

Write the prompt to a file under `tmp/dispatch/`, self-contained: feature ID, the slice or question, allowed files, criteria, focused checks, report format. Do not paste file contents or secrets; name paths.

```
node harness/dispatch.mjs run --role implement --level normal --mode STANDARD --feature <ID> --task tmp/dispatch/<name>.md
node harness/dispatch.mjs run --role review --level normal --writer codex --task tmp/dispatch/<name>-review.md
```

`--dry-run` shows the chosen agent and command without spending tokens. Run long workers in the background.

Run `implement` only when `git status` shows nothing you cannot tell apart from the worker's changes: note the changed files before, and compare `git diff` after. Workers edit the current tree, including uncommitted work.

## 5. Accept the result

Read the diff, run the affected checks yourself (heavy checks one at a time, following the profile's `e2e` line), and report to the user which agent, model and level did what, what was verified, what was skipped and the tokens used. A worker's claim is not evidence.

## Two machines

The Mac and the PC do not share a working tree, ledger or budget. Work on one feature on one machine at a time; moving it needs a commit on a `wip/` branch, which needs the user's authorization. Prefer the PC for long checks the user asks for, and the Mac for editing and focused checks. The PC's GPU does not matter: both agents run their models in the cloud.
