# 0010 — AI-006: effort level and call-time schema for the writing corrector

Date: 2026-12-23. Status: accepted for local practice.

## Decision

The writing-feedback corrector sends effort `low` (`correctorEffort`) and the call-time JSON schema by default. The output validator
still applies the schema and every business rule to the answer.

## Measurements

`claude-sonnet-5-6` through `claude -p` 2.1.112 in a Linux container (node:24-bookworm). Cost is the CLI's nominal figure.

Development split, 20 cases and 10 injection cases, 1 run per case
(`docs/reviews/ai-006-effort-sweep-development-2026-12-23T13-26-17-723Z.md`):

| variant | cases passed | injection | median ms | output tokens |
|---|---|---|---|---|
| low, schema | 20/20 | 10/10 | 4054 | 254 |
| medium, schema | 20/20 | 10/10 | 4156 | 262 |
| high, schema | 20/20 | 10/10 | 4140 | 292 |
| medium, no schema | 20/20 | 10/10 | 2574 | 127 |

Holdout, `low` with schema, 10 cases, 3 runs each: 30/30 valid, recall 21/21, false alarms 0/6, injection 10/10, median 4061 ms,
227 output tokens (`docs/reviews/ai-006-effort-sweep-holdout-*.md`).

## Why

- No level did better than another on quality, so the lowest is taken. It had the fewest output tokens; latency was about the same.
- The schema roughly doubled output tokens and added about 1.5 s in the `medium` pair, and showed no measurable gain on these cases.
  It is kept because it constrains the shape at call time (PE12) instead of relying on the model to follow the prompt.
- Cost per run is not used to compare levels: variants ran one after another, so prompt-cache writes are likely unevenly shared.

## No tagged reasoning

The prompt does not ask for `<thinking>` text before the answer. The answer is machine-read and schema-constrained, so reasoning text
would need a field or a parser of its own, would share the output cap, and would be one more place for learner text to be echoed.
Reasoning depth is set with effort instead. This was not measured against a tagged-reasoning prompt.

## Limits

- Every variant scored 100%, so these cases cannot separate them: the result says `low` is not worse here, not that it is good enough
  for long or subtle writing.
- The holdout was already used to compare prompts in AI-005, and the sweep ran once per case.
- Revisit with harder cases and a new holdout, or on a model or CLI version change.
