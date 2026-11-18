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

## Exam-format practice and learning path

Plan and item-type catalog: `harness/english-path-plan.md`. These are patterns for TOEIC/IELTS-style tasks, path screens and mock tests. Each one is still delivered through its own tracked feature.

- Item sets use the step pattern from the layout rules. Shared-stimulus groups (TOEIC Part 3/4/6/7, IELTS question groups) show the stimulus together with its group. Multi-passage items label which passage supports the answer after checking.
- Timers follow the official timing of the task and are shown as text plus countdown in the lesson bar, with threshold warnings announced politely. Practice mode can turn time limits off. Only an explicit exam mode auto-submits, and it says so before starting.
- Speaking tasks start only after an explicit Start action, which grants that session's microphone use. The preparation countdown then hands over to recording, with a visible recording indicator and Stop. Recordings stay local, following SPEAKING-001.
- Matching, labelling and insertion items work by tap and keyboard. Drag can be offered in addition, never as the only method. Maps, charts and schedules have a text or table equivalent and must not force horizontal page scroll at 375px.
- Writing tasks show a live word count against the task minimum, an optional timer and a planner that collapses on mobile. The model answer appears only after an attempt or an explicit reveal.
- Path screens put the current unit and a single Continue action above the fold at 375×667. Other units are grouped by stage, collapsed, and marked with checkpoint and mock badges. Completion marks come only from recorded activity. Guests see the path without marks.
- Mock and checkpoint results show correct counts per part and a readiness label that is described as guidance. They never show a predicted TOEIC score or IELTS band, and never convert one exam's score to the other. Speaking/Writing results are labelled self-assessment.

## IPA, Japanese and other learning screens

- IPA: reuse established card actions, completion toggle and instructional dialog; do not apply lesson-list height limits to these cards. Completion changes must not remount unrelated cards or trigger visual flashes.
- Japanese: preserve On/Kun labels, okurigana distinction and verified/unverified source labels. Ruby needs sufficient line height (at least 2 in example blocks) so annotations do not collide. Expanded examples should not unexpectedly distort the catalog grid.
- Other screens: apply shared layout/QA constraints only where relevant. Do not add inferred learning modes, data or backend features.
