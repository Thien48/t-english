# Word lists for the A1–C2 and TOEIC word sets

Source lists (`source/*.csv`, columns `word,rank,definition`):

| File | List | Authors | License |
| --- | --- | --- | --- |
| `ngsl.csv` | New General Service List 1.2 (2,809 words) | Browne, C., Culligan, B. and Phillips, J. | CC BY-SA 4.0 |
| `nawl.csv` | New Academic Word List 1.2 (957 words) | Browne, C., Culligan, B. and Phillips, J. | CC BY-SA 4.0 |
| `tsl.csv` | TOEIC Service List 1.2 (1,250 words) | Browne, C. and Culligan, B. | CC BY-SA 4.0 |

Downloaded on 2026-11-20 from https://www.newgeneralservicelist.com/ (stats CSV for ranks, the easy-English definition files for definitions). License: https://creativecommons.org/licenses/by-sa/4.0/. The user approved bundling under these terms on 2026-11-20 (VOCAB-011).

Changes made to the source data: lower-cased words, whitespace in definitions normalized, TSL decoded from Latin-1, and definitions written for this project where the source file had none: `email` (NGSL); `e-book`, `résumé`, `café`, `entrée`, `smartphone`, `by-law` (TSL); `headquarters`, `cheer`, `descendent` (NAWL). One typo in the TSL definition of `memo` is corrected in `tsl.csv` itself ("somethng" → "something", 2026-12-04).

Topic files (`topics/*.txt`) group each level into topics and add a short Vietnamese gloss per word. The glosses and groupings are AI-authored and awaiting review. They are derived from the lists above, so they are shared under the same CC BY-SA 4.0 license, as is the generated data in `src/features/word-sets/data/`.

**Levels (CONTENT-010).** A word's level is its CEFR level from `source/cefr-levels.tsv` (see below). Words that table does not list keep the frequency band used before: A1 NGSL 1–500, A2 501–1200, B1 1201–2000, B2 2001–2809, C1 NAWL 1–480, C2 NAWL 481–957 (`cefrBand: true`, shown with *). TOEIC = all of TSL, ordered inside each topic by CEFR level. Oxford 3000/5000 and English Vocabulary Profile data are not used.

