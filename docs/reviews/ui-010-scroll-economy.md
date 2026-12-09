# UI-010 — Scroll economy and mobile action bar

2026-11-18, STANDARD. The user asked to start UI-010, then COURSE-002. ARCH-007 moved from `in_progress` to `blocked` with its V1/V2 evidence preserved: it is only waiting for the user's V3 review. Only one feature is in progress. No backend, API, content, persistence or dependency changes.

Rules applied: [layout rules — scroll economy](../../.agents/skills/tenglish-ui-rules/references/layout-rules.md#scroll-economy-sticky-regions-and-mobile-actions), [exam-format patterns](../../.agents/skills/tenglish-ui-rules/references/learning-ui.md#exam-format-practice-and-learning-path). Plan context: [English path plan](../../harness/english-path-plan.md).

## What changed

**New shared pieces**

- `FE/src/components/lesson-action-bar.tsx` (+ CSS module). A bar for the primary lesson actions. At ≤760px it is fixed at the bottom of the screen within thumb reach, respects the safe area and has buttons ≥48px. Elsewhere it sits inline, and on desktop it is sticky to the bottom of its pane. It publishes `--lesson-action-bar-height`, which drives page padding and `scroll-margin-bottom`. Between 561 and 760px it keeps 76px clear on the right for the dictionary launcher. A `contained` variant is sticky inside dialogs.
- `FE/src/components/step-navigator.tsx` (+ CSS module).
  - `useStep` handles one question per step and moves focus to the new question when the step changes.
  - `StepNavigator` shows the step x/y and an answered count, plus a keyboard grid of numbered buttons. Each answered question shows an icon and has "answered" in its accessible name, so state is not shown by color alone.
  - Sets numbered after another set show the real question number, for example "Câu 6 (1/5)".
- `FE/src/components/use-tab-scroll.ts`. The phone tabs remember each tab's scroll position.
- `FE/src/i18n/lesson-steps.ts`. Copy in EN/VI/ES/JA.

**Screens**

- **Reading:**
  - Questions are stepped and Check appears once every question has an answer.
  - Results replace the form with the full review list.
  - On desktop the passage and question panes scroll independently.
  - The local-only notice now sits at the top of the passage pane.
  - On phones the questions tab hides the title visually; it stays available to screen readers.
- **Listening:**
  - On desktop the player and transcript sit beside one exercise at a time, with "Chọn đáp án · 5 | Điền từ còn thiếu · 5" tabs in the exercise pane. The old long stacked page and the "jump to gaps" button are gone.
  - The quiz and the gap fill are stepped.
  - On phones the old floating audio dock became the mini-player inside the action bar.
- **TOEIC listening:** stepped. On phones the Part 3/4 script player sits in the action bar. Results replace the form.
- **Speaking:**
  - Shared lesson bar.
  - Guide | Recorder tabs on phones.
  - Record/Stop is the primary action in the bar; Delete sits at the opposite end from it.
  - On desktop the cards scroll inside one viewport.
- **IPA quiz:** Check and Next sit in the action bar, so the old 38px buttons become ≥48px on phones.
- **Saved-word quiz (dialog):** sticky `contained` bar.
- **Global:** on phones the back action becomes an icon (its accessible name is unchanged) on the same row as the tabs.

## Decisions taken from measurements

1. **Phone criterion.** On a 375×667 guest page the guest banner alone is 220px, and header + lesson bar + action bar take 188px more. So "the whole page ≤ 1 viewport" cannot be met. The actual need is "no up-and-down scrolling while answering". AC4 and the rules now say this, and the change was made before any evidence was recorded:
   - The current step lies between the lesson bar and the action bar.
   - Next does not change `scrollY`.
2. **Stepping threshold.** Most reading lessons have exactly 3 questions, so stepping applies to every set with more than one item, not "more than three".
3. **Desktop layout.**
   - The session panel is exactly one viewport tall below the header. An earlier "fill the remaining space" approach squeezed the question pane to 0px for guests at L size.
   - Signed-in pages do not scroll (ratio ≤ 1.0).
   - On guest pages the banner scrolls away once.
4. **Dictionary launcher on desktop.** It covered the Next button, so desktop sessions keep 74px of bottom clearance. A test now checks all action-bar buttons against the launcher at 640px and 1440px, at M and L.
5. **Measuring scroll in tests.** Playwright's `click()` scrolls sticky controls "into view" by itself, which shifted the measurement by 101px. Scroll measurements therefore use `dispatchEvent("click")`. This is recorded in the visual QA checklist.

## Verification

Final tree, recorded as UI-010-V1 `pass`. HEAD is d75560f with a dirty tree; the evidence record holds the fingerprint.

| Check | Result |
| --- | --- |
| Unit tests | 286/286 in 55 files |
| Lint | 0 warnings |
| Typecheck | Pass |
| Full Playwright (desktop, tablet, mobile, 18.4 min) | **814 passed, 0 failed**, 158 project-specific skips |
| Production build | 20 pages |
| `scroll-economy.spec.ts` | 20/20 |

- New spec `FE/tests/e2e/scroll-economy.spec.ts`. It checks:
  - in-place stepping between the sticky layers at 375×667 for reading, listening quiz and gap, and TOEIC Part 3 (light/dark);
  - sticky chrome ≤30% and primary buttons ≥48px at the bottom edge;
  - focus not obscured;
  - tab scroll restoration;
  - desktop page ratio ≤1 for signed-in reading, listening and speaking;
  - guest panel height ≤ the viewport below the header;
  - the dictionary launcher never covering an action (640/1440, M/L);
  - large text without horizontal overflow;
  - scoped axe checks.
- Existing unit and e2e specs were updated wherever they assumed every question was visible at once. They now step through the questions, using `FE/tests/e2e/lesson-steps.ts`.

## Issues found along the way

- `lesson-composition.spec.ts` (375px) still expected the dictionary launcher to hide on scroll. Phones have used the edge tab since commit e12c480, so this expectation was already failing before UI-010. The test now checks the edge tab.
- IPA quiz answer states had the same specificity as `.ipa-answer-option.*` in `globals.css`, so the winner depended on stylesheet order. Adding a shared import flipped the dark wrong-answer colour. The module rules are now prefixed with `.shell`.
- Several browser specs (`ui-009`, `locale-001`, `arch-002`) write screenshots into fixed historical evidence folders on every run. This session backed up `docs/reviews/evidence` before each full run and restored it afterwards. `scroll-economy.spec.ts` writes only when `UI010_EVIDENCE` names a run folder. Recommendation: gate the other specs the same way.

## Visual review and limits

- Captures are in [evidence/ui-010/2026-11-18-final](evidence/ui-010/2026-11-18-final/): 18 PNGs, 375/1440, light/dark, M/L.
- I (the agent) inspected 9 of them:
  - desktop reading, listening gap, and guest reading at L;
  - phone listening quiz, reading at L, speaking recorder, and TOEIC Part 3.
- That inspection led to two fixes: the gap step label, and the pane actions now being sticky on desktop.
- **Not yet done** (UI-010 stays `in_progress`):
  - V2: the full review matrix — 768px, S size, EN/ES/JA copy, reduced motion — plus the user's own visual review.
  - V3: a real-phone check of thumb reach, safe area and on-screen keyboard.
- Out of scope: the shadowing, dictation and teleprompter dialogs, and the Japanese screens.
