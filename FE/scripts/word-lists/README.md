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

Level bands (an estimate from frequency, not an official CEFR mapping): A1 NGSL 1–500, A2 501–1200, B1 1201–2000, B2 2001–2809, C1 NAWL 1–480, C2 NAWL 481–957, TOEIC = all of TSL. Oxford 3000/5000 and English Vocabulary Profile data are not used.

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

`node scripts/build-track-word-sets.mjs` (`--check` validates only) builds `src/features/word-sets/data/tracks.json` from `track-sets-toeic.txt` and `track-sets-ielts.txt`: ten sets of 25 words each per track for units 29–38. A line is `word | part of speech | Spanish meaning | collocation | example`. The build fails when a word is not in the TSL (TOEIC) or NGSL B1/B2 (IELTS) data, repeats within a track, when a set does not have 25 words, or when the collocation or example does not use the word. The IPA, English definition and Vietnamese gloss are copied from the existing word-set data. Levels: IELTS keeps the NGSL band (B1 or B2); TOEIC takes the stage 2T target B1 (a TSL word that NGSL bands B2 would stay B2). Licensing is in `src/features/word-sets/data/LICENSE.md`.
