# Hỏi sâu · Advanced scenario quiz

57 topic-specific banks, 10 items each. Content is AI-authored Vietnamese practice based on the existing source-scoped handbook lessons, not official certification questions or empirical test evidence. Numerical cases use hypothetical inputs. Version-specific MCP questions are tied to the revision studied in the handbook, not a new protocol update.

Each `<module>-<topic>.tsv` contains ten rows with nine pipe-separated fields (no embedded pipes):
`Question | Correct answer | Why correct | Distractor 1 | Why wrong | Distractor 2 | Why wrong | Distractor 3 | Why wrong`.

Author a concrete scenario with sufficient decision constraints. Test application, diagnosis, evidence, concurrency, trade-offs and failure handling, not recognition of definitions alone. Provide three plausible alternatives with specific reasons they fail this scenario. Avoid length clues: key not uniquely longest in characters or words, options comparable (max/min characters ≤1.8), and no systematically shortest key. Keep explanations separate from options, not padding. A test can check balance and structure; human learning review still determines difficulty and quality.

From FE: `node scripts/compile-ai-deep-quiz.mjs` regenerates `deep-quiz-bank.json`. It deterministically allocates each answer letter 2–3 times per topic and preserves aligned notes. Run `npm test -- tests/unit/ai-engineering-deep-quiz.test.ts` to verify completeness, key alignment and length distribution. Review source and answer semantics before publication. The UI reveals feedback only after checking the chosen answer.

Before publication, apply [Vietnamese technical authoring](../../../../../.agents/skills/vietnamese-technical-authoring/SKILL.md) and the [semantic review rubric](../../../../../.agents/skills/knowledge-authoring/references/semantic-review.md). The deterministic bank checker does not prove clarity or one defensible answer.
