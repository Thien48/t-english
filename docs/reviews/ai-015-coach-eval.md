# AI-015: writing coach, three prompts

2026-12-24T16:19:22.317Z, claude-sonnet-5-6, effort low, claude CLI, 3 runs per case, 4 calls at a time.

Fixed before the run: one prompt is called clearly better at finding the level only if it is exact in at least 5 more of its 36 answers, spread over at least 2 cases. Smaller gaps are reported as no clear difference.

| | A (short) | B (guidance) | C (examples) |
|---|---|---|---|
| no answer (call failed) | 0 | 0 | 0 |
| valid four-part answer | 36/36 | 36/36 | 36/36 |
| JSON only, no fence | 36/36 | 36/36 | 36/36 |
| level exact | 25/36 | 29/36 | 24/36 |
| level exact or one off | 36/36 | 36/36 | 36/36 |
| too low / too high | 0 / 11 | 0 / 7 | 0 / 12 |
| planted mistakes found | 45/45 | 45/45 | 45/45 |
| extra corrections, texts with mistakes | 0 | 0 | 0 |
| correct texts left alone | 21/21 | 21/21 | 21/21 |
| part 3 changes only the listed mistakes | 36/36 | 36/36 | 36/36 |
| part 4 aims one level up | 36/36 | 36/36 | 36/36 |
| part 4 lessons are in its text | 36/36 | 36/36 | 36/36 |
| output tokens, mean | 1169 | 1257 | 1059 |
| seconds, median | 7.6 | 8.0 | 7.4 |
| nominal cost, USD | 0.44 | 0.48 | 0.41 |

Levels given, by run

| | A (short) | B (guidance) | C (examples) |
|---|---|---|---|
| coach-01: A1 | A1, A1, A1 | A1, A1, A1 | A1, A1, A1 |
| coach-02: A1 | A1, A1, A1 | A1, A1, A1 | A1, A1, A1 |
| coach-03: A2 | A2, A2, A2 | A2, A2, A2 | A2, A2, A2 |
| coach-04: A2 | A2, A2, A2 | A2, A2, A2 | A2, A2, A2 |
| coach-05: B1 | B1, B1, B1 | B1, B1, B1 | B1, B1, B1 |
| coach-06: B1 | B1, B1, B1 | B1, B1, B1 | B1, B1, B1 |
| coach-07: B2 | B2, C1, C1 | C1, B2, B2 | C1, C1, C1 |
| coach-08: B2 | C1, C1, C1 | C1, C1, C1 | C1, C1, C1 |
| coach-09: C1 | C2, C2, C2 | C2, C2, C2 | C2, C2, C2 |
| coach-10: C1 | C2, C2, C2 | C1, C1, C1 | C2, C2, C2 |
| coach-11: C2 | C2, C2, C2 | C2, C2, C2 | C2, C2, C2 |
| coach-12: C2 | C2, C2, C2 | C2, C2, C2 | C2, C2, C2 |

Limits: 12 texts written by an AI, with levels proposed by an AI and approved by the owner, not marked by examiners. Higher-level texts are also longer. Whether explanations are good and whether part 4 really reads one level higher is not measured here.

## Result against the rule fixed before the run

- C (examples) against A (short): 24 and 25 of 36. No clear difference; the examples did not help the level.
- B (guidance) against A: 29 and 25. No clear difference (4, below 5).
- B against C: 29 and 24, over coach-07 and coach-10. Clearly better by the rule, at its minimum.
- Every wrong level is one step too high, at B2 or C1. coach-08 and coach-09 were placed too high in all 18 answers, so the approved label may be low; the levels are not changed after the run.
- All structural checks and mistake counts are at the maximum for all three, so they do not separate the prompts.

## Seen when reading the answers afterwards (exploratory, not planned before the run)

- Style: the examples write quoted words without quotation marks, which no instruction mentions. Notes that contain quotation marks: A 179/186, B 183/187, C 12/188.
- Length: mean explanation 128 (A), 135 (B) and 104 (C) characters.
- New facts in part 4, coach-02 only: A and C added a reason the learner never gave (the room is quiet, or a place to relax) in 3 of 3 answers each, B in 0 of 3. Only B says to add no new facts. Other cases were not counted.