IPA (British RP): `source/ipa-britfone.tsv` is the subset of Britfone 3.0.1 (Jose Llarena, MIT License, https://github.com/JoseLlarena/Britfone) covering the word-set words, with the license text in its header. `britfone-ipa.mjs` converts it to the symbols the IPA Lab teaches (/r/, /ʌ/, /e/, /eə/), moves stress marks to the start of the syllable and drops them in one-syllable words. The 266 words Britfone lacks (mostly TOEIC compounds and job titles) are in `source/ipa-extra.tsv`, AI-authored and awaiting review; the app marks them "AI". The British IPA dataset in open-dict-data/ipa-dict was not used because it is GPL 3.0.

Rebuild: `node scripts/build-word-sets.mjs` (`--check` validates only). The build fails if a band word has no topic, a topic word is outside its band, or a word repeats.

## Example sentences (VOCAB-013)

`node scripts/add-word-examples.mjs --source <dir>` adds one Tatoeba sentence per word. Pass `--check` to print coverage without writing. Run it **after** `build-word-sets.mjs`, because that script rewrites the level files without examples.

- **Input.** `<dir>` holds the unpacked per-language exports, which are not committed: `eng_sentences.tsv`, `vie_sentences.tsv` and `eng-vie_links.tsv` from `https://downloads.tatoeba.org/exports/per_language/`.
- **Which sentences qualify.** Plain English sentences of 4–16 words and at most 110 characters, ending with `.`, `?` or `!`. The sentence must contain the word as a whole token, in its exact form or a regular inflection. Sentences with words from a small blocklist (violence, profanity, alcohol and similar) are dropped unless the blocked word is the target itself.
- **Ranking.** A linked Vietnamese translation first, then the exact form, then about 6–12 words, then the lowest id. Within a set, no sentence is used twice.
- **Coverage on 2026-11-25** (export of that day), as words with an example / words with a Vietnamese translation:

  | Level | With example | With Vietnamese |
  | --- | --- | --- |
  | A1 | 500/500 | 498 |
  | A2 | 700/700 | 647 |
  | B1 | 800/800 | 650 |
  | B2 | 809/809 | 533 |
  | C1 | 477/480 | 107 |
  | C2 | 476/477 | 151 |
  | TOEIC | 1238/1250 | 504 |

The helpers live in `word-examples-lib.mjs` and are tested in `tests/unit/word-examples-lib.test.ts`. Licence and attribution are covered in `src/features/word-sets/data/LICENSE.md`.

## Example replacements (VOCAB-014)

A review of every example against its definition found Tatoeba sentences that used another sense of the word or an idiom (for example *it* as "it's raining" instead of a thing already mentioned), sentences whose linked Vietnamese translation was wrong, and a few unsuitable for learners. `example-replacements.txt` replaces them with sentences written for this project, one line per word:

```
level|word|reason|old Tatoeba id or -|English sentence|Vietnamese translation
```

Reasons: `S` other sense or idiom, `V` wrong Vietnamese, `T` unsuitable; a line may combine them (`SV`). Each sentence follows the same shape rules and blocklist as the Tatoeba ones (`lineProblems` in `word-examples-lib.mjs`). `node scripts/apply-word-example-replacements.mjs` writes them into the level files as `{ en, vi, original: true }` (`--check` validates without writing). The word list shows them with the label "written for this app" instead of a Tatoeba link. `add-word-examples.mjs` keeps original sentences, so the rebuild order is `build-word-sets.mjs`, `add-word-examples.mjs --source <dir>`, `apply-word-example-replacements.mjs`.

Coverage on 2026-12-04, as words with an example / with a Vietnamese translation / original sentences:

| Level | With example | With Vietnamese | Original |
| --- | --- | --- | --- |
| A1 | 500/500 | 499 | 231 |
| A2 | 700/700 | 700 | 325 |
| B1 | 800/800 | 800 | 406 |
| B2 | 809/809 | 609 | 230 |
| C1 | 480/480 | 226 | 147 |
| C2 | 477/477 | 260 | 159 |
| TOEIC | 1244/1250 | 712 | 317 |

Words still without an example contain characters or spaces the shape rules do not allow (résumé, café, entrée, ice cream, e-book, by-law). The same review corrected these definitions in the source CSVs: A1 *he*, A2 *software*, C1 *artificial*, *distribution* (was `#NAME?`), and TOEIC *enclose*, *accessory*, *casual*, *quarterly*, *automatic*, *satellite*, *umbrella*, *sharply*. The sentences, translations and definitions were written by an AI assistant and were approved by the project owner on 2026-12-04 (VOCAB-014-V2). They are tested in `tests/unit/word-example-replacements.test.ts`.

## Phase 2 track sets (VOCAB-010)

`node scripts/build-track-word-sets.mjs` (`--check` validates only) builds `src/features/word-sets/data/tracks.json` from `track-sets-toeic.txt` and `track-sets-ielts.txt`: ten sets of 25 words each per track for units 29–38. A line is `word | part of speech | collocation | example [| sense]`. The build fails when a word is not in the TSL (TOEIC) or NGSL B1/B2 (IELTS) data, repeats within a track, when a set does not have 25 words, or when the collocation or example does not use the word. The IPA, English definition and Vietnamese gloss are copied from the existing word-set data. Levels: IELTS keeps the NGSL band (B1 or B2); TOEIC takes the stage 2T target B1 (a TSL word that NGSL bands B2 would stay B2). Licensing is in `src/features/word-sets/data/LICENSE.md`.

## Corrections from the content audit (CONTENT-009)

The CONTENT-008 audit (`node scripts/content-audit.mjs`, see `harness/content-audit/assessment.md`) checked every definition and example with LanguageTool and every IPA value against WikiPron UK (Wiktionary) and CMUdict. CONTENT-009 fixed what it found, at the source:

- **Definitions.** 34 typos and grammar errors corrected in `ngsl.csv`, `nawl.csv` and `tsl.csv` (for example `stuent`, `somethiing`, `mamal`, `a messages`, `their is in the air`, `to your the table`), lower-case `tv`/`us` capitalised.
- **Examples.** Four Tatoeba sentences with a misspelling or an unsuitable technical word were replaced in `example-replacements.txt` (reason `T`).
- **IPA.** `source/ipa-overrides.tsv` (word, IPA, reason with reference) wins over Britfone and `ipa-extra.tsv`. It fixes transcription errors (*sometimes*, *anxious*, *storage*, *facet* and others), picks the stress that matches the definition's word class, because Britfone has one pronunciation per spelling (*increase*, *export*, *permit* as verbs; *present*, *contract*, *desert* as nouns), and uses the **strong (dictionary) form for function words** (*the* /ðiː/, *and* /ænd/, *can* /kæn/), as approved on 2026-12-05. An override is not marked "AI". Variants kept after review are listed in `scripts/content-audit/ipa-reviewed.tsv`, and grammar hits judged correct English in `scripts/content-audit/text-reviewed.tsv`.

The full before/after list is `harness/content-audit/content-009-changes.md`.

**Rebuild order.** `build-word-sets.mjs` now keeps the examples already in each level file (matched by word), so a definition or IPA fix only needs: `node scripts/build-word-sets.mjs`, `node scripts/apply-word-example-replacements.mjs`, `node scripts/build-unit-word-sets.mjs`, `node scripts/build-track-word-sets.mjs`. Run `add-word-examples.mjs --source <dir>` only when the Tatoeba examples themselves should be re-picked.

## CEFR re-level (CONTENT-010)

Approved plan: `docs/migrations/0022-content-010-cefr-relevel.md`.

- **Level table.** `source/cefr-levels.tsv` gives the lowest CEFR level across parts of speech for the 4,018 of 4,787 words in the sets, units and tracks that are listed in the CEFR-J Wordlist 1.5 (A1–B2; Tono Laboratory, Tokyo University of Foreign Studies; free for research and commercial use with citation) or the Octanove Vocabulary Profile C1/C2 1.0 (Octanove Labs, CC BY-SA 4.0), both from github.com/openlanguageprofiles/olp-en-cefrj.
- **Sets.** `node scripts/relevel-word-topics.mjs` (run once) moved each A1–C2 word to its CEFR level and merged the 66 level-specific topics into 20 shared themes plus "More words". Vietnamese glosses were kept, and `example-replacements.txt` lines took the word's new level. New sizes: A1 827, A2 793, B1 1,054, B2 591, C1 286, C2 215. Each word carries `cefr` (and `cefrBand` for estimates).
- **Units 1–28.** Units take A1–A2 words; B1 words stay as stretch words. The 11 CEFR-J B2 words were replaced by same-theme A1/A2 words: community → bridge, purchase → cash, energy → fever, user → printer, employee → boss, conference → schedule, environment → pollution, contract → deal, profit → bonus, project → appointment, candidate → assistant.
- **Tracks.** The TOEIC/IELTS track words are unchanged. Each word shows its CEFR level; a TOEIC word that CEFR-J does not list keeps the track's B1 target.
- **Set ids.** `node scripts/content-010-set-map.mjs --old <previous data>` wrote `set-id-map.tsv`, the browser move list `src/features/word-sets/data/set-moves.json`, `FE/db/migration/V24__content_010_relevel_learned_words.sql` and the recovery script `docs/migrations/0022-content-010-inverse.sql`. 4,470 of 5,016 words changed set.
- **Rebuild order** (unchanged): `build-word-sets` → `apply-word-example-replacements` → `build-unit-word-sets` → `build-track-word-sets`. Two Tatoeba sentences that became shared within one set were replaced (`slow`, `consonant`).

## Extended entries by part of speech (VOCAB-015)

Each word-set row taught one meaning with no part of speech, and some rows mixed two (A1 *present*: Vietnamese "hiện tại" with the definition "gift"; *light*: "ánh sáng" with "not heavy"). A1 is the pilot (approved 2026-12-12); VOCAB-017 extends the other levels one at a time: A2 (793 words, approved 2026-12-12) and B1 (1,054 words, approved 2026-12-12) and B2 (591 words, approved 2026-12-12) are done; C1 (286 words), C2 (215) and TOEIC (1,250) were done together at the user's request and await one review. TOEIC rows take their definition from `source/tsl.csv`, so `--apply-fixes` writes TOEIC fixes there and A1–C2 fixes to NGSL or NAWL only. Unit lines (optional 5th cell) and track lines (optional 6th cell) pick the sense of their own part of speech from the entry (`scripts/word-senses-lib.mjs`).

- `entries/<level>.txt`: one line per word and part of speech. `word|*pos|vi|definition` is the row's own sense (empty cells keep the row); `word|pos|vi|definition|example en|example vi` adds another use. Parts of speech: noun verb adj adv pron det prep conj modal intj num.
- `entries/<level>-relations.txt`: `word|+pos|synonyms|opposites|phrases` per part of speech and `word|~|family` per word. Phrases must contain the word or a regular form of it.
- `node scripts/build-word-entries.mjs <level> [--check] [--apply-fixes]` validates both files and writes `src/features/word-sets/data/entries/<level>.json`, loaded only when a row is expanded. `--apply-fixes` writes a main line's meaning or definition back to `topics/<level>.txt` and the first of `source/ngsl.csv`, `nawl.csv`, `tsl.csv` that has the word, and logs it in `entries/pos-fixes.txt`; an example that no longer fits goes in `example-replacements.txt` (reason `S`).
- `build-word-sets.mjs` copies each row's main part of speech (`pos`) from `entries/<level>.txt`, and `build-unit-word-sets.mjs` takes a unit word's meaning and definition from the extended entry for the unit's part of speech (an optional 5th cell picks the nth sense).
- **Rebuild order:** `build-word-entries <level> --apply-fixes` (only after changing a main line) → `build-word-sets` → `apply-word-example-replacements` → `build-word-entries <level>` → `build-unit-word-sets` → `build-track-word-sets`.

Wiktionary (kaikki.org extraction) was tried as the source of synonyms and phrases. Its relations are not tied to the sense being taught (*light* "not heavy" got *bright* and *dark*) and its phrases are rarely learner phrases (*net present value*), so the relations were written for this project instead. Everything in these files is AI-written and awaiting review: the A1 changes and a sample were approved on 2026-12-12 (VOCAB-015-V2); A2, B1 and B2 were approved on 2026-12-12 (VOCAB-017-V2); C1, C2 and TOEIC await review.

## Answer-option glosses (VOCAB-018)

In word-set practice the Vietnamese gloss is shown alone as an answer option, so a bare function word read oddly (*which* = "nào") and some glosses missed the defined sense (*when* = "khi" for the question word, *usually* = "thường xuyên"). `gloss-fixes.txt` lists the corrected glosses, one line per word (`level|word|gloss|reason`; reasons `B` bare word or prefix, `S` sense mismatch, `A` widened next to a near-synonym). A hint in parentheses narrows a sense, for example "nào, cái nào (hỏi để chọn)". The glosses are AI-written and were reviewed by the project owner on 2026-12-15.

- `node scripts/apply-gloss-fixes.mjs [--check]` writes them into `topics/<level>.txt` and, when a word’s main line in `entries/<level>.txt` restates the meaning, into that line. Then rebuild as above from `build-word-sets`.
- Practice, the vocabulary checkpoints and the notebook quiz never offer a wrong option whose gloss shares a sense (comma, semicolon or slash separated, hints ignored) with the right one: `src/lib/meaning-senses.ts`, covered for every set by `tests/unit/meaning-senses.test.ts`, which also keeps an allowlist of function words whose one-syllable gloss is natural on its own (*and* = "và").

## Spanish dropped from the word sets (VOCAB-020)

Unit and track lines no longer carry a Spanish meaning or title: unit lines are `word | part of speech | example [| sense]`, track lines `word | part of speech | collocation | example [| sense]`, and headers have English and Vietnamese titles only. `units.json` and `tracks.json` have no `es` fields. In Spanish the word-set screens show the English meaning and title; a saved note keeps the English text in `meaningEs`. The IELTS track grew to 30 sets (units 29–67, 975 words) in the same feature.

**Topic words (units 63–67).** `source/ielts-topic.tsv` holds 125 IELTS topic words that the NGSL/NAWL/CEFR data lacks (deforestation, vaccination, literacy, ...): part of speech, British IPA, level, English definition and Vietnamese gloss, AI-written for this project and awaiting review (the app marks their IPA "AI"). A track line may use such a word; the build fails if the word is already in the general data. Searches found no openly licensed IELTS or academic topic list: the Academic Word List states no reuse license and the Academic Keyword List (UCLouvain, CC BY 4.0, 930 words) is general academic vocabulary without these words, so neither was bundled.
