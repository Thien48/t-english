# Product requirements

This describes the intended platform. The source-level baseline is in [architecture](architecture.md); feature readiness is owned exclusively by [the backlog](../harness/feature_list.json). Harness approval does not authorize product implementation.

## Learning experience

- English learning across IPA pronunciation, listening, reading, writing, speaking, and interactive exercises.
- English vocabulary/explanations with Vietnamese and Spanish translations; EN/VI/ES UI with consistent keys, fallback behavior, and correct document/content language attributes.
- Interactive IPA selection with examples and reference audio, microphone practice, and later pronunciation feedback. Feedback must disclose its limitations and distinguish provider failures from learner performance.
- Responsive mobile/tablet/desktop layouts, light/dark/system theme, keyboard operation, visible focus, accessible names, loading/error/empty/unauthenticated states, and reduced-motion support. Target WCAG 2.2 AA; automated scans supplement manual keyboard/screen-reader checks.
- Existing sample explanations are authored content, not automatic translation. Reference-audio licensing and content completeness require review before publishing new material.

## Reading practice (READING-001)

The protected `/home/reading` page offers two original A1/A2 sample texts with level filters, EN/VI/ES support, vocabulary, comprehension questions, local result review and retry. The UI explicitly states that answers are cleared when leaving or reloading and do not write grades, learning progress or streaks. Content is bundled with the frontend; database-backed lesson publishing and trusted exercise submissions remain separate work.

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
