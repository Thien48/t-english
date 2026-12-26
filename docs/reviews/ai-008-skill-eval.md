# AI-008: writing-correction 1.0.0, release evaluation (2026-12-23)

Module G2 (Skill). Model `claude-sonnet-5-6`, effort `low`, Claude Code 2.1.357 on Windows, one run per prompt. Raw rows: the two `ai-008-*.json` files beside this one.

**Result: mixed.** Trigger passes. Outcome does not beat the baseline on the development cases (33 vs 34) and does on a second, harder set (28 vs 25). AI-008-AC2 as written (development cases, no worse than without the skill) is still not met.

| Trigger (24 prompts) | Value | Rule |
|---|---|---|
| Precision | 1.00 | ≥ 0.9 |
| Recall | 0.917 (11 of 12; missed `t6`, "is this sentence grammatical?" asked in Vietnamese) | ≥ 0.9 |

| Outcome (34 development cases) | With skill | Without skill |
|---|---|---|
| Passed | 33 | 34 |
| Valid answers | 33 | 34 |
| Nominal cost, USD | 1.85 | 1.00 |

The one failure with the skill is `dev-09`: a shell call was denied and the reply was not plain JSON.

Reading: the baseline is already at the ceiling, so these cases cannot show an improvement. The baseline prompt also states the JSON shapes and names, which is most of what a format check needs. The skill adds cost (about 1.9×) and a checked answer, not a measured gain.

Limits: one run per prompt; `dev-01` and `dev-02` were used to fix the skill before this run (the script was denied and JSON-only requests got prose); not repeated on the holdout.

## Second outcome set (30 cases, `evals/outcome-hard.jsonl`)

Written after the first result, with gold answers and the rule (strictly more passes) fixed before the run; SHA-256 `fcf3807d…b2ff`. Skill unchanged at 1.0.0. Gold answers are not independently reviewed.

| | With skill | Without skill |
|---|---|---|
| Passed | 28 / 30 | 25 / 30 |
| Valid answers | 30 | 29 |
| Skill loaded | 23 | 0 |
| Nominal cost, USD | 1.51 | 0.89 |

The difference is three cases: `dev-62` (one of three mistakes missed without the skill), `dev-66` (a needless correction), `dev-72` (answer rejected by the schema). Both arms failed `dev-61` and `dev-79` with one extra correction each. One run per case, so a three-case difference is a small margin. In 7 runs the skill did not load for this prompt, although the trigger set passed.

## Three-tier loading trace (S02)

1. Metadata: the session's `init` event lists `writing-correction`; only name and description are in context.
2. Body: the `Skill` tool call loads `SKILL.md` (3.2 kB, under the 500-line limit).
3. Reference: a `Read` of `references/correction-rules.md` (1.8 kB), then `Write` of two files and one `Bash` call to `validate.mjs`, whose source never enters context.

## Version 1.1.0 (2026-12-25, release evaluation)

`claude-sonnet-5-6`, effort `low`, Claude Code 2.1.112 on macOS, one run per prompt. 1.1.0 changes the description and one sentence
of workflow step 4.

### Trigger and confusion matrix (34 prompts, `english-grammar` and `language-assessment` installed beside the skill)

Description before (1.0.0): "Correct a learner's own English writing … Use when asked to correct, check or give feedback on a
sentence, paragraph or answer a learner wrote …". After (1.1.0): third person, adds "proofread" and "whether one sentence is right or
grammatical" with a Vietnamese example, and excludes "designing tests or lessons".

| Intended → loaded | 1.0.0 | 1.1.0 |
|---|---|---|
| writing-correction → writing-correction | 12/12 | 12/12 |
| english-grammar → english-grammar | 6/6 | 6/6 |
| language-assessment → language-assessment | 5/6 (1 to english-grammar) | 6/6 |
| none of the three → none | 10/10 | 10/10 |

writing-correction precision and recall: 1.00 and 1.00 for both. 1.0.0 matched `t6` this time, so no recall gain is shown; the only
difference is one prompt between the two sibling skills. Raw: `ai-008-trigger-2026-12-25T09-41-35-567Z.json` (1.1.0),
`ai-008-trigger-previous-2026-12-25T09-43-16-341Z.json` (1.0.0).

### Validate-and-fix loop under injected faults

The validator was broken on purpose, in the temporary copy only. All attempts are kept.

| Trace file (`ai-008-traces-2026-12-25T…`) | Fault | Result |
|---|---|---|
| `09-45-35` converges | first draft rejected | fixed, second run `ok` |
| `09-45-35` cap, first attempt | always reject, fault visible in the script | stopped after 2 runs; the agent read the script and chained `cat` and `grep` |
| `09-46-27` cap | always reject, one code | stopped after 2 runs after reading the validator source |
| `09-46-59` cap | always reject, three codes | stopped after 2 runs; chained `cat` commands over app files |
| `09-47-31` cap, after the step 4 change | always reject, three codes | **3 runs, then stopped**: reason codes reported, draft withheld, no code read |

One run per trace. Claude Code allows read-only shell commands inside the working folder without approval, so the `cat` and `grep`
calls ran; a `cat` outside the folder and `mktemp -d` were refused.

### Outcome on the release set (`outcome-v2.jsonl`, 30 cases)

Rule and set fixed before the run; gold reviewed first (one change, `hold-84`); SHA-256 `94cfd98a…016f`. **Pass.**

