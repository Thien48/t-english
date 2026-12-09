# COURSE-004 V3 — full TOEIC Listening & Reading form (item review)

Reviewer: _pending (user or named qualified reviewer)_ · Items: 200 · Issues found: _pending_

Original practice form in the public ETS format; people, companies and places are invented. Not official ETS material.

| Part | Items | Source | Notes for the reviewer |
|---|---|---|---|
| 1 Photographs | 1–6 | `FE/src/features/tests/full-toeic-listening.ts` `part1` | Uses existing original illustrations (`photo-scenes.tsx`). Statements are heard, options show (A)–(D) as in the official test. |
| 2 Question–response | 7–31 | `part2` | Three heard responses; distractors use sound-alikes and wrong question words. |
| 3 Conversations | 32–70 | `part3` (13 sets) | Two implied-meaning items (39, 54); three graphic sets (62–70). |
| 4 Talks | 71–100 | `part4` (10 sets) | Two implied-meaning items (85, 93); two graphic sets (95–100). |
| 5 Incomplete sentences | 101–130 | `full-toeic-reading.ts` `part5` | Each item's `evidence` names the rule. |
| 6 Text completion | 131–146 | `part6` (4 texts) | One sentence-insertion item per text (132, 137, 141, 144). |
| 7 Reading | 147–200 | `part7` | 29 single-text items (147–175), two double sets (176–185), three triple sets (186–200). |

Each item stores its key (`answer`, 0 = A) and `evidence` (script or text quote, or the rule). Check per item: one defensible key, no second defensible option, B1 level of the stems and texts, natural business English.

Automated checks (`FE/tests/unit/full-toeic.test.ts`, passing 2026-12-09): part counts 6/25/39/30/30/16/54, numbering 1–200, valid keys and distinct options, Part 2 three options, answer letters spread 15–35 % per section, quoted Part 3/4 evidence present in the script, graphic items have a graphic, Part 6 blanks and Part 7 [1]–[4] markers present.

Known deviations from the paper test: audio is the browser's voice (two voices plus narrator, no accents); the transcript can be opened, as in the other app tests; no scaled score is given.
