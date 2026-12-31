# Semantic review for Vietnamese AI Engineering content

This is a separate gate from JSON shape, punctuation, option-length, unit and browser tests. Use the [Vietnamese technical authoring skill](../../vietnamese-technical-authoring/SKILL.md) first.

## Independent review rubric

For the actual learner-facing text, review five dimensions independently; every applicable dimension must pass. Do not average away a serious defect.

| Gate | Passing condition |
| --- | --- |
| language | Natural, unambiguous Vietnamese with complete actions/subjects. Technical English is intentional and consistent. No literal translation or confusing abbreviations. |
| context | Situation, actors, prerequisites and scope are explicit; the reader need not guess a missing condition to decide. |
| correctness | Claim follows the maintained lesson/source and preserves qualifiers, version, numeric values, negation, permissions and ownership. For quiz, exactly one defensible answer under stated assumptions. |
| explanation | Each chosen option has a specific reason; the key and notes align. For theory, why, mechanism, example and limits agree rather than only naming keywords. |
| pedagogy | Clear causal sequence, concrete examples, plausible distractors and no new cues from option length or wording. |

## Process and artifacts

From `FE`:

1. `node scripts/check-ai-handbook-semantic.mjs` scans all 57 theory entries and 570 quizzes for known awkward patterns. It reports `semanticStatus: review_required` even with zero hits. Never present this as semantic acceptance.
2. `node scripts/check-ai-handbook-semantic.mjs --topic G4/7 --packet > /tmp/semantic-packet.json` exports a blinded lesson and its 10 questions with source scope. Review all changed items (or explicitly narrow the pilot), solve questions without gold, record 0-based choice and ambiguities. Never judge just by string similarity to the intended answer.
3. After blind solving, run the same command with `--reveal`; compare expected key and option notes, check explanations and source reasoning. Verify new/version-sensitive facts against primary sources rather than the author's confidence. Mark a source gap or unresolved ambiguity `incomplete`, not pass. Correct defects then recompile and re-review changed content.
4. Record the review receipt as JSON. Its hash includes candidate, source scope and gold: edits invalidate old receipts. Example field structure (not a valid review):

```json
{
  "reviewer": "Independent reviewer identifier",
  "items": [{
    "id": "G4/7/q2",
    "hash": "<hash from packet>",
    "verdict": "pass",
    "selectedAnswer": 2,
    "checks": {
      "language": "pass",
      "context": "pass",
      "correctness": "pass",
      "explanation": "pass",
      "pedagogy": "pass"
    },
    "notes": "Specific rationale tied to the printed scenario and its source."
  }]
}
```

For a theory item omit selectedAnswer. `fail` or `incomplete` is valid evidence but blocks acceptance. Use `node scripts/check-ai-handbook-semantic.mjs --topic G4/7 --report /tmp/semantic-report.json`. It rejects missing items, mismatched keys, stale hashes and any non-pass dimension. Scope the command to exactly what was reviewed; omit topic only for full review. A structural receipt does not prove a judge's accuracy.

Calibration: test valid examples and deliberately faulty ones (awkward text that preserves truth, natural text that reverses a condition, two equally valid options, wrong key, mismatched feedback). A competent reviewer distinguishes these. Keep repaired failures as regressions, not unseen holdout. Label coverage and unreviewed items truthfully.

## GitHub tools considered (no new dependencies)

- [Promptfoo model-graded rubric](https://github.com/promptfoo/promptfoo/blob/main/site/docs/configuration/expected-outputs/model-graded/llm-rubric.md): suitable if the team later wants a configured LLM judge over the above dimensions and source references. Explicitly configure grader provider, calibrate and keep content separate from instructions. Do not run a paid or remote judge without authorization.
- [DeepEval G-Eval](https://github.com/confident-ai/deepeval): another rubric-based judging option for Python projects.
- [Vale](https://github.com/vale-cli/vale): prose linting and custom vocabulary patterns, not semantic correctness. The existing Node/TypeScript test stack suffices for the small deterministic layer; no extra package needed.

For natural Vietnamese technical prose use the local Vietnamese technical authoring skill, not a general humanizer or a spelling-only model.
