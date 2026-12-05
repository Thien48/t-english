---
name: phonetics-ipa
description: Teach and check English pronunciation with correct IPA - phoneme inventory, minimal pairs, stress, connected speech, intonation, L1 difficulties and honest pronunciation feedback. Use for IPA, speaking, listening dictation and any word entry showing IPA or audio.
---

# Phonetics and IPA

## Notation rules

- State the model: General American (GA) or Standard Southern British (SSB/RP); show both when they differ (e.g. *water* /ˈwɔːtər/ GA, /ˈwɔːtə/ UK).
- Use phonemic slashes /…/ for learner content; phonetic brackets […] only when teaching allophones (flap [ɾ], aspiration [pʰ]).
- Mark primary stress ˈ and secondary ˌ before the stressed syllable. Use length mark ː consistently with the chosen model.
- Use real IPA characters (ʃ ʒ θ ð ŋ ə ɪ ʊ æ ʌ ɑ ɔ ɜ), never look-alikes (e.g. `g` vs `ɡ`, apostrophe vs `ˈ`). Keep files UTF-8.

## Inventory (core teaching set)

Vowels: /iː ɪ e æ ʌ ɑː ɒ ɔː ʊ uː ɜː ə/ + diphthongs /eɪ aɪ ɔɪ aʊ əʊ (oʊ) ɪə eə ʊə/. Consonants: /p b t d k ɡ f v θ ð s z ʃ ʒ h tʃ dʒ m n ŋ l r j w/.

## Teaching sequence

1. Perception before production: listen and choose between minimal pairs (ship/sheep, think/sink, light/right).
2. Articulation guidance: mouth/tongue position in plain words, slow audio, then normal speed.
3. Word level: syllables, word stress patterns (PHOtograph, phoTOgraphy), weak forms (/ə/).
4. Connected speech: linking, elision, assimilation, contractions ("wanna" for recognition, not necessarily production).
5. Sentence stress, rhythm and intonation (falling for statements/wh-questions, rising for yes/no questions).

## L1 hotspots

Vietnamese: dropped/unreleased final consonants and clusters (-ts, -ks, -st), -s/-ed endings, /θ ð/, /ʃ ʒ/, /r/ vs /z/, tone transferred onto stress. Spanish: /iː ɪ/, /uː ʊ/, /æ ʌ ɑː/ merge, /b v/, /dʒ j/, epenthetic /e/ before s-clusters, final /z/ devoicing.

## Feedback honesty

Pronunciation scoring (browser speech recognition or providers) is approximate: disclose limitations, show what was recognized, distinguish provider/permission failure from learner error, and never claim a phoneme-level score the tool does not compute. Prioritize intelligibility over accent elimination.

## Project constraints

IPA content lives in `FE/src/features/ipa/` and the server `ipa`/`pronunciation` domains. Reference audio needs licensing review; synthesized speech must be labelled when used.
