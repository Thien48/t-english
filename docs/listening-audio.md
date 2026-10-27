# Listening human audio (LISTENING-004)

Two volunteer human readings from [LibriVox Aesop's Fables, Volume 1](https://librivox.org/aesops-fables-volume-1-fables-1-25/) replace the authored picnic/book-club samples. Section01: The Fox and the Grapes, Joplin James; section22: The North Wind and the Sun, Alice Elizabeth Still. [LibriVox explains](https://librivox.org/pages/about-librivox/) its volunteer recording process.

[LibriVox's public-domain policy](https://librivox.org/pages/public-domain/) permits copying, editing and commercial reuse of its recordings; it states the public-domain position in the USA and asks users to check other jurisdictions. This is a source rights record, not a blanket legal certification for every jurisdiction. The underlying 1912 V. S. Vernon Jones translation (1875–1955) is available as [Project Gutenberg11339](https://www.gutenberg.org/ebooks/11339). The lessons link the source and rights policy and credit each reader.

## Preparation

Retrieved2026-10-26 from the official catalog's Archive.org MP3 links. Original URLs/hashes, trims and shipped hashes are in `FE/public/audio/listening/sources.json`. No credentials or recording APIs are used. MP3s decoded using macOS afconvert to mono16kHz16-bit PCM WAV; trimmed with Python wave. Fox: source17.00–42.00s (25s); Wind:19.30–75.30s (56s). LibriVox spoken introductions/outros are removed; story and moral remain. No synthesized voice, pitch alteration, re-voicing or inserted speech. Source MP3s/preparation tools remain outside the repo; shipped WAVs total2,592,088 bytes.

Cue preparation used the public text and offline Vosk word timestamps on the decoded recordings. Boundaries include small lead-in/trailing margins and are relative to each shipped WAV, not the original MP3. Cues identify exact transcript substrings; the reading uses “around himself” where the printed text has “round himself”. ASR is a preparation aid, never a runtime dependency. No live external service is contacted by normal playback or tests. Fine phonetic/auditory review by a human editor remains possible; automated recognition is not proof of every phoneme.

| Question | Fox cue (seconds) | Wind cue (seconds) |
| --- | --- | --- |
| 6 | 0–3.08 | 0–6.55 |
| 7 | 3.00–6.60 | 6.65–13.65 |
| 8 | 6.60–11.05 | 13.65–15.80 |
| 9 | 11.10–14.65 | 32.50–34.50 |
| 10 | 20.50–25.00 | 53.25–56.00 |

Levels A2/B1 are editorial suggestions for guided study, not certified CEFR grading; classic vocabulary can be harder. Each lesson has exactly5 MCQs plus5 inline gaps. Reference translations are labeled summaries rather than full literal translations. Dictation reuses3 matching cues. Results are volatile; this work adds no persistence, auth or backend change.

## Playback

A single HTMLAudioElement serves whole-lesson and inline-gap playback. Same-origin bundled WAVs support real decoding and browser byte ranges. Click handlers call play synchronously for mobile activation; there is no autoplay. A custom labeled keyboard-accessible range control displays actual currentTime/duration and pauses when scrubbed. Speed0.75×/1× preserves the original voice. Selecting a clip cancels/replaces the active range; its verified end pauses playback. Stop, grading, navigation and unmount cancel playback. Rejected stale promises cannot overwrite a later attempt. Failed audio preserves transcript, inputs and checking; no silent synthesized fallback.

Browser checks exercise the actual WAV files in Chromium, including mobile touch emulation, timing, clip end, keyboard, guest privacy, locale/theme, dictation and network failure. This does not establish physical iOS/Safari speaker or screen-reader behavior.

## Clickable transcript (LISTENING-005)

The full transcript is partitioned into6 Fox segments and10 Wind segments; joining their text with spaces exactly reconstructs the canonical script. Ordered, adjacent ranges cover0–25s and0–56s without gaps or overlap. These boundaries use the same offline word-timestamp preparation described above. Fox starts:0,3.05,6.60,11.10,14.75,19.50s. Wind starts:0,6.70,13.65,18.80,28.05,32.50,34.65,42.80,45.35,53.25s. Display uses minute:second labels; precise fractional boundaries remain in data.

Opening the transcript does not play audio. Each timestamp/text row is a keyboard-operable button which seeks the shared player and continues through the rest of the recording. Clicking a previous/current row explicitly restarts from its start. This differs from quiz gap replay, which still stops at its excerpt end. The row containing actual currentTime has aria-current and a visual highlight only while starting/playing; it follows full-lesson and gap playback too, and clears on Stop/error/end. No automatic scrolling or focus changes. Existing transcript disclosure, summaries,10-question content and guest privacy are retained.

## Vocabulary preview (LISTENING-006)

Both lessons now prepare6 relevant words before entering lesson/gaps/dictation. `vocabulary.ts` supplies original EN/VI/ES contextual glosses, reference British IPA and short start/end ranges in the same shipped human recording. These ranges derive from the existing offline word timestamps; no new media was synthesized/downloaded or dictionary audio redistributed. The UI explicitly labels the sound as a contextual excerpt and distinguishes reader accent from reference IPA. Per-word pronunciation links refer to Cambridge entries; plural grapes/shoulders use the relevant base-word reference and regular plural form. Short phonemic transcriptions are reference data, not copied dictionary definitions. Continue/back are explicit; no audio autoplay or saved completion/word state. Future authoring contract: `harness/listening-authoring.md`; future content batch: LISTENING-007.

## Additional recordings (LISTENING-007, 2026-10-27)

Two further tracks from the same official LibriVox volume are bundled:

| Lesson | Section / reader | Original trim | Shipped duration | Guided level |
| --- | --- | --- | --- | --- |
| The Goose That Laid the Golden Eggs |02 / Joplin James |21.35–59.20s |37.85s |B1 |
| The Horse and the Groom |10 / Kristin LeMoine |29.85–52.90s |23.05s |A2 |

Official catalog: https://librivox.org/aesops-fables-volume-1-fables-1-25/ . Recording public-domain policy and1912 translation/jurisdiction scope above still apply. Source MP3 URLs/hashes and shipped WAV hashes are appended to sources.json. Same afconvert16kHz/mono16-bit and Python wave preparation; new WAV bytes total1,948,888. Existing assets are unchanged.

The full new transcripts use eight ordered contiguous segments each, covering each trimmed recording. Offline Vosk word timestamps on the actual recordings locate every transcript, gap and vocabulary boundary; copied duration is verified from WAV frames and sample rate. Goose reading includes “think that they were” where the printed Gutenberg text omits “that”; transcript reflects the reading. Horse transcript uses the canonical “comb me less”; offline ASR misrecognized this as “call”, illustrating why text and timestamps were reviewed together rather than treating recognition as an exact transcript. No claim of complete human auditory/phoneme review is made.

Each new lesson has6 authored vocabulary entries with reference British IPA, contextual EN/VI/ES glosses, source reference links and short human clips. Meanings follow the story (fortune=luck, groom=horse carer, allowance=food ration); plural/inflected IPA is explicitly supplied where needed. Exactly5 MCQs+5 single-word gaps and3 dictation excerpts are grounded in each transcript. Study levels are editorial suggestions, not certified CEFR ratings. No new UI/runtime/provider/backend or private persistence is introduced.
