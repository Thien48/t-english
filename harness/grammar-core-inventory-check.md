# GRAMMAR-001 — Core Inventory level and order check

- Checked on: 2026-11-30, by the implementing agent (Claude) for GRAMMAR-001-AC1. This is a level/order check against the source, **not** the item-by-item content review (GRAMMAR-001-V3), which is still open.
- Source: British Council – EAQUALS, *A Core Inventory for General English*, Brian North, Angeles Ortega and Susan Sheehan, ISBN 978-086355-653-1, PDF linked from https://www.eaquals.org/resources/the-core-inventory-for-general-english/ (file `EAQUALS_British_Council_Core_Curriculum_April2011.pdf`). The summary chart on page 6 of the PDF (grammar by level, A1/A2/B1 columns) was read from the text layer. The 2015 second edition was not reachable; the two teachingenglish.org.uk links returned 404.
- Data: `FE/src/features/grammar/points-a1.ts`, `points-a2.ts` (`coreInventory` on each point quotes the wording below).

## Points, levels and the Core Inventory wording

| Unit | Point | App level | Core Inventory level and wording | Result |
| --- | --- | --- | --- | --- |
| 1 | To be | A1 | A1 "To be, including question+negatives" | Match |
| 2 | Pronouns, possessive adjectives | A1 | A1 "Pronouns: simple, personal"; "Possessive adjectives" | Match |
| 3 | Present simple | A1 | A1 "Present simple" | Match |
| 4 | There is / are | A1 | A1 "There is/are" | Match |
| 5 | Can / can't | A1 | A1 "Modals: can/can't/could/couldn't" | Match |
| 6 | A / an / the, plurals | A1 | A2 "Articles – with countable and uncountable nouns"; plurals not listed | **Editorial**: taught at A1 in its simplest form (a/an/the with countable nouns, regular and common irregular plurals) because units 1–5 already need it; the countable/uncountable use is in unit 15 (A2) |
| 7 | Prepositions of place | A1 | A1 "Prepositions of place" | Match |
| 8 | In / on / at for time | A1 | A1 "Prepositions of time, including in/on/at"; A2 "Prepositions of time: on/in/at" | Match |
| 9 | Present continuous | A1 | A1 "Present continuous" | Match |
| 10 | Adverbs of frequency | A1 | A1 and A2 "Adverbs of frequency" | Match |
| 11 | Like / love / hate + -ing | A1 | A1 "Verb + ing: like/hate/love" | Match |
| 12 | Imperatives | A1 | A1 "Imperatives (+/-)" | Match |
| 13 | Was / were | A1 | A1 "Past simple of “to be”" | Match |
| 14 | Past simple (regular, irregular) | A2 | A1 "Past Simple"; A2 "Past simple" | Match (A2 adds irregular range) |
| 15 | Countable/uncountable, some/any, much/many | A2 | A1 "How much/how many and very common uncountable nouns"; A2 "Countables and Uncountables: much/many" | Match; some/any not named separately |
| 16 | And, but, because, so | A2 | A1 "Connecting words, and, but, because"; "so" not listed at A1–B1 | **Editorial**: so added with because as its result pair |
| 17 | Going to | A2 | A1 and A2 "Going to" | Match |
| 18 | Comparatives | A2 | A1 "Comparatives and superlatives"; A2 "Adjectives – comparative, – use of than and definite article" | Match |
| 19 | Superlatives | A2 | A2 "Adjectives – superlative – use of definite article" | Match |
| 20 | Possessive 's / s' | A2 | A1 "Possessive s"; A2 "Possessives – use of ‘s, s’" | Match |
| 21 | Have to / don't have to / must | A2 | A2 "Modals – have to"; B1 "Modals: must/have to" | Match for have to; must is introduced lightly and revisited at B1 (GRAMMAR-002) |
| 22 | Should | A2 | A2 "Modals – should" | Match |
| 23 | Will and going to | A2 | A2 "Future Time (will and going to)" | Match |
| 24 | Past continuous | A2 | A2 "Past continuous" | Match |
| 25 | Present perfect | A2 | A2 "Present perfect" | Match |
| 26 | Zero and first conditional | A2 | A2 "Zero and 1st conditional" | Match |

## Changes from the plan table (harness/english-path-plan.md, stage 1C)

- **Removed** from GRAMMAR-001 because they are above A2 in the inventory: passive (B1 "Simple passive") and defining relative clauses (B2 "Relative clauses"). Word forms (-tion/-ment/-ive/-ly) are not a Core Inventory grammar item. These belong to GRAMMAR-002.
- **Added** A1–A2 inventory items the plan did not list: pronouns and possessive adjectives, imperatives, like/love/hate + -ing, possessive 's, past continuous.
- Order follows the inventory: every A1 point comes before every A2 point (checked by `tests/unit/grammar-content.test.ts`).

## Review

- GRAMMAR-001-V3: the project owner approved all 208 items, answer keys, explanations and this level check on 2026-11-30; no issues were reported. The approval was given as a whole, not as a recorded per-item walkthrough. Items carry `{ status: "reviewed", reviewer: "Project owner", reviewedOn: "2026-11-30" }` and all 26 grammar lessons are published. Any new or edited drill must return to `draft` until it is reviewed again.
