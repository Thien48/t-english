# LISTENING-007 — additional human recordings

Reviewed2026-10-27, STANDARD frontend/content scope. User authorized the next feature after LISTENING-006. Two additions: The Goose That Laid the Golden Eggs (Joplin James,37.85s,B1 guided) and The Horse and the Groom (Kristin LeMoine,23.05s,A2 guided). Total catalog now4 lessons. No UI architecture, provider, backend, auth, database, persistence or runtime dependency changes.

## Content and provenance

The official LibriVox Volume01 catalog identifies tracks02 and10/readers and links the Archive.org MP3s. Existing LibriVox public-domain policy/USA jurisdiction scope and1912 Vernon Jones translation notes are retained. New original MP3/shipped WAV hashes, reader, trim/rate/duration are recorded in public sources.json; old entries/files are unchanged. Both decoded frame durations and shipped SHA-256 pass automated checks. No dictionary audio or synthesized voice added.

Actual decoded audio was aligned with the public text using offline Vosk word timestamps, then trimmed with Python wave. Eight contiguous transcript ranges per new lesson cover the complete as-read script exactly; Goose includes the spoken extra “that” after “think”. Recognition mismatches (Horse “comb”/“call”, Goose “laid”/“lead”) are documented rather than treating raw recognition as perfect transcription. Full human auditory/phoneme review is not claimed.

Each addition has6 relevant vocabulary items with authored EN/VI/ES meanings, reference British IPA, pronunciation-reference links and bounded human context excerpts. Contextual senses reviewed: fortune=luck, groom=horse carer, allowance=food ration. Exact transcript substrings support5 MCQs (each3 options, correct index and localized explanation),5 single-word gaps and3 dictation excerpts. Every gap/dictation string has a matching cue. Study levels are guided editorial suggestions, not certified CEFR classifications.

## Verification

PASS focused30 units, full142/142 frontend units, final asset guard1/1, lint/typecheck/normal production build. All-catalog tests validate vocabulary, script coverage/adjacent cue partitions, question/gap counts, dictation, normalized answers, source registry IDs/hash/frame durations and no orphaned gap/dictation entries. Old fixed card/B1 counts changed to derive catalog counts; tests still select the intended original lesson explicitly.

PASS72/72 actual-WAV Chromium cases:18 new journeys (both additions × EN/VI/ES ×1440/768/390px) and54 previous Listening regressions. New cases exercise preview meanings/IPA, real context advancement/end, same-origin byte-range206, exact decoded duration,5/5 choices and5/5 gap grading, all gap seek ranges, transcript jump/current highlight, no autoplay, navigation cleanup, guest zero private API calls, theme/localization, scoped axe A/AA and no overflow. Old dictation, unavailable-audio and source replay checks pass too. No first-run product/test failures in this batch; one attempted screenshot lookup used a non-existent untruncated path, corrected by listing actual Playwright filenames before inspection.

Inspected Goose VI-light desktop vocabulary and Horse ES-dark mobile timed transcript images: word meanings/IPA/context wrap and timestamp/current-row controls remain readable. Existing fixed header is visible within element screenshot captures; no new style changes beyond inherited components.

Physical iOS/Safari, real speakers/screen readers, complete AA contrast audit and human auditory editorial alignment review remain untested. Automated accessibility/media tests are not proof of those checks. No unresolved confirmed defect within this content batch.
