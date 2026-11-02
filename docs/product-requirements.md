# Product requirements

This describes the intended platform. The source-level baseline is in [architecture](architecture.md); feature readiness is owned exclusively by [the backlog](../harness/feature_list.json). Harness approval does not authorize product implementation.

## Learning experience

- English learning across IPA pronunciation, listening, reading, writing, speaking, and interactive exercises.
- English vocabulary/explanations with Vietnamese and Spanish translations; EN/VI/ES UI with consistent keys, fallback behavior, and correct document/content language attributes.
- Interactive IPA selection with examples and reference audio, microphone practice, and later pronunciation feedback. Feedback must disclose its limitations and distinguish provider failures from learner performance.
- Responsive mobile/tablet/desktop layouts, light/dark/system theme, keyboard operation, visible focus, accessible names, loading/error/empty/unauthenticated states, and reduced-motion support. Target WCAG 2.2 AA; automated scans supplement manual keyboard/screen-reader checks.
- Existing sample explanations are authored content, not automatic translation. Reference-audio licensing and content completeness require review before publishing new material.

## Reading practice (READING-001)

The protected `/home/reading` page offers six original A1/A2/B1 sample texts with level filters, EN/VI/ES support, highlighted vocabulary, comprehension questions, local result review and retry. The UI explicitly states that answers are cleared when leaving or reloading and do not write grades, learning progress or streaks. Content is bundled with the frontend; database-backed lesson publishing and trusted exercise submissions remain separate work.

## Reading vocabulary (READING-002, completed)

Six original A1/A2/B1 readings include highlighted contextual vocabulary with VI/EN/ES meanings, IPA and browser synthesized speech. Keyboard/touch dialogs, bounded passage selection and manual lookup support explicit dictionary lookup and save/remove. The V13 owner-only word notebook persists across reloads/devices through the authenticated account and appears in Vocabulary alongside existing shared-catalog saved words. First saved meaning remains until removed/re-saved. External lookup uses fixed Dictionary API/MyMemory hosts with bounded requests, attribution, partial/error states and no passage/identity transfer. User-approved local activation completed after disposable tests and validated backup; see [the migration plan](migrations/0009-reading-002-word-notes.md) and [focused review](reviews/reading-002-security.md). Physical-device speech/selection and live Google login remain manual checks; provider availability/IPA completeness is not guaranteed.

## Listening practice (LISTENING-001)

The protected `/home/listening` and public `/guest/listening` now use four bundled human-read LibriVox fables, with suggested A2/B1 levels, transcript, localized summaries and exactly ten questions per lesson. Each recording credits its reader and links the source/rights policy. A keyboard-accessible timeline shows actual recording time; Stop and0.75×/1× controls are available. See [human audio provenance and timing](listening-audio.md). Results remain session-only and do not update progress or streaks.

## Sentence dictation (LISTENING-002)

Each Listening card offers a compact dictation dialog with three exact excerpts and matching timestamp cues from the human recording. Explicit play/Stop and0.75×/1× support a bounded500-character response. Comparison ignores capitalization, punctuation and extra whitespace while preserving word order. Incorrect attempts can be edited/rechecked or revealed. The round distinguishes independent matches from answer-assisted practice; restart/close/reload clear answers. Native modal focus/Escape, EN/VI/ES and responsive themes remain supported. No pronunciation assessment, storage or backend change.

## Ten-question listening and gap fill (LISTENING-003)

Each human-recorded Listening lesson has five MCQs with three choices, exact supporting transcript excerpts and EN/VI/ES explanations. Missing-word questions6–10 appear inline with one blank, bounded80-character input and a replay button. Replay seeks the same media element to verified start/end timestamps and pauses at the excerpt end; rapidly selecting another range replaces the current one. A visible timeline can be scrubbed with keyboard or pointer. The full transcript also has minute:second buttons for each ordered segment; activating a row seeks and plays from there to the end of the recording. The currently playing segment is highlighted from actual media time. There is no autoplay or synthesized fallback. All five answers in each section are required before checking; review/retry is volatile. Full-excerpt dictation remains a separate popup. See LISTENING-004 [audio provenance](listening-audio.md).

## Teleprompter (TELEPROMPTER-001)

