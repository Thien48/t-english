---
name: adaptive-learning
description: Design personalized learning paths in T-English - placement, learner modelling, next-activity recommendation, difficulty adjustment and review prioritization. Use when a feature chooses content per learner or adapts to their performance.
---

# Adaptive learning

Use when the app decides *what this learner should do next*. Adaptation must be explainable, overridable and privacy-respecting.

## Learner model (keep it simple and inspectable)

- **Profile inputs:** goal (general, TOEIC, IELTS, travel, work), target level, available minutes/day, UI language (L1 proxy).
- **Skill estimates:** per skill (listening, reading, grammar, vocabulary, speaking, pronunciation) a level estimate + confidence, updated from scored attempts only.
- **Item memory:** spaced-repetition state per item (see `learning-science`).
- **Error tags:** recurring error categories (articles, -ed endings, /θ/…), from authored distractor tags, not free-text guessing.

Prefer transparent rules or Elo/IRT-style rating (item difficulty vs. learner ability) over opaque models. Every recommendation should be explainable in one sentence shown to the learner ("Because you missed 3 of 4 past-tense items").

## Adaptation loop

1. **Place:** short adaptive placement (see `language-assessment`), or self-selected level with an easy override.
2. **Plan:** daily plan = due reviews first, then the weakest skill's next unit, then the goal track (e.g. TOEIC path), within the time budget.
3. **Adjust:** target ~80–85% success; after 2–3 consecutive misses step down or offer a hint/explanation; after streaks of easy success, skip ahead or offer a challenge.
4. **Remediate:** map error tags to micro-lessons (grammar note, minimal-pair drill).
5. **Re-check:** periodic checkpoint before raising the level estimate.

## Guardrails

- The learner can always see why, change level/goal, and pick content manually; adaptation never locks content.
- Cold start: use profile + placement; do not infer level from UI language.
- Avoid filter bubbles: keep a share of review of mastered material and of other skills.
- No sensitive inference (age, ethnicity, ability) and no data sharing with providers.

## Project constraints

- Personalization that persists data requires an approved feature: owner-scoped tables, `zod`-validated handlers in `FE/src/server/`, forward-only Flyway migration, User A vs User B tests.
- Guest mode (`/guest`) has no identity: adapt only in-memory there.
- Existing goal-specific scheduling lives in `FE/src/features/toeic-path/`; extend rather than duplicate it.
