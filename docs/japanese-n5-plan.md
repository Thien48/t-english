# Japanese N5 learning plan

## Scope and authorization

Requested 2026-11-12. This session records the Japanese learning expansion in the Harness. Product implementation starts with JPN-001 in a subsequent scoped task. All three features remain pending with empty verification evidence.

Add a Japanese learning entry to Home and the existing learning navigation. Reuse T-English tokens, AppCard, accessible controls and existing responsive shell. English learning and the interface-language preference remain independent of the subject being studied.

Proposed first-release defaults are guest access, session-only selections/results and Vietnamese learning explanations. Keep existing interface locales supported. Account synchronization, learning streak credit and database changes require their own future scope. No new provider, dependency or paid service is required by this plan.

## Course entry update — 2026-11-13

The user requested separate English and Japanese learning areas. Root resolves the existing session and opens the course chooser at `/home` (account) or `/guest` (visitor). English opens `/home/english` or `/guest/english`, retaining existing English activity URLs. Japanese opens the existing `/home/japanese` or `/guest/japanese` Kanji catalog. The header course selector navigates between these routes independently of the UI locale. The logo returns to the chooser; direct activity links and browser history continue to work, and reloading retains the course through its URL.

Japanese navigation contains Kanji only; English navigation excludes Japanese. The English floating dictionary is hidden on the chooser and Japanese route. Both guest and account flows use the existing authorization boundaries. This navigation change does not approve the sample translations or full catalog import; those content gates remain pending.

## JPN-001 — Catalog and Home entry

