# API contracts

Next.js serves every route below in-process (`FE/src/server`). Spring `BE/` was retired by ARCH-007 on 2026-11-23 (last commit with it: b71acb4); "same as Spring" in the ARCH-004 to ARCH-006 sections records the parity those features kept.

## Existing routes

| Route | Access | Behavior |
| --- | --- | --- |
| `GET /api/v1/ipa/sounds` | Public | Array of sounds ordered by id; optional `category=VOWEL` or `CONSONANT` |
| `GET /api/v1/ipa/sounds/{id}` | Public | One sound; missing id returns 404 Problem Details |
| `GET /actuator/health` | Public today | Health without details; readiness/liveness probes enabled |
| `GET /api/v1/me/saved-vocabulary?page=0&size=50&locale=en` | Authenticated user | Owner-scoped localized saved vocabulary, stable order by creation time and id, bounded size 1–100, no-store |
| `PUT /api/v1/me/saved-vocabulary/{vocabularyId}` | Authenticated user + CSRF | Idempotent save of published/archived vocabulary; 201 on creation and 204 when already saved |
| `DELETE /api/v1/me/saved-vocabulary/{vocabularyId}` | Authenticated user + CSRF | Idempotent owner-scoped removal; always 204 for a valid UUID |
| `POST /api/v1/me/pronunciation-feedback` | Authenticated user + CSRF + explicit consent | Ephemeral scripted `en-GB` assessment for one allowlisted audio file (max 5 MB/10 seconds); returns estimated pronunciation, accuracy, confidence, and phoneme scores; no-store |
| `GET /api/v1/me/pronunciation-feedback` | Authenticated user | `{available}`: whether scoring is configured; no provider call |
| `DELETE /api/v1/me/pronunciation-feedback` | Authenticated user + CSRF | Idempotent ephemeral cleanup acknowledgement; no audio or scores are persisted |
| `GET /api/v1/admin/accounts?query=&role=&status=&page=0&size=20` | Administrator | Bounded no-store safe account summaries; no provider subject, token, or owner data |
| `PUT /api/v1/admin/accounts/{userId}/roles/ADMIN` | Administrator + CSRF | Idempotently grants additive ADMIN, preserves USER, and revokes all target sessions |
| `DELETE /api/v1/admin/accounts/{userId}/roles/ADMIN` | Administrator + CSRF | Idempotently revokes ADMIN while preserving USER; returns 409 if it would remove the final active administrator |

Sound DTO: numeric `id`, `symbol`, `category`, `examples: string[]`, `instructions: {en, vi, es}`. Unknown category returns 400. No paging or mutation is currently implemented. Actuator `info` is also exposed by configuration; review operational exposure before production.

CONTENT-001 adds storage and validated contracts only; it adds no public content route and does not change the IPA sound DTO, route behavior, IDs, or seed rows.

## Proposed routes, not implemented

Paths below are the planned contract. Final DTO details must be reviewed with the owning feature before implementation. Authentication plumbing is not versioned like business resources.

