# ARCH-005 focused security review

Date: 2026-11-15. Scope: Next-mode owner-scoped APIs under `/api/v1/me/**` — progress, exercise attempts, streak, IPA completions, saved vocabulary, word notes (including part-of-speech enrichment) and pronunciation feedback (multipart audio). Method: direct review of `FE/src/server/owner/**`, `FE/src/server/progress/**`, `FE/src/server/ipa/completions.ts`, `FE/src/server/vocabulary/**` and `FE/src/server/pronunciation/**` against `docs/security-guidelines.md`, ADR 0005 and the Spring baseline, plus the PostgreSQL integration tests and a contract test that drives the FE's real API modules through the handlers. Performed by the implementing agent without sub-agents; no independent reviewer.

## Result

No exploitable finding. Accepted differences from Spring and deployment notes are listed below.

## Checked

| Area | Conclusion |
| --- | --- |
| Owner identity | Every handler takes the owner only from the verified session (`guardOwner` → `requireSession`). No endpoint reads an owner, user id or role from a body field, query string or header; tests send forged `userId`/`owner`/`X-User-ID` values and confirm 400 (exact-field bodies) or that they are ignored. |
| Owner scoping | Every SELECT, UPDATE and DELETE carries `user_id = <owner>` (progress, attempts, streak days, IPA completions, saved vocabulary, word notes). Tests run User A against User B for list, get, update, delete and enrichment. A foreign resource answers exactly like a missing one (404 for reads and enrichment, 204 no-op for deletes), so existence cannot be probed. Idempotency keys are unique per `(user, key)`, so another user's key can neither collide nor reveal anything. |
| Authorization order | CSRF (unsafe methods, including multipart and DELETE) → 401 → USER-role 403, as in Spring. Accounts that are `deleting` or `disabled` are refused on every surface (401, or 404 where Spring answers 404). |
| Injection | All statements are parameterized. Only constant fragments (column lists, `$n` placeholders chosen in code) are concatenated. IDs must be UUIDs, locales are an allow-list, paging values are integers, text fields are length-capped, control characters are rejected, and source URLs are an HTTPS host allow-list. |
| Races | Writes lock the owner row (`FOR UPDATE`, the same lock account deletion takes). Tests prove a write racing deletion waits and then answers 401, creating no rows; concurrent identical retries create one attempt and one progress row; concurrent saves create one note or bookmark; concurrent progress writes cannot lose an update; concurrent enrichment keeps the first write and cannot resurrect a deleted note. Failures after an insert (for example a bad stored timezone) roll the whole attempt back. |
| Bodies | JSON bodies are capped at 64 KiB (declared oversize 413, overrunning stream 400); wrong content types are 415; word notes keep their 413 body. Progress, attempts and notes reject unknown fields. |
| Pronunciation audio | Processed in memory only: never written to disk or the database, never logged. Total request capped at 6 MiB and audio at 5 MiB before parsing; media type allow-list; the container header must match the declared type; duration 0.1–10 s; consent required; reference text and symbol validated. Per-account limit of 5 per minute is shared through PostgreSQL, counts failed provider calls and fails closed with 503. |
| Pronunciation provider | IPA-003 stays blocked: unless `PRONUNCIATION_FEEDBACK_ENABLED=true` and key and region are set (region must match `[a-z0-9-]{2,40}`), the endpoint answers 503 and sends nothing. The Azure key is sent only as a header to the configured Azure host; redirects are never followed; timeout is bounded (default 8 s, max 30 s); the response is size-capped; provider errors become fixed messages with no URL, key or body. |
| Data exposure | Responses contain only the owner's records and have `Cache-Control: no-store`. Error bodies use fixed messages; unexpected errors become a generic 500. |

## Accepted differences from Spring

- The pronunciation per-account limit moves from an in-process map to PostgreSQL (shared across replicas, same 5 per minute).
- JSON integers such as `1.0` are accepted where Jackson would reject a double; UUID parsing accepts only the canonical 36-character form; timestamps carry millisecond precision.
- An oversize multipart request (over 6 MiB) answers 413; an audio file over 5 MiB inside a smaller request answers 400, as the Spring service test expects.

## Not covered

A logged-in browser flow in Next mode (needs a disposable database in the browser suite; planned for ARCH-007), live Azure calls, and profile update, administration and account deletion (ARCH-006).
