# Release evaluation

Run from the repository root: `node harness/eval-writing-correction.mjs` (model calls, on the owner's subscription).

Pass rule, fixed before the first run:

- **Trigger** (`trigger.jsonl`, one run per prompt): precision and recall each at least 0.9.
- **Outcome** (the 34 development cases, one run each, same user prompt in both arms): the arm with the skill passes strictly more cases than the arm without it. A tie is not a pass.
- A call with no answer is unscored; a run with unscored calls is not complete.

Both arms run in a temporary folder that holds only the skill (or nothing), with no user settings, memory or MCP servers.

## Second outcome set

`outcome-hard.jsonl` (30 cases) was written after the first run showed the development cases at the ceiling (34/34 without the skill). Same prompt and same rule: the arm with the skill must pass strictly more cases. Run once: `node harness/eval-writing-correction.mjs outcome hard`. Cases and gold answers are not edited after that run; the first result stays on record.