| Route | Purpose and required behavior |
| --- | --- |
| `GET /oauth2/authorization/google` | Start a state-bound, PKCE-protected OIDC redirect; browser navigation, not an AJAX API |
| `GET /login/oauth2/code/google` | OIDC callback handled by Next (`FE/src/server/auth`); validate one-time authorization context and token claims |
| `GET /api/v1/auth/csrf` | Same-origin CSRF bootstrap; session-backed token and expected header name; no-store; refresh after login/logout |
| `GET /api/v1/me` | Authenticated local profile; 401 when no valid app session; no provider tokens |
| `PATCH /api/v1/me` | Validated allowed profile fields only; language/timezone allowlists; no role/owner/identity changes |
| `POST /logout` | CSRF required; invalidate session, expire cookie, return 204 |
| `POST /api/v1/me/deletion/reauth` | Authenticated learner + CSRF | Starts Google OIDC reauthentication with `prompt=login` and `max_age=300`; the server binds the challenge to the current user and session |
| `DELETE /api/v1/me` | Authenticated learner + CSRF + verified Google `auth_time` no older than five minutes | `202 Accepted`; immediately marks the account unavailable, revokes its sessions, and begins a non-cancellable 30-day pending period before personal-data purge |
| `GET /api/v1/me/progress?page=0&size=50&locale=en` | Authenticated learner's own progress; page is non-negative, size is 1–100, locale is en/vi/es, response is no-store, titles fall back to English then content key |
| `GET /api/v1/me/progress/{lessonId}?locale=en` | One owner-scoped progress record; a record owned by another user is indistinguishable from missing (404) |
| `PUT /api/v1/me/progress/{lessonId}` | CSRF-protected owner-scoped upsert; accepts only `expectedVersion`, `percentage`, and `resumePosition`; version 0 creates, current version updates |
| `/api/v1/me/exercise-attempts` (retired) | CONTENT-007: every method answers `410 Gone` (problem+json); V23 dropped the table |
| `GET /api/v1/me/streak` | Effective current/longest streak, last qualifying date, and streak timezone |
| `POST /api/v1/me/lesson-activities` | PROGRESS-005: body exactly `{ "lessonKey": "<section>:<lessonId>" }` from the static-lesson allowlist; records one completion credit per lesson and local day (no score) and qualifies the streak. `201` first time today, `200` with `alreadyRecorded: true` on replay, `400` unknown key or extra fields, `401`/`403` without session or CSRF |
| `GET /api/v1/me/lesson-activities` | COURSE-001: `{ lessonKeys: string[] }`, the session owner's distinct credited lesson keys, sorted, no dates. No query parameters (any → `400`); `401` without a session; `Cache-Control: no-store` |
| `GET`/`PUT /api/v1/me/daily-goal` | PROGRESS-006: `{ goal: 1|2|3|null, completedToday, learningDate }`; PUT takes exactly `{ "goal": 1|2|3|null }` with CSRF. `completedToday` = static lessons credited today in the profile time zone (exercise attempts no longer count since CONTENT-007) (UTC when unset). The streak rule is unchanged |
| `POST /api/v1/me/missed-items` | REVIEW-001: body exactly `{ itemKey }` (a key from the generated allowlist, kind `reading`, `listening` or `japanese`, CSRF). `201 { created: true, reviewDueOn }` for a new item, `200` for a stored one (already due: only the miss time moves; scheduled later: due today again, repetitions reset, one lapse). Unknown, malformed or over-specified `400`; more than 500 items `409`. |
| `GET /api/v1/me/missed-items/review?size=1..50` | REVIEW-001: `{ items: [{ itemKey, reviewPreview: { again, hard, good, easy } }], dueToday, today }`, due items only, oldest due first. The browser resolves each key against static course data. |
| `POST /api/v1/me/missed-items/review` | REVIEW-001: body exactly `{ itemKey, rating }` with CSRF; `200 { itemKey, reviewDueOn, reviewIntervalDays }`. Unknown item `404`, not due `409`, bad rating or key `400`. Same SM-2 rule as word notes. |
| `DELETE /api/v1/me/missed-items?itemKey=` | REVIEW-001: owner-scoped, idempotent `204`; the key is validated like the others. |
| `GET /api/v1/me/review/summary` | REVIEW-001: `{ words: { dueToday, total }, missed: { dueToday, total }, dueToday, today }` for the English home link; one request instead of two. |
| `GET`/`PUT /api/v1/me/word-sets/learned` | VOCAB-012: `GET ?set=<setId>` → `{ setId, words }`; `GET ?level=<levelId>` → `{ level, counts: { [setId]: n } }`; PUT takes exactly `{ setId, word, learned: boolean }` with CSRF and returns `{ setId, words }`. Idempotent; only (set, word) pairs from the shipped word-set data; unknown set/level/word, extra fields or malformed queries → 400 problem+json; 401 without a session. Guests keep marks in the browser only. |

Do not introduce owner `userId` fields into mutation DTOs. Reject protected fields, such as role/score/owner, rather than accepting mass assignment. If resource ids or nested paths are added, query them with the authenticated owner; return 404 for another user's record to avoid confirming existence.

Progress PUT derives the owner, status, timestamps, and next version on the server. A completed update must be 100% and have no resume position; unfinished percentages require a lesson-valid versioned resume position. Repeating the exact immediately previous successful payload with its original expected version returns the current representation without incrementing the version. Other stale writes return `409 application/problem+json` with `currentVersion`; fetch the record and retry only after reconciling with that version. Progress deletion is not exposed.

## HTTP conventions

