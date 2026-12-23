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
