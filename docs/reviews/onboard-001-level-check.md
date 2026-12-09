# ONBOARD-001 – Level check and suggested starting path

Date: 2026-11-18. Mode: STANDARD. Base revision `d75560f` (dirty tree, shared with UI-010 work).

## What changed

- **Level check** (`FE/src/features/onboarding/`):
  - `level-check.ts` holds the content and rules:
    - 8 original items: 2 A1, 3 A2, 3 B1, covering grammar, vocabulary and short reading.
    - Each item has an "I don't know yet" option, to discourage guessing.
    - Scoring maps the answers to A0, A1, A2 or B1.
    - It suggests a first lesson for each skill at that level.
    - The result is stored locally, versioned, with a parser that rejects malformed records.
  - `level-check-panel.tsx` (`LevelCheckGate`) shows one of three states on the English home and the guest home:
    - first visit: an offer with *Start* and *Skip*;
    - after skipping: a short reminder with *Take the level check*;
    - after the check: the result, with *Retake* and *Change level*.
  - While the check runs it replaces the rest of the page. It shows one question per step, with *Previous* and *Next* in the shared `LessonActionBar`: fixed in the thumb zone on phones, sticky on wider screens.
  - `use-level-check-record.ts` reads and writes `localStorage` through `useSyncExternalStore`:
    - No server write and no account persistence (AC2).
    - If storage is blocked, the result is kept in memory for the current visit.
    - Nothing renders before hydration; a placeholder reserves the space, so the offer does not flash for returning learners.
- **Lesson deep links**:
  - `FE/src/components/use-lesson-param.ts` opens `?lesson=<id>` once after hydration, then removes the parameter with `history.replaceState`.
  - It is used by Reading (all three collections), Listening (opens the vocabulary preview first) and Speaking.
  - The page is not wrapped in a `useSearchParams` Suspense boundary, so the prerendered library HTML is kept.
- **Copy**: `FE/src/i18n/level-check.ts` in EN/VI/ES/JA.

## Scoring rule

| Level | Rule (8 items) |
| --- | --- |
| B1 | ≥ 7 correct and ≥ 2 of the 3 B1 items |
| A2 | ≥ 5 correct and ≥ 2 of the 3 A2 items |
| A1 | ≥ 3 correct, or both A1 items |
| A0 | anything else |

Each band also needs correct answers at its own level, so lucky guesses on hard items cannot lift a beginner. The result says it is a quick guide, not a test score, and the learner can change it by hand (recorded as `source: "manual"`).

## Suggestions

| Level | Order | Reading | Listening | Speaking |
| --- | --- | --- | --- | --- |
| A0 | IPA first | A morning at the café (A1) | — (the easiest listening lesson is A2) | Introduce yourself |
| A1 | IPA first | A bag at the library | The Fox and the Grapes (A2) | Describe your daily routine |
| A2 | IPA last | A different way to travel | The Horse and the Groom | Make weekend plans |
| B1 | IPA last | A garden that changed the plan | The North Wind and the Sun | Make weekend plans (highest topic, A2) |

Titles are copied into the plan so the home page does not load the lesson catalogs. A unit test checks every id, title and level against the shipped catalogs.

## Verification

- Unit tests:
  - `tests/unit/level-check.test.tsx` (13): item integrity, scoring for every band and the guessing guard, suggestions against the catalogs, storage parsing, copy in four locales, and panel journeys (offer and skip, required answer, step focus, back and stop, result links, manual change, retake, guest links, blocked storage).
  - `tests/unit/lesson-param.test.tsx` (4): reading, listening, speaking and an unknown id.
- E2E `tests/e2e/level-check.spec.ts` on desktop, tablet and mobile:
  - guest take → open the suggested lesson → reload → retake, with axe in light and dark;
  - skip is remembered;
  - a signed-in learner gets `/home` links and changes the level by hand;
  - phone: fixed bar, primary button ≥ 48px, last option above the bar;
  - desktop: *Next* stays in view below the guest banner.
- Review captures: `docs/reviews/evidence/onboard-001/2026-11-18/` (36 PNGs).
  - 375, 768 and 1440 px, light and dark, at M text size;
  - L at 375 and 1440 px, S at 375 px;
  - EN, ES and JA at 375 px;
  - reduced motion emulated.
  - Each case shows the offer, the quiz and the result.
- One visual fix came from the captures: the desktop quiz bar was below the fold under the guest banner. It is now sticky.

## Limits

- The check uses text only: no listening or speaking items, because placement audio would need recorded clips with rights (see the course authoring guide). It estimates reading and grammar level, not exam scores.
- Eight items give a rough band. COURSE-001 and TEST-001 add proper unit checkpoints later.
- The result is not synced across devices or accounts (out of scope; AC2).
