# WRITING-001 – Local writing practice

Date: 2026-11-18. Mode: STANDARD. Base revision `d75560f` (dirty tree shared with UI-010 and ONBOARD-001).

## What changed

- **New Writing section**:
  - Routes are `/home/writing` and `/guest/writing`.
  - It appears in navigation under Skills.
  - It shows on the English home and the guest home.
  - It accepts `?lesson=<id>` deep links.
- **Content**: `FE/src/features/writing/lessons.ts` holds 4 lessons, one per level from A0 to B1, with 6 original tasks each (24 in total). Each lesson has two tasks of each type, matching items W01–W03 in the plan:
  - word order with tiles;
  - Vietnamese-to-English translation (with a Spanish gloss in the ES interface);
  - listen and write, using the browser voice at 0.9 or 0.65 speed.
- **Checking engine** (`FE/src/features/writing/check.ts`): rule-based, with no network call and no AI.
  - It normalizes case, punctuation, curly apostrophes, hyphens and contractions, so `I'm` = `I am`, `can't` = `cannot` = `can not`, and `there's` = `there is`. A possessive `'s` after a noun is kept.
  - An answer is correct when it matches one of the accepted forms listed for the task.
  - Otherwise it is aligned token by token with the nearest accepted form. Each difference is classified as one of:
    - **article**: missing, extra, or `a`/`an` swapped;
    - **plural**: including irregular nouns such as `child`/`children`;
    - **verb form or tense**: about 30 irregular verb families plus regular `-s`, `-ed` and `-ing` forms. After a subject, `work`/`works` counts as agreement, not plural;
    - **word order**: same words in a different order;
    - **spelling**;
    - **missing word**, **extra word** or **other word choice**.
- **Feedback**:
  - shows the learner's answer, the nearest accepted answer and up to three hints, localized in EN/VI/ES/JA;
  - shows correct and incorrect with an icon and a text label, not colour alone.
- **Results**:
  - session-only: answered, skipped and not-answered tasks, plus *Practise missed tasks*;
  - nothing is stored or sent.
- **Layout**: uses the shared UI-010 parts:
  - `StepNavigator`, one task per step;
  - `LessonBackBar`;
  - `LessonActionBar`: fixed in the thumb zone on phones, sticky at the bottom on wider screens.
  - After a check, the used word bank is hidden and the feedback block scrolls into view above the bar.

## States (AC4)

- **Empty**:
  - an answer left blank gets an inline alert, and the task is not counted;
  - a level filter with no lessons shows a status message.
- **Error**: when browser speech is missing or fails, the task says so and can be skipped.
- **Loading**: none, because the content is static and has no network request. Speech shows "Playing…" with a *Stop* button.

## Verification

- Unit tests:
  - `writing-check.test.ts` (12): normalization, every hint type, nearest-form selection, and data integrity:
    - unique ids;
    - every accepted form passes and none are duplicates after normalization;
    - tiles build each accepted sentence;
    - stored tile order is never already an answer;
    - localized fields are complete.
  - `writing-practice.test.tsx` (4): library and filter, tile journey with a word-order hint and fix, translation, missing audio, summary and retry, deep link and focus return.
  - `guest-learning.test.tsx`: the guest home now lists 7 sections.
- E2E `writing.spec.ts` on desktop, tablet and mobile:
  - guest journey through all three task types, with axe in light and dark;
  - signed-in learner: English home link, level filter and deep link;
  - phone: fixed bar, buttons ≥ 48px, feedback above the bar;
  - desktop: *Next* in view under the guest banner.
  - The UI-008 route matrix now includes `/guest/writing` and `/home/writing`.
- Review captures in `docs/reviews/evidence/writing-001/2026-11-18/` (72 PNGs):
  - matrix: 375, 768 and 1440 px in light and dark at M; L at 375 and 1440 px; S at 375 px; EN, ES and JA at 375 px; reduced motion.
  - each case: library, order, order feedback, translation feedback, dictation and results.
- Fixes that came from the captures:
  - on phones the feedback was below the fold;
  - on desktop the action bar was off-screen under the guest banner;
  - hint bullets were not shown.

## Limits

- Only the listed answers are accepted. A different but correct sentence can be marked wrong, so the notice says to read the hint. Accepted lists cover the common variants (`by bus`, `on the bus`, `takes the bus`; `has to`, `must`, `by`, `before`, …).
- The hints are heuristics: a noun/verb `-s` pair that does not follow a subject is called a plural.
- Dictation uses the browser voice (en-GB when available), not human recordings, as in the listening authoring policy.
- The lesson English and the VI/ES translations need the user's review (V2).

## Shared layout change found by the full run

The first full e2e run on this tree had 6 failures, all in `sticky-learning-navigation` at 1440px with L text. The extra Writing link made the desktop sidebar taller than the viewport. That made fit-viewport lesson pages (UI-010) scroll by 39px.

The fix is in `globals.css`: from 761px up, the sidebar is sticky, exactly one viewport tall under the header, and scrolls on its own. This also keeps navigation visible on long pages.

After the fix, the affected specs pass: sticky-learning-navigation, scroll-economy, home-composition and the UI-008 route matrix (126 passed). The full suite was then re-run on the final tree.

## Pre-review fixes (2026-12-10)

An AI pre-review (not the V2 reviewer) checked all 24 tasks and ran the checker on 33 learner-style answers. Fixed at the user's request; each case is a unit test in `FE/tests/unit/writing-check.test.ts` ("writing pre-review fixes").

- Checker (`check.ts`): accents are removed before comparing, so "Việt Nam" typed with a Vietnamese keyboard is correct; numbers 0–12 typed as digits equal the word ("2 books"); "'s been" reads as "has been"; possessives (my/your/…) no longer count as subjects: a -s difference after a determiner or number is a plural, elsewhere a verb form ("My parent live" → plural, "My parents lives" → verb form); over-regular past forms ("buyed") and fly/flew/flown are verb forms; "childs/mans/persons" are plurals; a word that is only moved gives one word-order hint instead of missing + extra.
- Lessons (`lessons.ts`): new accepted forms — "Lan is my name.", "I have lived for three years in Hanoi.", "This is a friend of mine.", desk/one variants of the apple sentence, "She takes a bus to work.", "has to be handed in / needs to be submitted / must be turned in", airplane/aeroplane/flight variants. Word tiles are lower case (except I and names) so the first word is not given away; the built sentence is shown with a capital. a2-order-film VI meaning is past: "Bạn có thích bộ phim vừa xem không?".
- Copy (`i18n/writing.ts`): word-order hint mentions time words (EN/VI/ES/JA); ES "correctos", "Todavía no"; VI "Đáp án được chấp nhận", "Bài tiếp theo", "Dịch câu tiếng Việt này sang tiếng Anh."
