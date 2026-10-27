# VOCAB-001 focused review — 2026-10-25

Scope: session-only flashcard UI over previously loaded owner notebook notes. STRICT review for private browser state; no new persistence, authentication, API, provider or dependency boundary.

- Reads the already authenticated, no-store notebook response; no owner/id/role request parameter added. Existing server route keys the Vocabulary panel to verified profile ID. Changing account/reloading unmounts the practice snapshot; unavailable/forbidden notebook status cannot render practice. No localStorage, shared query cache, analytics or logging for cards/results.
- Plain React text for headword, meaning, IPA and example; no HTML evaluation or external links. No new HTTP requests or writes from practice; browser speech reuses existing explicit English synthesis hook and disclosure. Playback is bounded and canceled on advance/close/unmount. Existing note mutation CSRF/server ownership are unchanged.
- Reducer requires reveal before grading; remembered removes the card, again rotates it, progress never grants account mastery/streak. Loaded notes are explicitly snapshotted and round data discarded on close/reload; no hidden cross-account storage.
- Native modal makes background inert, restores trigger/body overflow and supports Escape. Focus moves to meaning on reveal, next reveal on grading and completion heading at end. No animation or autoplay.

No confirmed unresolved security finding in this scope. Controlled UI account A/B and expired-session tests do not replace prior backend ownership tests or real Google protocol verification. Physical-device speech/touch, WebKit and real screen-reader interpretation remain untested. No backend tests/migrations required or executed for this frontend-only feature.
