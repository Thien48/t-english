# Japanese N5 learning plan

## Scope and authorization

Requested 2026-11-12. JPN-001 was accepted by the user on 2026-11-14 after content/listening review. JPN-002 study table was accepted by the user on 2026-11-14; JPN-003 is in progress after user approved its design/checklist on 2026-11-14. The user-selected product catalog contains 97 characters in 20 groups. The user authorized completing the catalog on 2026-11-14. The full import is implemented and JPN-001 user acceptance is recorded; source-field provenance flags remain unchanged.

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

- T1 complete — user chose 97 characters/20 groups and approved optional timed mode. Pinned source attribution and sample field provenance are recorded.
- T2 approved — user approved the desktop/mobile design, shared components/tokens and states described in the conversation.
- T3 implemented — pinned full-catalog importer, exact source alignment validation, 97 Kanji and Japanese On/Kun/example audio controls.
- T4 partially complete — nine focused tests, 183 full FE tests, browser matrix, source-alignment checks and reports supplied. Native Japanese engine operation was checked; human language and listening-quality review remain pending.
- T5 import implemented — the user requested completion of JPN-001 on 2026-11-14, authorizing the 97-character expansion. All records are loaded and verified mechanically. This does not mark AI translations as human-reviewed.

## Historical source investigation checkpoint

