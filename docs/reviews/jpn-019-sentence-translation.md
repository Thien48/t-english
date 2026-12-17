# JPN-019 sentence translations

Implemented on 2026-12-17 at 882f8e2 with uncommitted changes. User confirmed both Minna N5/N4 and Riki N5. STANDARD mode.

## Behavior and data

- Both home and guest routes use the same two course components. A shared reader offers an off-by-default sentence mode with independent show/hide buttons and Vietnamese translations beneath Japanese text. Changing lessons resets the mode. Full-passage translation, furigana, speech and questions remain available.
- Explicit pairs cover 50 Minna and 23 Riki passages, 673 reading units in total. Dialogue turns and list entries retain their source text. Quoted narrative stays together when its surrounding clause completes the sentence. No runtime punctuation-based translation matching or external service.
- Most translations reuse existing text verbatim. Riki lesson 2 adds translations for どうぞ and the parenthesized alternative request. Lessons 11 and 19 split merged translations into their Japanese sentences. These adaptations are AI-written and await user review. The original full translations remain unchanged.
- Controls have VI/EN/ES/JA copy. Learning translations stay Vietnamese in every UI locale.
- The pre-existing JSON import for Minna answer-note provenance inferred string instead of the literal ai. A local ReadingPassage[] assertion fixes that compilation blocker without changing the data or runtime behavior.

## Verification

- PASS scoped ESLint and npm run typecheck.
- PASS 20 unit/component tests across japanese-sentence-translation, japanese-reading and japanese-riki. Every source passage is checked for complete Japanese text coverage and valid furigana. Existing translations are checked for loss except the three explicitly adapted Riki lessons. Interaction checks cover independent reveals, whole translation and reset on lesson change in both screens.
- PASS 36 Playwright tests across japanese-sentence-translation.spec.ts, japanese-reading.spec.ts and japanese-riki.spec.ts. Desktop 1440×900, tablet 768×1024, mobile 390×844, light/dark, M/L, keyboard, no horizontal overflow, 44px controls and axe A/AA. The browser run builds the fixture app.
- Visual inspection passed for reading-light-desktop, riki-dark-desktop, reading-dark-tablet, riki-light-tablet, reading-light-mobile and riki-dark-mobile. Captures are under docs/reviews/evidence/JPN-019/sentence-translation. Six other captures were saved but not visually inspected. The optional sentence list deliberately scrolls vertically with the length of the passage.
- PASS git diff --check and scoped UI detector (no findings).
- The first typecheck/browser attempt failed on the provenance type and unsupported exact options in the new Testing Library tests. Both were corrected before the passing runs.
- Global harness verification remains FAIL on historical evidence files missing locally or changed since their manifest entries. Historical entries were preserved. No unrelated application failure was found by the scoped checks.
- Full unit and full --frontend suites not run. Scope is local to Japanese reading. Authenticated routes were confirmed to share the renderer but not separately exercised in browser. Physical devices, external speech playback and screen-reader testing were not performed.

## Review

Open either Japanese reading section, enable Dịch từng câu, then select Dịch câu 1. Review Riki lessons 2, 11 and 19 for the adapted translations. No commit or push performed. Existing CONTENT-018 and IPA changes remain in the working tree.
