# Learning-screen patterns

These are UI patterns, not implementation status or authorization. Read only the section for the screen being changed. Feature state belongs to `harness/feature_list.json`.

## Reading

Entry: `FE/src/features/reading/components/reading-practice.tsx`; passage renderer: `reading-passage.tsx`; tokenization: `FE/src/features/reading/word-entries.ts`; lookup: `reading-word-dialog.tsx` in the same components directory.

- Lesson lists: level order A1 → A2 → B1; compact semantic level filters; one full-card primary action. Reading-time estimates derive from passage length and disclose an estimate; word counts derive from authored data.
- Preserve passage text and punctuation. Inline highlights have zero vertical padding, inherited line-height and wrapping decoration. Mark only the first occurrence of each authored term across all paragraphs; prefer longest authored matches when terms overlap. Do not merge `usually` and `arrives` into a fabricated dictionary entry.
- Retain single-click lookup, audio, save restrictions and focus restoration in the existing word dialog. A switch to an anchored popover needs an approved interaction change and its own focus/dismissal checks.
- On mobile, keep the route from reading to questions short with the approved collapsed vocabulary or tabs. On desktop, questions may be sticky with a scroll body and separate action footer. Progress must remain understandable without obscuring questions or the shared header.
- Keep answer-all guidance separated from submit by 12–16px; disabled controls still look intentional and readable. Preserve retry, review, chosen answers and existing persistence boundaries.

## Listening

Entry: `FE/src/features/listening/components/listening-practice.tsx`; shared dictionary remains the global component described in layout rules.

- Show real recording duration where available. Never invent listened status, progress or a new persistence policy to fill space.
- Give the primary listening action clearer emphasis than dictation/gap-fill actions. Reuse existing mode controls; a menu redesign is an interaction change to verify, not a reason to drop modes.
- Preserve audio/source attribution, speed, replay, loading/failure states and transcript fallback. Show one intentional time display; avoid duplicate elapsed/range labels.
- Verify audio-unavailable and guest flows; UI fixtures do not establish real sound quality.

## Vocabulary and flashcards

Owner: `FE/src/features/vocabulary/components/`.

- Preserve dictionary lazy loading/cache, attribution, audio, save/delete and account isolation. Missing translations/examples remain missing, not generated to match a picture.
- Review displays one active card, one face at a time. Front: word, available part of speech, IPA and audio. Back: available meaning, definition and example. Never fake a missing part of speech.
- Keep mobile detail/review overlays spacious, with safe-area-aware controls and scrolling on short screens. Desktop dialogs remain constrained to viewport width. Preserve entry point, review algorithm and progress behavior.

## IPA, Japanese and other learning screens

- IPA: reuse established card actions, completion toggle and instructional dialog; do not apply lesson-list height limits to these cards. Completion changes must not remount unrelated cards or trigger visual flashes.
- Japanese: preserve On/Kun labels, okurigana distinction and verified/unverified source labels. Ruby needs sufficient line height (at least 2 in example blocks) so annotations do not collide. Expanded examples should not unexpectedly distort the catalog grid.
- Other screens: apply shared layout/QA constraints only where relevant. Do not add inferred learning modes, data or backend features.
