---
name: language-assessment
description: Design valid, fair English tests and scoring in T-English - placement tests, unit checkpoints, quizzes, item writing, answer matching, rubrics for speaking/writing and honest score reporting. Use whenever an exercise produces a score, a level or a pass/fail.
---

# Language assessment

Use whenever the product makes a judgment about learner performance.

## Principles

- **Validity:** the item measures the stated objective (a listening item must not be solvable from reading the options alone).
- **Reliability:** enough items per skill (≥8–10) before stating a level; one quiz is not a level.
- **Fairness:** no cultural trivia, no L1-specific traps, accessible to keyboard/screen-reader users; audio with transcript after answering.
- **Washback:** tests should encourage the learning we want (production, not option elimination).
- **Transparency:** tell learners what is checked and how ("capitalization and punctuation are ignored").

## Item writing

- MCQ: one stem, one unambiguous key, 2–3 plausible distractors from real errors, similar length/grammar; avoid "all/none of the above" and negatives in stems.
- Gap fill / typed: define accepted answers explicitly (variants, contractions, US/UK spelling). Normalize NFC, case, whitespace, surrounding punctuation; never claim synonym grading you do not do.
- Dictation: compare word order after normalization; report word-level differences.
- Every item has an explanation and, for receptive skills, the evidence (excerpt/timestamp); multiple-choice items also explain each wrong option (`option-feedback`).

## Test types

| Purpose | Design |
|---|---|
| Placement | Adaptive or staged (start A2, branch up/down), 15–25 items across grammar, vocabulary, reading, listening; output a range + confidence |
| Unit checkpoint | Can-do mapped items for that unit only, 10–15 items, pass ≈ 70–80% |
| Formative quiz | Short, immediate feedback, retries allowed, no high-stakes labels |
| Exam simulation | Mirror the real format and timing (see `ielts-toeic-preparation`) and label as an estimate |

## Productive skills

Use analytic rubrics (task achievement, coherence, range/accuracy of grammar and vocabulary, pronunciation/fluency) with CEFR-aligned band descriptors. Automated or AI scoring must disclose its limitations, distinguish provider failure from learner performance, and never present an estimate as an official score.

## Project constraints

- Existing checks are session-only and write no grades/progress; persisting scores needs an approved feature and server-side scoring (client scores are untrusted).
- Feedback includes icon + text, not color alone.