- Add the Home entry “Học tiếng Nhật” and a Kanji N5 catalog using existing navigation conventions. Inspect applicable FE instructions and route/session conventions before choosing the route.
- Show the versioned curated study catalog, its total count, search and individual selection, select all filtered results, clear selection and selected count. Selections survive filtering and switching study modes within the current session.
- Distinguish a kanji character from its example vocabulary. Each record has a stable ID, character, Vietnamese meaning, grouped On/Kun readings and source/license metadata. Each reading has applicable example vocabulary, kana reading, Japanese example sentence and Vietnamese translation.
- Establish and document a reusable licensed source and the exact catalog membership before implementing content. Review reading classification, examples and translations. Pin the source/version and publish attribution. The JLPT does not publish current vocabulary/kanji specifications, so describe coverage as a curated N5 study set and avoid an unsupported official or exhaustive examination claim. [JLPT FAQ](https://jlpt.jp/sp/e/faq/index.html)
- A reading group may be empty. Show an explicit unavailable state and exclude it from exercises. Never invent an On/Kun reading to fill a cell. Compound-specific and exceptional readings must be marked and excluded from generic character-reading answers unless explicitly modeled.

## JPN-002 — On/Kun study table

- Display columns for Kanji, On readings, Kun readings and Vietnamese meaning.
- Under each applicable reading, show example vocabulary and a complete Japanese sentence with kana support and Vietnamese translation. Associate every example with the exact reading it demonstrates.
- Provide all-catalog and selected-only views. Use stacked labeled rows on narrow screens while preserving all four fields. Wrap long sentences without page-level horizontal overflow.
- Present On in katakana and Kun in hiragana, with okurigana visually distinguished where applicable. Display explanatory empty states when a reading or example is unavailable.

## JPN-003 — Typing shooter review

- Start from selected kanji, with an explicit option to practice the complete catalog. Choose On, Kun or mixed practice. Prevent starting an empty eligible pool and explain why.
- Show one active target with its Kanji and requested On/Kun category. Type an answer and submit to fire. Correct answers hit and advance the target. Incorrect answers show the submitted reading, accepted answers and explanation before advancing. Animate targets/projectiles using the existing stack.
- Proposed input default accepts kana and explicitly documented romaji aliases. Normalize surrounding whitespace, Unicode width and hiragana/katakana equivalence. Preserve long vowels, small kana, gemination and other meaningful differences. Never submit during IME composition. Show the expected answer convention before play, including whether okurigana is included.
- Accept every curated equivalent reading in the requested category when the prompt contains only a character and category. If a specific vocabulary example disambiguates the prompt, accept only readings valid in that context. Score at most once per target, prevent duplicate submissions and keep keyboard focus on input.
- Shuffle eligible character/category targets without accidental omission. Include pause/resume, restart, exit and round completion. Pause on hidden tabs, retain the active answer and offer a reduced-motion/static-target experience. Mobile users must be able to type and submit with the software keyboard visible.
- Show correct/attempted totals, percentage and wrong-answer review with Kanji, category, submitted/accepted readings and relevant examples. The round stays in memory and does not update account progress.

## Implementation and verification order

1. JPN-001 depends on completed UI-007 and GUEST-001. Run its feature-context command, inspect relevant sources, then implement catalog and entry only.
2. JPN-002 depends on JPN-001 and adds the study table.
3. JPN-003 depends on JPN-002 and uses the same reviewed catalog and selection model.

For each scope use STANDARD mode, targeted content/component tests first, then affected FE lint, typecheck, unit tests, production build and browser checks under the existing verification workflow. Read the frontend skills when implementing UI. Do not install dependencies automatically.

Required browser coverage includes guest and signed-in navigation, 375/768/1440px layouts, light/dark themes, S/M/L text sizes, keyboard focus, reduced motion and no horizontal overflow. Capture and review screenshots for each new screen. Required content review covers source reuse rights, membership, every reading/example association and translations. Game checks additionally cover multiple accepted readings, normalization, IME composition, wrong-category answers, empty pools, duplicate submits, pause, restart, exit and final totals. Record actual evidence before completing each feature.

## Decisions to validate during implementation

The exact catalog/source, Japanese content review and romaji alias convention must be established in JPN-001 and reused by later scopes. Session-only storage, guest access and the game interaction defaults above are planning assumptions for the first release and can be adjusted by the user before implementation.

## Approved workflow supplement and post-round review

The user's supplementary requirements and subsequent checklist confirmation govern this plan. Implement one scope at a time and await user confirmation before the next scope. Present the screen design and unresolved decisions before coding each scope. JPN-001 first delivers a data pipeline and approximately 10 sample Kanji plus content review report; load the catalog only after sample approval. Completion requires actual required evidence and user confirmation. New dependencies or font downloads require approval.

Use source-derived readings, vocabulary and sentences, with provenance, source version/download date, license, attribution and share-alike obligations recorded. Candidate sources are KANJIDIC2, JMdict and Tatoeba, subject to license verification. Exact N5 membership source still needs user approval. Label the product “bộ kanji N5 tuyển chọn”. Track review_status as source, ai-generated or reviewed at content-field level where provenance differs; list all unreviewed content. User is the proposed content reviewer, subject to confirmation. Never invent readings or examples from memory. AI translations must be flagged.

Automated content checks must cover unique IDs, required fields, On katakana including prolonged sound mark, Kun hiragana with defined separate okurigana, correct Kanji in example vocabulary, explicit mapping to the specific reading rather than any matching reading, empty groups, exceptional compound exclusions, sentence kana and Vietnamese translations. Report total Kanji, empty On/Kun groups, example counts per source and unreviewed records. Mechanical checks do not replace linguistic review.

Proposed answer defaults remain kana plus documented romaji aliases, Kun including okurigana and at most one vocabulary example and one sentence per reading. Confirm these with the concrete source decision before code.

JPN-003 adds post-round review for incorrect, skipped and timed-out targets, with distinct outcome labels. Show Kanji, requested reading category, submitted/accepted answers, Vietnamese meaning and source-linked examples. Allow revealing answers and immediate retyping, plus a new round containing only these targets. Retrying does not rewrite original round results. A character/category pair is retained once in the retry pool; preserve context-specific prompts where needed. Empty review pools show a completion state.

Normal play has no hard timer, lives or game over and offers “Chưa nhớ”. The user approved optional timed mode together with the JPN-001 design. Keep normal mode untimed by default. If approved, timeout is recorded as “Chưa kịp trả lời”, distinct from an incorrect answer. Incorrect answers wait for an explicit continue action. Enter submits outside IME composition, Escape pauses. Reduced motion retains all functions.

Each scope report must list changed files; actual test/lint/typecheck/build commands and outcomes; screenshots of every new screen at 375/768/1440px in light/dark and S/M/L with paths; keyboard/focus/reduced-motion/overflow results; content counts and review queue; unverified items/risks; and deviations from approved design. JPN-002 must use bounded rendering such as pagination and report measured render performance with dataset and environment.

## Checklist checkpoint

- T1 in progress — requirements recorded; exact source and timed-mode decision pending.
- T2 approved — user approved the desktop/mobile design, shared components/tokens and states described in the conversation.
- T3 pending — pipeline, validators and approximately 10 source-backed sample Kanji.
- T4 pending — verification, screenshots and content report, then user sample approval.
- T5 pending — load the chosen catalog after approval and verify again.

## Source investigation checkpoint

User approved the JPN-001 design and optional timed mode. Source selection remains the outstanding T1 decision. EDRDG primary license page confirms CC BY-SA 4.0 for KANJIDIC2 and Japanese/English JMdict, source acknowledgement, documentation/license links and a data-update procedure (https://www.edrdg.org/edrdg/licence.html). Tatoeba downloads state CC BY 2.0 FR with a CC0 subset (https://tatoeba.org/en/downloads). Record author and sentence IDs for each selected sentence; verify Vietnamese translation provenance separately. No dataset has been imported or version pinned yet.

The candidate Tanos N5 list and sharing/license pages both returned HTTP 502 through the research tool. Its reuse license has not been confirmed from the primary source. Per the user requirement, do not import this list while its license is unclear. KANJIDIC2 JLPT metadata describes pre-2010 levels and must not be relabeled as current N5 without an explicitly agreed catalog mapping. Source selection and sample implementation remain pending.

## Selected catalog source

User authorized choosing a lawful source containing 80–100 N5 Kanji. Selected OpenJLPT at commit 0d1d3410bec90bd4098a7c72de820543cb4f707c. Directly parsed data/json/kanji/n5.json and confirmed 84 records. Its NOTICE.md declares CC BY-SA 4.0 for the derived dataset, documents Waller level assignments, KANJIDIC2 readings, JMdict vocabulary and Tatoeba examples, and requires upstream attribution plus share-alike for redistributed derivative data. Source https://github.com/evanclan/OpenJLPT/tree/0d1d3410bec90bd4098a7c72de820543cb4f707c . License and notice must accompany imported data. This resolves the catalog-source choice using the authorized alternative source; no catalog imported yet.

Use the label “Bộ kanji N5 tuyển chọn · 84 chữ”. Do not treat the supplied words array as a validated per-reading example mapping. Word readings, sentence kana, Vietnamese translations and exceptional readings still require the approved pipeline and review. Stage one remains approximately 10 sample Kanji; full import waits for user sample approval.
