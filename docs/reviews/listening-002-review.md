# LISTENING-002 scoped review — 2026-10-26

Scope: original sentence excerpts, normalization and ephemeral dictation dialog over the existing protected Listening page. No new authentication, API, provider, storage, dependency or backend configuration.

- Six sentences are exact excerpts of the two original scripts. Normalization is explicit: NFKC/lowercase, apostrophe removal, remaining punctuation as separators, whitespace collapse. It compares ordered words, not semantics or pronunciation; full forms of contractions/alternative answers can differ honestly.500-character input bound and nonempty normalized input guard.
- Editable wrong attempts, readonly successful/supported attempts; reveal cannot inflate the independently matched count. Per-sentence ref guards duplicate Next. New sentence/remount and restart clear answer/feedback. Native Escape/close unmount stops speech through the existing hook.
- Plain React text only; no raw HTML, storage, network writes, logging or analytics for drafts/results. Only bundled public sentence is given to explicit existing browser speech. No typed answer is sent to a provider. Existing page authentication unchanged; feature/browser fixtures do not prove Google protocol or backend ownership.
- Native modal with background inert and a sticky header/close control for long mobile content, explicit accessible controls, English input/reference language, focus on entry/next/completion, trigger return and body-overflow restoration. No autoplay or animation. Existing hook bounds playback/duplicate activation/failure and cancels on unmount.

No confirmed unresolved issue in this scope. Actual device speech/touch, real screen-reader interpretation and WebKit remain untested. Automated axe/viewport checks do not establish full accessibility conformance. Backend/DB tests/migrations were not selected for this frontend-only feature.
