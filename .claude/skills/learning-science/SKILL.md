---
name: learning-science
description: Apply evidence-based learning and memory principles (spaced repetition, retrieval practice, interleaving, cognitive load, motivation) when designing review flows, flashcards, quizzes, session length, streaks or feedback in T-English.
---

# Learning science

Use when a feature affects *how* something is remembered: review scheduling, practice order, session size, feedback timing, gamification.

## Principles and how to apply them

| Principle | Evidence | Apply as |
|---|---|---|
| Retrieval practice (testing effect) | Recall beats re-reading | Prompt first, reveal after; flashcards show the cue side, quizzes before summaries |
| Spacing | Distributed review beats massed | Expanding intervals (e.g. 1d, 3d, 7d, 16d, 35d) or SM-2/FSRS-style scheduling |
| Interleaving | Mixing similar items improves discrimination | Mix tenses / minimal pairs in review sets after initial blocked practice |
| Desirable difficulty | ~85% success keeps effort productive | Adjust item difficulty or hints toward that band |
| Cognitive load | Working memory is small | 5–10 new items per session, one new concept per screen, no redundant text+audio unless for listening |
| Dual coding | Words + images/sounds aid recall | IPA + audio + example sentence with each word |
| Elaboration / generation | Producing beats recognizing | Typed answers and sentence production after MCQ recognition |
| Feedback | Immediate for novices, explanatory | Show correct answer + reason; allow retry; delay full score to end of set |
| Metacognition | Learners misjudge mastery | Use self-rating (Again/Hard/Good/Easy) *with* objective checks |

## Spaced repetition minimal model

Per (user, item): `due_at`, `interval_days`, `ease`, `reps`, `lapses`. Again → reset interval, lapses+1, ease−0.2 (floor 1.3); Good → interval × ease; Easy → interval × ease × 1.3. Cap new cards per day; review due cards before new ones. Prefer FSRS if a proper implementation is approved.

## Motivation without manipulation

- Streaks and goals reward consistency, but never punish (offer freezes / grace), never use dark patterns, and are opt-in to notifications.
- Show progress as competence ("you can now…") rather than only points.

## Project constraints

- Current practice (VOCAB-001, VOCAB-004, reading/listening checks) is explicitly **session-only**: no mastery, schedule or streak writes. Adding persistence needs an approved Harness feature with migration plan, owner-scoped data and User A/B tests.
- Pair with `adaptive-learning` for personalization and `vocabulary-acquisition` for word-specific design.
