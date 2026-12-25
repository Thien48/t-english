# Changelog

## 1.1.1 (2026-12-25)

Script: a Node without `registerHooks` now exits 2 instead of 1; a rejection says `stage` (`input` or `output`); missing arguments print the usage. What is accepted or rejected is unchanged. Checked by the unit test only; the 1.1.0 model evaluation was not rerun.

## 1.1.0 (2026-12-25)

Description: third person, names "is this sentence grammatical" requests (1.0.0 missed `t6`) and excludes test and lesson design. Workflow step 4: no reading or debugging the script, use both fixes (in traces of 2026-12-25 the agent did both). Rules and script are unchanged. Release evaluation: trigger precision and recall 1.00 on 34 prompts; outcome 29/30 with the skill, 27/30 without on `outcome-v2.jsonl` (pass). The development cases were not rerun.

## 1.0.0 (2026-12-23)

First version (AI-008). Rules follow corrector prompt v1. Script runs as one command; JSON-only requests get the JSON only.

Release evaluation: trigger precision 1.00, recall 0.917 (pass); outcome 33/34 with the skill, 34/34 without (not a pass). See `docs/reviews/ai-008-skill-eval.md`.
Harder outcome set (30 cases): 28 with the skill, 25 without (pass).
