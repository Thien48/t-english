# VOCAB-003 public lookup review

Date: 2026-10-31

Scope: make `GET /api/v1/dictionary` available to public and guest screens while retaining the owner-scoped word notebook.

## Result

No confirmed authorization or personal-data defect in the scoped change.

- The lookup endpoint is deliberately `permitAll`, accepts only a bounded term and locale, returns `Cache-Control: no-store`, and never accepts an owner identifier.
- Anonymous callers are rate-limited by the servlet peer address; authenticated learners retain a distinct server-derived user key. Forwarded headers are not trusted.
- `/api/v1/me/word-notes/**` remains `ROLE_USER` or `VOCABULARY_OWNER`, with its existing CSRF and owner-scoped service checks unchanged.
- The public/guest UI does not request notes, CSRF, or save APIs and hides the save/notebook actions. The ending-sound helper remains browser-local.

## Evidence and limits

Focused Spring security/integration tests cover anonymous and admin lookup, invalid input, no-store, authenticated lookup, and the per-client limit. Frontend unit/browser checks cover guest lookup, no personal API requests, hidden save actions, and s/es/ed flow. The per-process in-memory limit is an abuse-control baseline, not a distributed production rate limiter; deployment-level rate limiting remains an operational consideration.