- Continue `/api/v1` and separate DTOs. New JSON uses camelCase. New UUIDs are strings; existing IPA numeric IDs remain compatible. Instants use ISO 8601 UTC; learning dates use `YYYY-MM-DD` plus a defined timezone contract.
- List endpoints use bounded cursor pagination with a stable tie-breaker (time + id). Validate cursor ownership/filter context; do not expose raw SQL in cursors. Concrete bounds belong to the feature contract.
- New attempts return 201; a replay with the same idempotency key/payload returns the original result without duplicate side effects. Reusing a key with a different payload returns 409. Progress version conflicts return 409 with a safe refetch/retry path.
- 400: malformed/invalid input. 401: absent/expired/invalid application authentication for protected APIs. 403: authenticated but not permitted, or rejected CSRF (including anonymous unsafe requests). 404: missing or concealed foreign-owned resource. 409: concurrency/identity conflict. 429: applicable rate limit. APIs never redirect to Google or return HTML login pages.
- Preserve `application/problem+json` with `type`, `title`, `status`, `detail`, and `instance` where appropriate. Proposed extensions: stable `code`, request correlation id, and safe field validation errors. No stack traces, SQL, tokens, submitted private answers, or account-existence details in errors.
- Security-filter entry points/denial handlers must use compatible errors; controller advice runs too late for many security failures.
- Private/session/CSRF responses use `Cache-Control: no-store`; no shared CDN cache. Frontend retries must not duplicate submissions; retain the idempotency key across retry.
- Same-origin routing is preferred. Any approved cross-origin fallback needs exact allowed origins, credentials, explicit methods/CSRF header, and preflight before authentication. CORS is not an access-control substitute.

See [authentication](authentication.md) for redirects/cookies and [verification](verification.md) for compatibility and negative tests.

## Published four-skill lesson content (CONTENT-005)

Public `GET /api/v1/lessons?section=reading|listening|speaking|writing&locale=en|vi|es&cursor=<contentKey>&size=20` returns `{ items, nextCursor, locale }`. `section`, `cursor`, and `size` are optional; locale defaults to `en`, size is 1–50, cursor is a stable public content key, and the ordering is ascending by key. `nextCursor` is the last returned key when another page exists, otherwise `null`. `GET /api/v1/lessons/{section}/{lessonId}?locale=en|vi|es` returns one published document. Locale-specific text resolves to the requested locale and falls back to English when available. A missing, draft-only, or archived-only key returns 404. Unknown/duplicate parameters, unsupported locale/section, invalid cursor, or out-of-range size return 400 problem details.

Both routes are public and read only. They select `PUBLISHED` rows with their current published key and no archive timestamp, validate the stored schema and content hash, and serialize only the stable content key, version, section, level, format, body schema version, selected locale, title, body, and resume schema. They do not read or return the separate `exercises.grading_schema`. The published lesson body contains the answer indices already used by the browser's local grading; this is not secret server grading data. Success responses use `ETag` and `Cache-Control: public, max-age=60, s-maxage=300, must-revalidate`. The API applies a shared per-trusted-client limit of 120 requests per minute; without a configured trusted client-IP header, anonymous requests share one bucket. Limiter failure fails closed with 503, and limit exhaustion returns 429 problem+json with `Retry-After: 60`.

## Manual IPA completion (IPA-005)

`GET /api/v1/me/ipa-completions` returns `{ "completedSoundKeys": ["i-long", "ng"] }` for the authenticated learner (at most 44 stable keys). `PUT /api/v1/me/ipa-completions/{soundKey}` accepts exactly `{ "completed": true }` or `{ "completed": false }`, requires CSRF and returns 204, including repeated requests. The local owner is derived only from the verified session. Unsupported keys, missing/null/nonboolean completion and extra fields return 400 problem details; unavailable sessions are rejected. All responses are no-store.

Marking alone determines completion; no quiz result, audio, time gate or score is required or stored. Unmarking removes that owner's row. These flags do not create lesson/exercise history or streak credits. UI reads fresh account state on mount/focus, disables mark controls until state is available, and keeps the prior confirmed state if an update cannot be confirmed. See [the approved V12 plan](migrations/0008-ipa-005-completion-status.md) for the stable keys, lifecycle and verification boundary.

## Reading word notebook (READING-002, V13)

All routes require an active USER session, derive the owner from the verified session and return `Cache-Control: no-store`. ADMIN alone is not a learner. POST/DELETE require the existing CSRF token.

| Route | Contract |
| --- | --- |
| `GET /api/v1/me/word-notes?page=0&size=50` | `{items,page,size,hasMore}`; page 0–100000, size 1–100; descending createdAt/id. Optional `term` filters exact normalized English term. |
| `POST /api/v1/me/word-notes` | Exact fields: term, ipa, meaningEn/Vi/Es, example, sourceTitle/Url, licenseName/Url, translationSource. Returns flat note with id/createdAt; 201 new, 200 duplicate retaining the first saved meaning. No owner/id/date input. |
| `DELETE /api/v1/me/word-notes/{id}` | Valid UUID, owner-scoped idempotent 204, including missing/foreign-owned rows. |
| `GET /api/v1/dictionary?term=...&locale=en` | Flat word fields plus `partial`; en/vi/es only. Read-only lookup, never saves. |

