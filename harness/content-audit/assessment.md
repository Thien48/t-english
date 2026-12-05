# English content assessment and rewrite plan (CONTENT-008)

Reviewer's reading of the machine audit in [report.md](report.md) (raw rows: [findings.json](findings.json)), 2026-12-05. Re-run from FE/: `node scripts/content-audit.mjs --refs ../tmp/english-refs` with LanguageTool running on localhost:8081 (see "Reference setup").

## What was checked, and how far it can be trusted

| Check | Items | Items with high/medium findings | Precision seen in manual sampling |
| --- | ---: | ---: | --- |
| English grammar (LanguageTool 6.6, en-GB) | 15,369 strings | 71 (0.5%) | Good after filtering distractors and quoted forms; remaining false hits are fragments and phone numbers |
| Spelling (en-GB, confirmed by en-US) | – | 45 places | High: almost all are real typos |
| IPA vs WikiPron UK | 6,539 | 153 (2.3%) | Mixed: WikiPron often lists one of several RP forms; "high" rows are mostly real |
| Word level vs CEFR-J | 4,484 | 74 harder than label, 821 easier | Real signal; the bands come from frequency, not CEFR |
| Text level (coverage at the lesson's CEFR) | 193 lessons | 11 | Partly metalanguage in Part 5 explanations |
| Translations (objective checks only) | 12,665 objects | 0 high/medium | Vietnamese/Spanish meaning is not machine-verifiable; see below |
| Exam formats vs ETS handbooks and ielts.org | 35 values | 0 wrong, 6 not filled | Exact |

The audit cannot judge: whether a translation is correct, whether an explanation teaches the right idea, distractor quality, or whether an example sentence is natural beyond grammar. Those need a human reviewer (V2/V3 of each rewrite batch).

## Main problems found

1. **Source word-list text has typos and grammar errors.** 48 definition findings and 17 example findings in `word-sets`, 9 in `unit-words`. Most come from the TSL/NGSL definition files (`stuent`, `somethiing`, `intructions`, `mamal`, `seperates`, `occuring`, `flys`, `a messages`, `their is in the air`, `to your the table`, `with out end`) and some AI-written examples (`eat it everyday`).
2. **IPA errors and inconsistent policy.** Clear errors: *sometimes* /səmˈtaɪmz/ (→ /ˈsʌmtaɪmz/), *anxious* /ˈæŋʃəs/ (→ /ˈæŋkʃəs/), *enable* /eˈneɪbəl/ (→ /ɪˈneɪbəl/), *enroll* /enˈrəʊl/ (→ /ɪnˈrəʊl/), *referral*, *publicity*. Function words in the A1 sets use weak forms (*have* /həv/, *and* /ənd/, *per* /pə/) while the IPA quiz uses strong forms (*at* /æt/). One policy is needed: dictionary (strong) form first, weak form as a note.
3. **Word levels follow frequency, not difficulty.** A1/A2 units contain *equipment, community, environment, employee, contract, profit* (CEFR-J B1–B2), while B2–C2 sets contain *cousin, pen, bowl, concert, vocabulary* (CEFR-J A1–A2). The README already calls the bands "an estimate from frequency".
4. **Lesson level issues.** Some A1 exam readings use B1 words (*delivery, rubbish, bins*), and the A2 reading *repair-cafe* uses unglossed B1/B2 words. *Correction (CONTENT-011, 2026-12-05):* the weekday/date and collocation hits first listed here are false positives. No year is stated, and LanguageTool assumed 2026 (9 October is a Thursday in 2025). *Returned in the drop box* and *What is NOT mentioned about…* are correct.
5. **Grammar explanations quote forms without marking them.** Lines like "I always takes am", "You takes are" and "Decided plan: am going to" read as broken English to learners. Quoting the forms ('I' always takes 'am') fixes both the reading and the false hits. *Done in CONTENT-012 (2026-12-05):* such lines are reworded with the forms in `**bold**` ("With **I**, always use **am**."); the audit masks bold forms before LanguageTool. The two Core Inventory level differences are documented editorial decisions and stay.
6. **Localization gaps.** The TOEIC guide has no Spanish (0/199) and 35 Vietnamese values left in English (lesson titles). Word sets carry Vietnamese only (by design).
7. **Exam formats.** Everything the app states matches the official sources. TOEIC Speaking Q5–10 preparation (3 s, ETS S&W handbook) can now be filled in instead of `null`. *Done in CONTENT-013 (2026-12-05):* filled in; the TOEIC path guide also has Spanish now, and listening/reading/speaking lesson titles there are single English strings (English lessons by design).
8. **Locked content.** 18 findings sit in the human-recorded LibriVox fables (for example *which could soonest strip him*). That is the 1867 text read in the recording, so it is kept.

## Recommendation on "rewrite everything"

The data does not support regenerating all content: 99.5% of English strings pass grammar checks and most items were already approved by the project owner (GRAMMAR-001 V3, GRAMMAR-002 V3, TEST-001, VOCAB-014). Regenerating them would discard reviewed work and bring in new, unreviewed errors. The plan below rewrites everything the audit or the reference data shows to be wrong or off-level, and re-levels the vocabulary from the reference lists. Each batch is its own tracked feature and re-runs this audit as its regression check.

| Batch | Proposed feature | Scope | Size | Notes |
| --- | --- | --- | --- | --- |
| 1 | CONTENT-009 Word data corrections | Fix definition/example typos and grammar in `FE/scripts/word-lists` sources; correct the IPA errors; set the strong-form-first IPA policy; rebuild | ~150 rows | Static data, no DB import |
| 2 | CONTENT-010 CEFR re-levelling of word sets and units | Assign word levels from CEFR-J (fallback: frequency band), move words between sets/units, keep set sizes | ~900 words | Changes set membership and counts; needs the user's approval of the policy first |
| 3 | CONTENT-011 Lesson text corrections | Weekday/date fixes, collocations, A1 exam readings re-levelled or relabelled | ~25 items | Lessons live in the DB: needs `import-lessons` with authorization |
| 4 | CONTENT-012 Grammar explanation wording | Quote forms in explanations, fix fragment rules, review 2 Core Inventory level mismatches | ~60 strings | Static |
| 5 | CONTENT-013 TOEIC guide localization and exam timings | Translate the 35 English-only Vietnamese titles, add Spanish (199) or record that ES falls back, fill TOEIC prep seconds | ~235 strings | Spanish needs a reviewer |
| 6 | CONTENT-014 Review only | Vietnamese/Spanish translation review list for the batches above | 203 VI + 357 ES rows | Human review, per the user's decision; lists in `harness/content-audit/translation-review/` |

## Reference setup (not committed, `tmp/english-refs/`)

- LanguageTool 6.6 desktop/server package (LGPL), run with `java -cp languagetool-server.jar org.languagetool.server.HTTPServer --port 8081` from its folder.
- CMUdict (BSD-style), WikiPron `eng_latn_uk_broad.tsv` / `eng_latn_us_broad.tsv` (data from Wiktionary, CC BY-SA).
- CEFR-J Wordlist 1.5 and Grammar Profile (free for research and commercial use with citation; Tono Laboratory, TUFS) and Octanove C1/C2 1.0 (CC BY-SA 4.0), from github.com/openlanguageprofiles/olp-en-cefrj.
- `exam-facts.json`: values copied from the ETS TOEIC L&R and S&W examinee handbooks (PDF) and the ielts.org Academic format pages, retrieved 2026-12-05.
- Nothing from these sources is bundled into the app by this feature. A batch that copies reference data into the app (for example CEFR-J levels) must add attribution and check the license.