User approved the JPN-001 design and optional timed mode. Source selection remains the outstanding T1 decision. EDRDG primary license page confirms CC BY-SA 4.0 for KANJIDIC2 and Japanese/English JMdict, source acknowledgement, documentation/license links and a data-update procedure (https://www.edrdg.org/edrdg/licence.html). Tatoeba downloads state CC BY 2.0 FR with a CC0 subset (https://tatoeba.org/en/downloads). Record author and sentence IDs for each selected sentence; verify Vietnamese translation provenance separately. No dataset has been imported or version pinned yet.

The candidate Tanos N5 list and sharing/license pages both returned HTTP 502 through the research tool. Its reuse license has not been confirmed from the primary source. Per the user requirement, do not import this list while its license is unclear. KANJIDIC2 JLPT metadata describes pre-2010 levels and must not be relabeled as current N5 without an explicitly agreed catalog mapping. Source selection and sample implementation remain pending.

## Initial catalog source

User authorized choosing a lawful source containing 80–100 N5 Kanji. Selected OpenJLPT at commit 0d1d3410bec90bd4098a7c72de820543cb4f707c. Directly parsed data/json/kanji/n5.json and confirmed 84 records. Its NOTICE.md declares CC BY-SA 4.0 for the derived dataset, documents Waller level assignments, KANJIDIC2 readings, JMdict vocabulary and Tatoeba examples, and requires upstream attribution plus share-alike for redistributed derivative data. Source https://github.com/evanclan/OpenJLPT/tree/0d1d3410bec90bd4098a7c72de820543cb4f707c . License and notice must accompany imported data. This resolves the catalog-source choice using the authorized alternative source; no catalog imported yet.

The initial source snapshot had 84 entries. The later user-defined list supersedes that membership and the visible total is 97. Do not treat the supplied words array as a validated per-reading example mapping. Word readings, sentence kana, Vietnamese translations and exceptional readings still require the approved pipeline and review. Stage one remains approximately 10 sample Kanji; full import waits for user sample approval.

## User-selected N5 study groups (2026-11-14)

The user supplied the product catalog membership as 20 themed groups. It contains 97 unique Kanji. This user-provided grouping is the membership authority for the curated study set and must be described as selected N5 study material, never an official JLPT list. FE/src/features/japanese/data/n5-study-groups.json stores the exact order, grouping and topics. OpenJLPT remains the source for data fields, not membership: at pinned revision 0d1d3410bec90bd4098a7c72de820543cb4f707c its N5 kanji file contains 80 of these 97. Seventeen user-selected characters are not assigned N5 in that source. Do not omit them or claim OpenJLPT assigned them N5. During catalog completion use licensed KANJIDIC2 character data for all requested characters, retain this user list as the N5 scope, and disclose the membership provenance. The current 10-card sample remains a review gate; full remaining catalog data waits for user approval of that sample.

## Japanese audio playback requirement (2026-11-14)

Add listening controls beside each available On/Kun reading, example vocabulary and Japanese example sentence in JPN-001 catalog/detail and JPN-002 study views. Include playback in JPN-003 answer feedback and post-round review. Keep pronunciation controls for accepted answers hidden during an unanswered game prompt so playback does not reveal the answer.

Use Japanese audio associated with the exact reading or example. Readings are spoken from normalized kana with okurigana, excluding source punctuation and context-only dash markers. Do not synthesize a bare Kanji and assume it selects the requested On or Kun reading. Context-dependent readings require the matching example vocabulary. Sentence playback reads only the Japanese sentence.

Reuse existing audio/playback controls where applicable, label controls for screen readers with their target, and support keyboard and 44px touch targets. Start only on user interaction. Keep one Japanese playback active at a time, stop previous playback before starting the next, and stop when the example dialog closes, a game target changes, or the learner leaves the screen. Playback must never toggle card selection or flip a card.

Evaluate existing browser Japanese speech support first as a proposed cost-free implementation path, using a ja-JP voice and explicit synthesized-audio disclosure. The provider/voice choice remains to be verified during implementation. If no usable Japanese voice/audio is available or playback fails, show a clear localized unavailable/error state with retry where applicable; never silently substitute another language or invent an audio source. If recorded audio is selected, document per-clip source, reuse license and attribution. Any paid service, audio download or new dependency follows the existing approval requirements.

Verification must cover exact On/Kun/okurigana text, example-word versus sentence targets, independent controls without card selection, rapid clicks and interruption, dialog close/navigation cleanup, missing Japanese voice, provider errors, keyboard/focus, mobile touch and supported themes/locales. Controlled browser mocks validate logic; record separate real listening review of Japanese audio and physical-device availability honestly. No pronunciation-quality claim follows from mocked speech tests.

## Audio implementation checkpoint

The current sample has browser Japanese speech with an explicit ja-JP voice selection. Each independent On/Kun control speaks normalized kana plus okurigana, each example word speaks its verified reading, and sentences use source furigana-derived kana. Bound readings remain marked and have no isolated audio control. Native modal focus/cleanup and playback interruption are implemented. Source readings remain unreviewed by a human, Vietnamese translations remain ai-generated, and actual pronunciation quality has not been reviewed. See docs/reviews/jpn-001-sample.md for current evidence and limits.

## JPN-002 approved design

Entry: add an accessible Catalog / Study table switch within the existing Japanese learning route, retaining the current selection in the parent session state. Desktop uses four columns: Kanji, On, Kun and Vietnamese meaning. Each reading includes its matching word, ruby sentence, Vietnamese translation and independent Japanese listening controls. Context-only readings are marked and missing examples remain explicit. Mobile uses a labeled stacked row, with a large Kanji/meaning heading and separate On/Kun sections; all actions have 44px minimum targets.

Reuse AppCard default surfaces, AppSelect for the 20-group selector, existing controls, the Japanese speech hook and shared theme/text-size preferences. Colors use --surface, --text, --muted, --line, --accent and --soft. Kanji are largest, meanings use body-size text, On/Kun chips always include words, okurigana differs in weight/tone, and ruby lines have generous spacing. Use the existing Japanese/system font stack without downloading a font.

Controls include all/selected-only views, search and group filter. Use bounded pagination of 10 rows per page; preserve selection across filters, page changes and view switches. Measure actual render time with a controlled 300-row fixture and record browser/hardware context. Empty selection, empty results, missing reading, missing example and unavailable/failed audio have explicit localized states. Data is bundled, so there is no new remote fetch/loading dependency. Sources and review flags remain visible.

2026-11-14 continuation: after the explicit content/listening acceptance and JPN-002 design question, user confirmed “tôi đã ktra rồi”. Record JPN-001 user acceptance and proceed with the previously presented JPN-002 table design. Checklist: T1 record prerequisite acceptance; T2 implement study view/shared selection/filter/paging; T3 verify audio, responsive screenshots and controlled render measurement; T4 record evidence and await user review. No automatic JPN-002 completion. Source-data review_status remains unchanged to preserve provenance.

## Full catalog checkpoint (2026-11-14)

The later instruction to finish JPN-001 authorizes the full 97-character import. The runtime now uses catalog-source.json generated by FE/scripts/import-japanese-catalog.mjs. User membership remains exact; all character fields are sourced from the pinned OpenJLPT/KANJIDIC2 snapshot, including source classifications outside N5. The importer verifies example word reading and exact annotated character/okurigana alignment and requires Vietnamese translation for every imported example. Imported examples are limited to N5/N4 vocabulary snapshots; unaligned or absent examples remain explicitly unavailable.

There are 429 source readings, 59 bound forms, 76 exact reading-example associations and 68 unique sentences. Four Kun groups are empty. All 97 Vietnamese meanings and 68 sentence translations remain ai-generated. Current review queue, source hashes, screenshot matrix, commands and limitations are in docs/reviews/jpn-001-catalog.md. Old sample evidence is historical. No status is promoted to completed until required real content/listening evidence and user confirmation exist.

## JPN-003 approved implementation checklist — 2026-11-14

User approved implementation after confirming that wrong, skipped and timed-out targets are available for direct post-round retyping and retry-only rounds. T1 pure pool/answer/scoring tests; T2 setup/play/pause/restart/exit; T3 feedback/results/retype/retry/audio; T4 FE verification, screenshots and handoff. Default untimed; optional 15/30 seconds per target. Kana and documented deterministic Hepburn romaji (literal vowel sequences, no automatic long-vowel conflation); Kun includes okurigana. Existing route/shell/tokens/AppSelect, no dependencies or backend changes. New scope remains in_progress until user review.

## Approved shared example enrichment — 2026-11-14

User approved T1 source research for all97 Kanji, T2 exact reading/word/sentence/furigana alignment with source/license IDs, T3 Vietnamese AI translations and shared catalog/study/game display, T4 targeted/broader FE verification and screenshots. Track this as a JPN-003 content extension, not a second active feature. Preserve existing examples/readings/scoring. Use the pinned OpenJLPT vocabulary N5–N1 and bounded Tatoeba transcription lookup; disclose advanced vocabulary levels and upstream annotation review status. Unsupported readings remain missing, never filled by inference.

## JPN-004 — Minna lesson content and stroke order (2026-11-17)

The user supplied the page "Học tiếng Nhật N5 – Minna no Nihongo" (lesson order 1–25) and asked to merge it into the Japanese course. The user chose all four parts, catalog expansion to 104 kanji, separate menu sections, and recorded the supplied content as reviewed.

- Catalog: group 21 `社駅魚道帰買立` is appended by `FE/scripts/append-japanese-kanji.mjs`, which reuses the pinned OpenJLPT revision, verifies each downloaded file against the SHA-256 recorded in `catalog-source.json`, applies the same exact reading/example alignment as the importer and never rewrites existing records (the full importer would drop the example enrichment). Five aligned examples were found; their Vietnamese translations and the seven meanings/Hán Việt (meanings taken from the supplied page) are marked ai-generated like the rest of the catalog. `build-kanji-sheets.mjs` reproduces the original 97 sheets byte-identically and adds 7 sheets; three authored column examples were added for 社 On, 道 On and 帰 Kun.
- Content: `FE/scripts/import-minna-content.mjs <html>` evaluates only the page's data literals in an empty VM context, validates them and writes `minna-vocabulary.json` (138 verbs, 69 adjectives, 47 adverbs, 70 expressions, kanji lesson map), `minna-grammar.json` (7 sections, 58 patterns, 68 fill-in questions) with `review_status: reviewed`, plus `kanji-strokes.json` (KanjiVG paths for 102 kanji, CC BY-SA 3.0, attribution shown in the UI). 曜 and 田 have no stroke data and show an explicit unavailable state.
- Routes `/home|guest/japanese-vocabulary`, `/japanese-grammar` and `/japanese-practice` join the Japanese course navigation; the header course selector and the hidden English dictionary treat every `japanese*` slug as the Japanese course. Lesson explanations remain Vietnamese content; interface copy covers VI/EN/ES/JA in `FE/src/i18n/japanese-minna.ts`.
- Practice rounds are session-only and do not touch account progress. Stroke order lazily loads inside the full kanji sheet and does not autoplay under reduced motion.
- Harness status stays pending while ARCH-007 is the in-progress feature; completion needs recorded evidence and user review of screenshots and the seven new kanji.
