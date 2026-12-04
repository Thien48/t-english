# GRAMMAR-002 — Core Inventory level and order check (B1–B2)

- Checked on: 2026-12-02, by the implementing agent (Claude) for GRAMMAR-002-AC1. This is a level/order check against the source, **not** the item-by-item content review (GRAMMAR-002-V3), which is still open.
- Source: British Council – EAQUALS, *A Core Inventory for General English* (2011 PDF, `EAQUALS_British_Council_Core_Curriculum_April2011.pdf`, linked from https://www.eaquals.org/resources/the-core-inventory-for-general-english/). The text was extracted with `pdftotext -layout`. The summary chart on page 6 lists grammar by level in columns (A1, A2, B1, B2, C1); the detailed pages list numbered items with examples. Because the chart is a multi-column layout, a column assignment was cross-checked against the numbered detail pages where possible. The 2015 second edition and the 2018 posters were not read.
- Data: `FE/src/features/grammar/points-b1a.ts`, `points-b1b.ts`, `points-b2a.ts`, `points-b2b.ts` (`coreInventory` on each point quotes the wording below).

## Points, levels and the Core Inventory wording

| Unit | Point | App level | Core Inventory level and wording | Result |
| --- | --- | --- | --- | --- |
| 29 | Present perfect or past simple | B1 | B1 "Present perfect/past simple" | Match |
| 30 | Present perfect continuous | B1 | B1 "Present perfect continuous" | Match |
| 31 | Past perfect | B1 | B1 "Past perfect" | Match |
| 32 | Used to and would for past habits | B1 | B1 "Used to"; "Would expressing habit in the past" (the chart also lists the would item at B2) | Match |
| 33 | Predictions and the future continuous | B1 | B1 "Will and going to, for prediction"; "Future continuous" | Match |
| 34 | Second and third conditionals | B1 | B1 "Conditionals, 2nd and 3rd" | Match |
| 35 | The simple passive | B1 | B1 "Simple passive" | Match |
| 36 | Reported speech: statements and questions | B1 | B1 "Reported speech (range of tenses)" | Match |
| 37 | Deduction: must, can't, might | B1 | B1 "Modals - must/can't deduction"; "Modals - might, may, will, probably" | Match |
| 38 | Should have, might have, could have | B1 | B1 "Modals - should have/might have/etc" | Match |
| 39 | Must, have to, ought to, need to | B1 | B1 "Modals: must/have to"; detail pages also list "Ought to" and "Need to" | Match |
| 40 | Question tags | B1 | B1 "Complex question tags" | Match |
| 41 | Mixed conditionals | B2 | B2 "Mixed conditionals" | Match |
| 42 | Wish and if only | B2 | B2 "Wish"; the chart lists "Wish/if only regrets" at C1 | **Partial**: wish with the past simple and past perfect is taught at B2 with the Core Inventory item "Wish"; if only and regret forms sit at C1 in the chart. Kept at B2 because TOEIC and IELTS B2 texts use them |
| 43 | Passives in every tense and with modals | B2 | B2 "Passives"; the chart lists "Passive forms, all" at C1 | **Partial**: general passives at B2, the full set of forms is C1; the common forms (continuous, perfect, future, modal) are taught here. The detail page for "All passive forms" could not be placed on a level with certainty from the text extraction |
| 44 | Defining and non-defining relative clauses | B2 | B2 "Relative clauses" | Match |
| 45 | Future perfect and future perfect continuous | B2 | B2 "Future perfect"; "Future perfect continuous" | Match |
| 46 | Narrative tenses | B2 | B2 "Narrative tenses"; "Past perfect continuous" | Match |
| 47 | Must have, can't have, needn't have | B2 | B2 "Modals - can't have, needn't have"; "Modals of deduction and speculation" | Match |
| 48 | Reporting verbs | B2 | B2 "Reported speech"; reporting-verb patterns are not listed separately | **Editorial extension** of the B2 reported-speech item |
| 49 | Gerund or infinitive | B2 | Not a separate item above A2 ("Gerunds"; "Verb + ing/infinitive: like/want") | **Editorial**: named in the GRAMMAR-002 acceptance criteria and needed for TOEIC Part 5 |
| 50 | Linking ideas: contrast, cause and result | B2 | B1 and B2 "Connecting words expressing cause and effect, contrast etc."; the B2 detail page adds "Linkers: sequential - past time (subsequently)" | Match |
| 51 | Participle clauses | B2 | Not listed | **Editorial**: common in B2 reading texts and TOEIC Part 5/6 |
| 52 | Nominalisation for formal writing | B2 | Not listed | **Editorial**: a formal-writing skill for IELTS Task 1 and 2 |

## Not covered in this feature

Core Inventory B1–B2 items that are not in these 24 points: extended phrasal verbs, past tense responses, a broader range of intensifiers (too, enough), comparatives with modifiers, and articles with abstract nouns. They can become further points; the validator and drill engine already support them.

## Review

- GRAMMAR-002-V3 is open. Every GRAMMAR-002 drill (240) carries `{ status: "draft" }` and all 24 lessons are unpublished (`published: false`) until the owner reviews them; the library shows a "Draft: waiting for teacher review" badge on each point. When the owner approves, replace `grammarDraft` in the four points files with `grammarReview` (or a new record that names the reviewer and date) and update the unit tests that pin the draft status.
- The editorial points (49, 51, 52, and the reporting-verbs extension in 48) are labelled "Editorial" in `coreInventory.wording`; `tests/unit/grammar-phase2-content.test.ts` pins that list.
