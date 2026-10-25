# IPA-004: Reliable local IPA quizzes

Approved scope: the user requested implementing the reviewed quiz fixes in order on 2026-10-25. Frontend-only practice; no migration, account persistence, pronunciation assessment, external speech provider, deployment, or paid service is needed.

## Question correctness

The old generator attached one teaching sound to a word, although words contain multiple phonemes. It could mark `cat` wrong for /t/ and place `sun` twice in an odd-one-out item. The new authored lexicon stores the complete practice transcription and explicit phoneme tokens for each word. Stress marks are display-only. Diphthongs and affricates are single tokens: /tʃ/ is not /t/, and /ɪə/ is not an independent schwa. The /e/ or /ɛ/ course label uses the same /e/ lexical convention.

Sound identification has exactly one word containing the requested phoneme; odd-one-out has exactly one word not containing it. All options are distinct words, and no set repeats the same type/target/options combination. The old “Minimal Pair” label is replaced by “Nhận diện âm”; these exercises do not claim to be minimal-pair comparisons. Per-answer feedback shows full transcriptions instead of claiming a word belongs to one sound.

Pronunciations follow the non-rhotic British model of this course, with traditional /ʊə/ forms for pure/cure/secure. They are a declared teaching model, not a complete inventory of every accent or dictionary variant. Ambiguous live/use/house examples are omitted from this quiz lexicon. Final unstressed /i/ is distinguished from /iː/. New words require phonemic editorial review in addition to invariant tests.

Symbol conventions and reference pronunciation guidance: [Oxford pronunciation guide](https://www.oxfordlearnersdictionaries.com/about/pronunciation_english.html), [Cambridge pronunciation reference](https://dictionary.cambridge.org/pronunciation/) and [pure](https://dictionary.cambridge.org/pronunciation/english/pure). No dictionary audio or third-party media is copied or embedded. Browser synthesis is optional and may differ from the course transcription; the question UI discloses this.

## Sampling and session state

- Comprehensive 10/20-question sets cover all eight groups, with group counts differing by at most one. Sound order within a group, group order, question types, words and options are shuffled.
- With both types selected, each receives half the questions. Correct-answer positions use balanced slots, differing by at most one across A/B/C/D, independently shuffled from group/type order.
- Randomness is invoked when starting a set, requesting a new set, or entering missed-question practice. UI rerenders and audio/Guide interactions cannot replace the active set. Tests inject a seeded RNG without making production sessions deterministic.
- Missed-question practice contains only the previous attempt's incorrect questions and reshuffles their order/options. It has a separate result label; it does not overwrite stored account data because the entire exercise is session-local.

## Interaction and verification

Native radio choices, focus on the question/feedback/results, disabled submitted selections, Guide access after checking, full answer review and reset on new sets are included. Speech has a visible playing-word indicator, repeat-click prevention, Stop, error handling, a 12-second watchdog, stale-event guards and cleanup on next/exit/unmount.

Generator tests cover every scope, 10/20 count and type combination over 30 seeded runs (1,620 sets / 24,300 questions), semantic cardinality, unique words/questions, group/slot/type balance and the known cat/tea/sun regressions. Component checks cover review-only mistakes, new-set reset, Guide, focus, speech end/error/unavailable/timeout and unmount cleanup. Chromium checks exercise full quiz/review/new-set flows in light/dark on desktop/tablet/mobile, scoped Axe scans and absence of learning-data writes. Speech is controlled in automated tests; no physical audible-playback or human screen-reader claim is inferred.
