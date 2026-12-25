# AI-015: writing coach, prompts 4

2026-12-25T07:23:50.438Z, claude-sonnet-5-6, effort low, claude CLI, 3 runs per case, 4 calls at a time.

Follow-up written after the first results were seen: the same cases, so this is tuning and not an independent test. C is copied from the first run.

| | C (examples) | D (5 examples) |
|---|---|---|
| no answer (call failed) | 0 | 0 |
| valid four-part answer | 36/36 | 36/36 |
| JSON only, no fence | 36/36 | 36/36 |
| level exact | 24/36 | 32/36 |
| level exact or one off | 36/36 | 36/36 |
| too low / too high | 0 / 12 | 0 / 4 |
| planted mistakes found | 45/45 | 45/45 |
| extra corrections, texts with mistakes | 0 | 0 |
| correct texts left alone | 21/21 | 21/21 |
| part 3 changes only the listed mistakes | 36/36 | 36/36 |
| part 4 aims one level up | 36/36 | 36/36 |
| part 4 lessons are in its text | 36/36 | 36/36 |
| notes with quotation marks | 12/188 | 2/189 |
| answers with any such note | 3/36 | 2/36 |
| output tokens, mean | 1059 | 1053 |
| seconds, median | 7.4 | 8.3 |
| nominal cost, USD | 0.41 | 0.50 |

Levels given, by run

| | C (examples) | D (5 examples) |
|---|---|---|
| coach-01: A1 | A1, A1, A1 | A1, A1, A1 |
| coach-02: A1 | A1, A1, A1 | A1, A1, A1 |
| coach-03: A2 | A2, A2, A2 | A2, A2, A2 |
| coach-04: A2 | A2, A2, A2 | A2, A2, A2 |
| coach-05: B1 | B1, B1, B1 | B1, B1, B1 |
| coach-06: B1 | B1, B1, B1 | B1, B1, B1 |
| coach-07: B2 | C1, C1, C1 | B2, B2, B2 |
| coach-08: B2 | C1, C1, C1 | C1, C1, C1 |
| coach-09: C1 | C2, C2, C2 | C2, C1, C1 |
| coach-10: C1 | C2, C2, C2 | C1, C1, C1 |
| coach-11: C2 | C2, C2, C2 | C2, C2, C2 |
| coach-12: C2 | C2, C2, C2 | C2, C2, C2 |

Limits: 12 texts written by an AI, with levels proposed by an AI and approved by the owner, not marked by examiners. Higher-level texts are also longer. Whether explanations are good and whether part 4 really reads one level higher is not measured here.

## Reading of this follow-up

- Quotation marks: 12/188 to 2/189 notes. The two left are a grammar formula and a quoted Vietnamese phrase, kinds that no example shows.
- Level exact: 24/36 to 32/36, the change coming from coach-07, coach-09 and coach-10. The C1 and C2 examples were added after seeing that the model rated these too high, on the same cases, so this suggests a cause but does not show the prompt does better on new texts.
