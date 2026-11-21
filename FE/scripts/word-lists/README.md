# Word lists for the A1–C2 and TOEIC word sets

Source lists (`source/*.csv`, columns `word,rank,definition`):

| File | List | Authors | License |
| --- | --- | --- | --- |
| `ngsl.csv` | New General Service List 1.2 (2,809 words) | Browne, C., Culligan, B. and Phillips, J. | CC BY-SA 4.0 |
| `nawl.csv` | New Academic Word List 1.2 (957 words) | Browne, C., Culligan, B. and Phillips, J. | CC BY-SA 4.0 |
| `tsl.csv` | TOEIC Service List 1.2 (1,250 words) | Browne, C. and Culligan, B. | CC BY-SA 4.0 |

Downloaded on 2026-11-20 from https://www.newgeneralservicelist.com/ (stats CSV for ranks, the easy-English definition files for definitions). License: https://creativecommons.org/licenses/by-sa/4.0/. The user approved bundling under these terms on 2026-11-20 (VOCAB-011).

Changes made to the source data: lower-cased words, whitespace in definitions normalized, TSL decoded from Latin-1, and definitions written for this project where the source file had none: `email` (NGSL); `e-book`, `résumé`, `café`, `entrée`, `smartphone`, `by-law` (TSL); `headquarters`, `cheer`, `descendent` (NAWL).

Topic files (`topics/*.txt`) group each level into topics and add a short Vietnamese gloss per word. The glosses and groupings are AI-authored and awaiting review. They are derived from the lists above, so they are shared under the same CC BY-SA 4.0 license, as is the generated data in `src/features/word-sets/data/`.

Level bands (an estimate from frequency, not an official CEFR mapping): A1 NGSL 1–500, A2 501–1200, B1 1201–2000, B2 2001–2809, C1 NAWL 1–480, C2 NAWL 481–957, TOEIC = all of TSL. Oxford 3000/5000 and English Vocabulary Profile data are not used.

IPA (British RP): `source/ipa-britfone.tsv` is the subset of Britfone 3.0.1 (Jose Llarena, MIT License, https://github.com/JoseLlarena/Britfone) covering the word-set words, with the license text in its header. `britfone-ipa.mjs` converts it to the symbols the IPA Lab teaches (/r/, /ʌ/, /e/, /eə/), moves stress marks to the start of the syllable and drops them in one-syllable words. The 266 words Britfone lacks (mostly TOEIC compounds and job titles) are in `source/ipa-extra.tsv`, AI-authored and awaiting review; the app marks them "AI". The British IPA dataset in open-dict-data/ipa-dict was not used because it is GPL 3.0.

Rebuild: `node scripts/build-word-sets.mjs` (`--check` validates only). The build fails if a band word has no topic, a topic word is outside its band, or a word repeats.