The protected `/home/teleprompter` page offers two original A1/A2 reading-aloud samples or up to 6,000 characters of custom English plain text. Explicit automatic scrolling supports pause/restart, font size, adjustable pixel speed and scroll progress. Manual scrolling, backgrounding and resizing pause automation; no autoplay is used. Short texts can be read manually. Custom text and position are volatile within the current page visit: no upload, recording, pronunciation scoring, account storage or learning-progress/streak writes. Controls follow VI/EN/ES and remain keyboard accessible with reduced motion.

## Saved word practice (VOCAB-001)

Vocabulary offers an accessible flashcard dialog for the reading-notebook words currently loaded on the page. Load additional pages before opening to include more words. English headword, IPA and explicit synthesized playback appear first; Show meaning reveals the saved localized meaning and example, with honest fallback when a translation/IPA is missing. Review again moves the word to the queue end; I remember removes it from the current round. Progress counts distinct remembered words, with completion/restart and keyboard focus restoration.

Practice is self-assessment within the current visit only. Closing, reloading, leaving or changing account clears the round. It does not persist a mastery grade, modify notes, schedule spaced repetition or grant streak credit. Existing account notebook save/remove and shared-catalog vocabulary remain available. No new endpoint, provider, database migration or dependency is introduced.

## Saved vocabulary quiz (VOCAB-004)

Account Vocabulary offers a quiz alongside flashcards. Setup reports loaded and usable word counts; choose an integer from 5 to the usable count. Only unique English terms with a nonempty meaning in the current locale are eligible. Load more notebook pages before opening to expand the pool. Multiple choice requires four distinct normalized meanings and uses four shuffled options with one matching answer; typed mode compares the full saved meaning after NFC, case, whitespace and surrounding-punctuation normalization, without synonym grading. The UI explains this matching rule.

Each round shuffles a no-duplicate subset. Check reveals the expected answer, then Next advances. Results show correct count, rounded percentage and every incorrect answer beside its saved meaning. Restart generates a fresh shuffled round; changing setup, closing, reload, leaving, account remount or locale change discards the previous round. Quiz state remains in memory, with no score/mastery/streak writes, additional API or migration. Existing owner-scoped notebook loading and errors remain authoritative.

## Speaking Lab (SPEAKING-001)

The protected `/home/speaking` page offers three original A1/A2 speaking topics: introductions, daily routines and weekend plans. Each includes an English prompt, localized idea guide, optional sample text with explicit synthesized-English playback, and a session-only self-review checklist. It does not assess or score pronunciation. Learners may invent details.

Optional microphone capture is started explicitly, limited to60seconds and8MiB per recording. Stop, replay/Stop, re-record and delete are available, with visible pending/recording/playing/error states. Sample playback and recording/replay cannot overlap. A failed or oversize replacement preserves the earlier successful take. Audio exists only as an in-memory Blob/object URL during that topic visit, not IndexedDB/localStorage/account storage; topic exit, navigation, reload or account change discards it. No upload, provider assessment, grade/progress/streak write or download is introduced.

Release microphone tracks, timers, audio playback and object URLs on exit; discard partial capture and stop permission grants that arrive late. Unsupported media, permission denial, constructor/capture/size/empty/playback failures have safe retry states. Device microphone quality/voices are not certified by controlled automated tests. No backend/schema/dependency change.

## Guest learning (GUEST-001)

Login offers Continue as guest, linking to the public `/guest` learning area. Ready IPA, Reading, Listening, Speaking and Teleprompter content is reused with a visible localized Guest mode notice. Guest pages do not request an account profile, create an authenticated principal or weaken `/home`/admin/private API guards. Ready content remains available if the backend profile service is unavailable.

Guest IPA remains0 Done with disabled account-completion controls; no completion API read/write or focus reload. Guest recordings use only the current practice memory, never read/write/delete the existing IPA IndexedDB cache, and disappear on closing practice. Guest Reading authored meanings/IPA/speech work locally; personal save and non-authored online lookup require login. Vocabulary shows a login gate; profile/history guest routes do not exist. Guest navigation omits personal history/profile menus.

No streak, completion, notebook or private API/cache requests originate from guest learning, even when a genuine account cookie exists. Guest preference for language/theme may still persist; exercise answers and recordings remain volatile. Guest login links disable prefetch to avoid background profile lookups. Returning to an account uses the unchanged real session/Google flow; no guest results merge into the account.

