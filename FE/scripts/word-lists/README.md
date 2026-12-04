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

## Phase 2 track sets (VOCAB-010)

`node scripts/build-track-word-sets.mjs` (`--check` validates only) builds `src/features/word-sets/data/tracks.json` from `track-sets-toeic.txt` and `track-sets-ielts.txt`: ten sets of 25 words each per track for units 29–38. A line is `word | part of speech | Spanish meaning | collocation | example`. The build fails when a word is not in the TSL (TOEIC) or NGSL B1/B2 (IELTS) data, repeats within a track, when a set does not have 25 words, or when the collocation or example does not use the word. The IPA, English definition and Vietnamese gloss are copied from the existing word-set data. Levels: IELTS keeps the NGSL band (B1 or B2); TOEIC takes the stage 2T target B1 (a TSL word that NGSL bands B2 would stay B2). Licensing is in `src/features/word-sets/data/LICENSE.md`.
