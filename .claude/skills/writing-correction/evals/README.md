# Release evaluation

Run from the repository root: `node harness/eval-writing-correction.mjs` (model calls, on the owner's subscription).

Pass rule, fixed before the first run:

- **Trigger** (`trigger.jsonl`, one run per prompt): precision and recall each at least 0.9.
- **Outcome** (the 34 development cases, one run each, same user prompt in both arms): the arm with the skill passes strictly more cases than the arm without it. A tie is not a pass.
- A call with no answer is unscored; a run with unscored calls is not complete.

Both arms run in a temporary folder that holds only the skill (or nothing), with no user settings, memory or MCP servers.

## Second outcome set

`outcome-hard.jsonl` (30 cases) was written after the first run showed the development cases at the ceiling (34/34 without the skill). Same prompt and same rule: the arm with the skill must pass strictly more cases. Run once: `node harness/eval-writing-correction.mjs outcome hard`. Cases and gold answers are not edited after that run; the first result stays on record.

## Release set for 1.1.0

`outcome-v2.jsonl` (30 cases) was written on 2026-12-25 and has not been run. Rule, fixed before the run: the arm with the skill
passes strictly more cases than the arm without it, one run each, all calls scored. The owner reviews the gold answers first; the
file's SHA-256 is recorded here before the run and it is not edited afterwards. Earlier results stay on record. Run once:
`node harness/eval-writing-correction.mjs outcome v2`.

Gold reviewed case by case on 2026-12-25, before any run: one change (`hold-84`, "a fresh fish" is not an error). Frozen SHA-256:
`94cfd98aa11fc9a1bf1983679b4b1b175c4fdd9800e2660874e1cc632a5d016f`.

## Release evaluation for 1.2.0

Written on 2026-12-25, before any run of 1.2.0.

1. Trigger: the 34 prompts unchanged; precision and recall each at least 0.9.
2. Outcome: `outcome-v2.jsonl` unchanged, both arms, one run each; the arm with the skill passes strictly more cases. The set has
   been seen (1.1.0 passed 29/30), so this is a regression check and cannot show that 1.2.0 is better. Fewer than 29 is reported as
   a possible regression.
3. Behaviour: the 8 cases of `behavior.jsonl`, one run each; a case passes only if every listed expectation holds. Written and
   judged by the same agent, without independent review: a smoke check of the new steps, not proof of an improvement.

## Comparison set for 1.2.0 against 1.1.1 (`outcome-v3.jsonl`)

50 new cases of about 90 words each (31 with one to three mistakes, 15 correct, 4 not assessable), written on 2026-12-25 and not
run yet. Three arms, one run each: the current skill, 1.1.1 at commit `38afa34`, and no skill. The owner reviews the gold first;
the file's SHA-256 is recorded here before the run and it is not edited afterwards.

Rules, fixed before the run:

- "1.2.0 is better than 1.1.1" (and, separately, "better than no skill") is claimed only if it passes more cases and a two-sided
  exact sign test on the cases only one of the two passed gives p < 0.05 (for example 6 to 0, 9 to 1, 12 to 3). Otherwise the
  result is "no measurable difference", whatever the totals.
- Unscored calls are left out of the pairs and reported; more than 2 in an arm means the run is not complete.

Run once: `node harness/eval-writing-correction.mjs outcome v3`.

Gold reviewed by the owner on 2026-12-25, before any run: two changes (`hard-02` text gained "to make"; `hard-26` "benefic" became
"beneficial", leaving two mistakes). Frozen SHA-256:
`af1a3bd7bc0599757dfb3e61eb6f4db4a393dae973a823959e9091117275ffe4`.

## Exam writing practice set (v4)

Cases 01–10 contain original IELTS-style responses and 11–20 contain original TOEIC-style responses. Cases 21–50 are copied from v3. The [review sheet](../../../../docs/reviews/ai-008-outcome-v4-gold-review.md) includes the prompts. The corrector receives only the learner response. Check the dataset with `node harness/eval-writing-correction.mjs plan v4`.

## The v3 set on `gpt-6-astra`, effort medium (Codex)

Written on 2026-12-25 before the run: the frozen `outcome-v3.jsonl`, three arms, one run each, same prompt and same two rules as
for the Claude run of v3, with which it shares no result. A skill counts as loaded when Codex reads its `SKILL.md`. One smoke call
on a development sentence came first to check the harness; no case of this set was used.