On guest screens up to760px, standalone header sign-in/language/theme controls are grouped into a Guest settings dropdown. It has visible localized labels, sign-in, native language selection and light/dark toggle. Escape returns focus to its trigger; outside click and switching to desktop close it. Opening settings closes the mobile lesson sidebar. Desktop guest and authenticated headers keep direct controls. Locale/theme preferences persist through existing providers.

This is a public learning mode, not a second authentication provider or a security role. A user with an existing valid account cookie still has that account's backend authorization if they deliberately call private APIs directly; guest UI ignores it. No backend/schema/dependency changes.

## Accounts and ownership

- Google sign-in, one local account for each known external identity, returning-user recognition, deliberate account linking, persistent bounded sessions, and server-side logout.
- Profile fields: display name, avatar, contact email, preferred language, and learning timezone. Changing profile email must never change login identity. Avatar URLs are untrusted data, not an instruction to fetch arbitrary server-side URLs.
- Protected routes improve navigation; protected backend APIs enforce access. Personal data is never selected by trusting a frontend owner ID.
- Account deletion requires recent authentication and CSRF protection, invalidates sessions, and removes owned data under the retention policy. It does not delete shared educational content or the user's Google account.

## Personalized learning

- Save/resume unfinished lessons, explicit completion, and version-aware progress updates.
- Immutable exercise attempts with server-evaluated results, timestamps, duplicate-request handling, and personal history pagination.
- Streaks count qualifying learning days in an explicitly selected timezone; merely signing in or opening a page does not qualify. See [database rules](database-design.md).
- Idempotent save/remove vocabulary and a personal list.
- IPA completion follows the learner’s explicit mark/unmark action and syncs to their account across reloads/devices, independently of quiz results or recordings. Quiz results remain local practice; completion flags do not award streaks.
- Personal dashboard reads the authenticated user's data only. Shared frontend/server caches must not carry data between accounts.

## Delivery dependencies

Implement one tracked feature at a time. Recommended order: `FOUNDATION-001`, `DATA-001`, `AUTH-002`, `AUTH-001`, `AUTH-003`, `AUTH-004`, `USER-001`, `CONTENT-001`, then progress/history/vocabulary/streak work. The public IPA chart can proceed independently after verification foundations; recording precedes pronunciation feedback. No private learning release before the authentication/session/authorization chain is verified together.

The twelve requested feature IDs are retained. Three prerequisite records make test tooling, identity schema, and content schema visible. Listening/reading/writing/speaking lesson authoring, translation providers, account deletion implementation, and advanced account linking need separately scoped backlog entries when scheduled; their requirements here do not imply implemented features.

## Policy decisions before affected features

| Decision | Proposed direction / unresolved detail |
| --- | --- |
| Hosting | One external HTTPS origin routing to FE and BE; actual domain/provider unset |
| Session lifetime | Propose seven-day idle and thirty-day absolute limit; confirm before AUTH-003 implementation; sensitive operations require recent reauthentication |
| Streaks | Confirmed for PROGRESS-003: accepted exercise submission or newly validated lesson completion; freeze streak timezone during an active streak; progress panel shows current/longest streaks and effective timezone, with profile setup prompt if unset |
| Retention | Keep learning data while account exists; proposed removal within 30 days after deletion and backup expiry within 30 days; approve operational policy before release |
| Recording | Browser-local recording initially; no upload/persistence without an explicit feature and consent flow |
| Feedback | Provider, languages/accents supported, score interpretation, cost limits, and audio deletion policy undecided |
| Content | Stable versioned lessons/exercises/vocabulary; final authoring and reference-audio model belongs to CONTENT-001/IPA-001 |

## Non-goals of harness setup

No Google credentials, endpoints, UI, product dependencies, migration SQL, database execution, deployments, or commits. The AUTH-001 walkthrough in [verification](verification.md) demonstrates planning and evidence requirements only.

## Pre-listening vocabulary (LISTENING-006)

All Listening lesson/gap/dictation entries now show a vocabulary preparation step before opening exercises. Each current lesson has6 contextual words, reference British IPA, EN/VI/ES meanings and explicit short human-recording playback. Words play one at a time and stop at the excerpt boundary. Continue/back remain usable without mastering every word and if audio fails. No words/progress are saved. The LISTENING-007 content batch follows [the harness authoring contract](../harness/listening-authoring.md), required vocabulary types and all-catalog content assertions.