Terms normalize case, whitespace and curly apostrophes; one to five English words, at most80 characters. IPA160, meanings2000 each (at least one nonblank), example600, source title200, URLs500, license name120, translation source80. Only HTTPS links to Dictionary API, English Wiktionary, Creative Commons and MyMemory are accepted; links are never fetched on save. POST bodies cap at64KiB (413 for declared oversize; bounded malformed streams400). Invalid/unknown/forged fields return400. Unavailable sessions401, rejected role/CSRF403.

Fallback lookup sends only the explicit selected term/locale to fixed Dictionary API/MyMemory endpoints, without user identity/cookies/passage. No redirects; connect3s, request4s each,128KiB response cap. Four concurrent misses,20 requests/owner/minute,60 misses/global/minute; bounded public cache512 entries/15minutes and owner windows1024. Translation budget4500 characters/UTC day per process. Rate/concurrency refusal429; English dictionary miss404; provider outage/no usable result503. Missing translation/IPA returns honest partial data when possible. Limits/cache/budget are in-process and reset on restart, not a distributed provider-quota guarantee. Browser speech is synthesized, not provider audio.

Notes are independent from shared saved vocabulary and do not grant learning/streak credit. Cross-device access uses the same account API. See [approved rollout/recovery plan](migrations/0009-reading-002-word-notes.md).

### Additional dictionary senses

`GET /api/v1/dictionary/senses?term=run&locale=en` requires ROLE_USER or VOCABULARY_OWNER and returns Cache-Control no-store. Existing term validation, provider timeouts, response size bounds and lookup rate controls apply. Response contains term, senses and source/license fields. Each sense contains id, entryId, partOfSpeech, definition, example and source/license fields. IDs derive from normalized provider entry content and meaning, preserving distinct homographs while deduplicating identical senses within an entry. Provider content changes can change these derived IDs. Missing translations/examples are omitted or empty. `homograph` numbers provider entries that share a spelling (1, 2, …; 0 when there is only one) and `ipa` is that entry's own transcription or empty. The first dictionary sense is left out unless `primary=include` is sent, which the notebook does for words saved with a lesson's own meaning; any other `primary` value returns400. No persistent vocabulary writes occur. Anonymous and unrelated-role requests return 401 and 403 respectively.

Additional sense records now include `translation` (Vietnamese) and `translationSource` (MyMemory when available). Only explicitly requested senses trigger translation of provider-authored English definitions. Vietnamese output is supplied for all supported UI locales. Definitions over500 UTF-8 bytes are left untranslated to respect provider limits. One request starts at most10 new translations and1500 characters, two at a time, in sense order; cached ones are always returned, so a later request fills more. Translations (including an unchanged answer) use a bounded512-entry/30-minute in-process cache and the shared4500-character daily budget; concurrent requests share one call per definition. New calls start only within an8-second window (each keeps its4-second timeout) and each holds one provider lease only while it runs. A provider error, refusal or busy lease ends new translation for that request; a quota answer (429, `quotaFinished` or warning notice) also pauses sense translation for60 seconds in that process. Missing/quota/error/unchanged translation returns empty fields while retaining original English definitions. No account identity or saved example text is sent for this operation.

Successful Dictionary API definition bodies are cached in-process (128 words, 15 minutes) and shared with lookup and part-of-speech enrichment; the global provider bound counts only requests that need the provider. A term the dictionary does not know still answers404, which the client shows as "no additional meanings"; an outage on the plural-to-base fallback answers503, not404.

## Saved word part of speech (VOCAB-007)

Dictionary lookup and saved-word responses include `partOfSpeech` (empty string when unknown). Save requests accept this optional field; old clients may omit it. Values are validated normalized English POS labels, max80 characters. The dictionary primary POS belongs to the same selected definition; unsupported provider labels remain blank.

`POST /api/v1/me/word-notes/{id}/part-of-speech` requires the existing verified learner/vocabulary-owner session and CSRF. It performs explicit enrichment only for the current owner's note. Exact case/whitespace-normalized saved English definition must match one unique provider POS across all senses. No match/ambiguity returns200 with unchanged empty POS; provider outage returns503; foreign/missing note404 before provider access. Existing POS is idempotent and never overwritten. Only POS may change; meaning/example/source and first-save semantics stay intact. Responses are no-store. Per-owner/global request limits and provider permits apply.

VOCAB-007 UI update (2026-11-08): opening an active legacy flashcard automatically invokes the authenticated POS enrichment endpoint. No background scan of all saved words. Known POS avoids the request; no-match results suppress automatic repeated lookups in the same round, while explicit retry remains available.