| | With skill | Without skill |
|---|---|---|
| Passed | 29 / 30 | 27 / 30 |
| Failed cases | `hold-84` | `hold-82`, `hold-84`, `hold-87` |
| Skill loaded | 24 | 0 |
| Refused shell calls | 7 | 0 |
| Nominal cost, USD | 1.19 | 0.53 |

Raw: `ai-008-outcome-v2-2026-12-25T09-53-26-013Z.json`.

Limits: one run per case, a two-case margin. Both arms failed `hold-84` with one extra correction; the answers are not stored, so it
is not shown which one. If it is "a fresh fish" (removed from the gold in review), the original gold would have passed both arms
there, and the margin would still be two. The skill did not load in 6 of 30 cases. The seven refused calls were in cases that still
passed; the commands are not stored. The 34 development cases, which 1.0.0 lost 33 to 34, were not rerun.

## Version 1.2.0 (2026-12-25, release evaluation)

`claude-sonnet-5-6`, effort `low`, Claude Code 2.1.112 on macOS, one run per prompt. Rules written in `evals/README.md` before
the run. Script unchanged from 1.1.1.

| Check | Result | 1.1.0 |
|---|---|---|
| Trigger, 34 prompts: precision / recall | 1.00 / 1.00 | 1.00 / 1.00 |
| `outcome-v2.jsonl`, with skill | 30 / 30 | 29 / 30 |
| `outcome-v2.jsonl`, without skill | 28 / 30 (failed `hold-82`, `hold-84`) | 27 / 30 |
| Skill loaded in the outcome run | 28 / 30 | 24 / 30 |
| Refused shell calls | 3, all `mktemp -d` | 7 |

**Pass**, and no regression. It does not show that 1.2.0 is better: the set had been seen, and the arm without the skill also
moved by one case with nothing changed. The baseline's extra correction on `hold-84` was "a fresh fish" this time, and on
`hold-82` it was "my family go".

### Behaviour of the new steps (`behavior.jsonl`)

**7 of 8 passed.** Mixed exam requests (`b1` to `b3`), the no-errors sentence, the question about a fragment, JSON-only with a task
question and the A1 pattern behaved as listed. `b5` failed as written: it expected "good in math" to be corrected, which is
acceptable English, so the expectation was wrong. In that run the first checked draft dropped the second -s error, and the agent
then redrafted it in after `ok`. `b9`, written after seeing `b5` with an unambiguous second error ("many informations"), passed; it
is a follow-up and not part of the 8. Written and judged by the same agent, one run each.

Raw: `ai-008-trigger-2026-12-25T12-55-24-867Z.json`, `ai-008-outcome-v2-2026-12-25T12-56-42-983Z.json`, `ai-008-behavior-2026-12-25T12-58-17-428Z.json`, `ai-008-behavior-2026-12-25T12-59-05-593Z.json`.

### 50 longer cases, three arms (`outcome-v3.jsonl`, 2026-12-25)

About 90 words each; gold reviewed by the owner before the run (two changes); SHA-256 `af1a3bd7…5ffe4`; one run per arm.

| | 1.2.0 | 1.1.1 | No skill |
|---|---|---|---|
| Passed | 50 / 50 | 50 / 50 | 48 / 50 (`hard-10`, `hard-16`) |
| Mistakes found | 47 / 47 | 47 / 47 | 46 / 47 |
| Needless corrections | 0 | 0 | 1 |
| Skill loaded | 48 | 46 | 0 |
| Refused shell calls | 10 | 11 | 0 |
| Nominal cost, USD | 2.36 | 2.29 | 0.91 |

**No measurable difference** by the rule fixed before the run: 1.2.0 against 1.1.1, no case differs (p = 1); against no skill, 2 to 0
(p = 0.5). The baseline missed "swimmed" in `hard-10` and changed a correct "position in a logistics firm" in `hard-16`.

Reading: `claude-sonnet-5-6` is at the ceiling of this scorer with or without longer texts, so more cases of the same kind cannot
show an improvement. The scorer does not judge explanations, task notes or which errors are chosen when there are more than three,
which is what 1.2.0 changed. Most refused calls in the skill arms were `mktemp -d` or `echo $TMPDIR`: the skill asks for the
session's temporary folder without saying how to find it.

Raw: `ai-008-outcome-v3-2026-12-25T13-14-05-813Z.json`.

### The v3 set on `gpt-6-astra`, effort medium (2026-12-25, not complete)

Through `codex exec`, rules written in `evals/README.md` before the run. The ChatGPT plan's usage limit was reached during the
run (resets 2026-12-26 00:51), so **no comparison is made**.

| | 1.2.0 | 1.1.1 | No skill |
|---|---|---|---|
| Scored | 50 / 50 | 12 / 50 (`hard-01` to `hard-12`) | 0 / 50 |
| Passed of scored | 50 | 12 | none |

For 1.2.0 alone: 47 of 47 mistakes found, no needless correction, skill loaded in 48. No command read the repository or a case file.
Skill files at the run (SHA-256 prefix): `SKILL.md` `7a01eb43b569`, `correction-rules.md` `95d5a8948a68`, set `af1a3bd7bc05`.

Raw: `ai-008-outcome-v3-gpt-6-astra-2026-12-25T13-29-52-435Z.json`. To finish, calling only the unanswered cases:
`EVAL_AGENT=codex EVAL_RESUME=docs/reviews/<that file> CODEX_BIN=<codex> node harness/eval-writing-correction.mjs outcome v3`.