### Japanese <-> Vietnamese translation (JPN-007)

`POST /api/v1/translate` with `Content-Type: application/json` and the CSRF header (guests use the anonymous token from `/api/v1/auth/csrf`). Body `{ "text": string, "direction": "ja-vi" | "vi-ja" }`, strict: trimmed text 1–150 characters and at most 500 UTF-8 bytes (MyMemory's limit), body at most 2 KiB. The text travels only in the body, never the URL, and is not logged or stored. Response `200` no-store `{ direction, text, translation, reading, source: "MyMemory", sourceUrl }`, where `reading` is the romanized reading of the Japanese side or `null` when the analyzer cannot load. Calls only the fixed MyMemory host with `langpair=ja|vi` or `vi|ja` under the dictionary provider rules (no cookies or identity, no redirects, 4 s timeout, 128 KiB cap). Limits through PostgreSQL: 10 requests per minute per account or trusted client address (cache hits count), 30 provider calls per minute globally, the shared four provider leases and the shared 4500-character UTC-day `translation-chars` budget. Errors are problem+json no-store: 400 invalid body, 403 CSRF/origin, 405 other methods, 429 any limit, 503 provider quota/outage or limiter failure (no provider detail). Word forms shown next to the translation are computed in the browser from the Minna N5 list and never sent anywhere.

`POST /api/v1/translate/reading` returns the romanized (Hepburn-style) reading of Japanese text without translating it. Same request rules as `/api/v1/translate` (JSON, CSRF header, guests allowed, strict body `{ "text": string }` with the same length limits). Response `200` no-store `{ reading: string | null }`; `null` when the analyzer cannot load. The reading is computed in-process with kuromoji's bundled dictionary: nothing is sent to MyMemory and the daily character budget is not used. Limit: 120 requests per minute per account or trusted client address. Errors as for `/api/v1/translate` (400, 403, 405, 429, 503 limiter failure).

## Next-mode IPA and dictionary APIs (ARCH-004, `APP_BACKEND=next`)

Same routes, parameters, JSON shapes, status codes and cache headers as Spring (IPA keeps Spring Security's default no-cache headers; dictionary stays `no-store`). Limits move from in-process maps to PostgreSQL so every replica shares them: separate anonymous (per trusted client address) and signed-in (per account) buckets of 20 requests per minute that also count cache hits, 60 provider misses per minute globally, four concurrent provider leases (30-second expiry), and a 4500-character UTC-day translation budget. Identifiers are stored only as expiring HMAC digests. The client address is read only from `TRUSTED_CLIENT_IP_HEADER`; unset means one shared anonymous bucket. A limiter-store failure answers 503 (never bypasses), refusals answer 429 problem+json no-store. `/api/v1/dictionary/senses` still requires a signed-in learner. See [the focused review](reviews/arch-004-security.md).

## Next-mode owner-scoped APIs (ARCH-005, `APP_BACKEND=next`)

Same paths, field rules, status codes, problem titles and `no-store` caching as Spring for `/api/v1/me/progress`, `/streak`, `/ipa-completions`, `/saved-vocabulary`, `/word-notes` (including `/{id}/part-of-speech`) and `/pronunciation-feedback`. The owner always comes from the verified session; writes lock the owner row so they cannot race account deletion; JSON bodies are capped at 64 KiB; pronunciation audio (max 5 MiB, 6 MiB request) is processed in memory only and the provider stays unavailable (503) until explicitly configured. The pronunciation limit of five per minute per account is now shared through PostgreSQL. See [the focused review](reviews/arch-005-security.md).

## Next-mode profile, administration and account deletion (ARCH-006, `APP_BACKEND=next`)

`PATCH /api/v1/me` (only `preferredLanguage` en/vi/es and `timezone`, a valid IANA id or `null`; 400 "Invalid profile update"), `GET /api/v1/admin/accounts` and `PUT|DELETE /api/v1/admin/accounts/{userId}/roles/ADMIN` (ADMIN role loaded from PostgreSQL on every request, 403 otherwise; 409 for the last active administrator or an inactive grant target; target sessions revoked only when the role actually changes), `POST /api/v1/me/deletion/reauth` and `DELETE /api/v1/me` (428 until a fresh same-user Google re-authentication on the same session, then 202 and every session of the account revoked). Paths, shapes, status codes and `no-store` caching are unchanged from Spring. One deliberate difference: an administrator cannot delete their own account while they are the last active administrator (409). See [the focused review](reviews/arch-006-security.md).
