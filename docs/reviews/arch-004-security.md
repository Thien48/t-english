# ARCH-004 focused security review

Date: 2026-11-15. Scope: Next-mode `GET /api/v1/ipa/sounds[/{id}]`, `GET /api/v1/dictionary`, `GET /api/v1/dictionary/senses`, the PostgreSQL rate limiter, the external provider client and the cleanup of limiter rows. Method: direct review of `FE/src/server/ipa/**`, `FE/src/server/dictionary/**`, `FE/src/server/rate-limit.ts`, `FE/src/server/words/word-data.ts` and `FE/src/server/jobs/cleanup.mjs` against `docs/security-guidelines.md`, ADR 0005 and the Spring baseline, plus the PostgreSQL integration tests. Review performed by the implementing agent without separate sub-agents; an independent human or second-model review has not been done.

## Result

No exploitable finding. Two deployment obligations and three accepted behaviours are recorded below.

## Checked

| Area | Conclusion |
| --- | --- |
| Injection | Every SQL statement is parameterized. The IPA id must match `^[0-9]{1,18}$` and `category` must equal `VOWEL` or `CONSONANT` before any query; the only interpolated text is a constant column list. Tests cover `1; DROP TABLE`, `' OR 1=1 --`, overlong and non-numeric ids. |
| Upstream calls (SSRF) | Provider hosts are code constants, not configuration or input. The term is a validated one-to-five English words string and is percent-encoded into the path; the locale is restricted to `en`/`vi`/`es` before any provider call. Redirects are never followed (a 302 fixture target is never contacted), no cookies or identity are sent, time is bounded to 4 s, size to 128 KiB. Oversize, malformed JSON, timeouts and connection failures become a bare 503. |
| Output handling | Provider text is stripped of control characters and length-capped; source and license URLs must be HTTPS links to five approved hosts, otherwise dropped. Error bodies use fixed messages; limiter and database failures return `Word lookup is unavailable.` with no cause (test asserts no connection string appears). |
| Authorization | `/dictionary` is public; a verified session only changes which bucket is charged. `/dictionary/senses` requires a verified session (401 otherwise, forged cookie 401, deleting account 401) with Spring's CSRF, 401, 403 order. The caller id always comes from the verified session, never from `X-User-ID` or any client header. |
| Rate limiting | Fixed-window counters, the 60/minute provider bound, the daily translation budget and the four-lease cap are single atomic SQL statements or per-scope advisory-locked transactions. Tests run 60 concurrent callers across two pools (replicas) and get exactly 20, 9 and 4 grants. Counters never exceed their limit. Cache hits count against the caller. Anonymous and signed-in buckets are separate scopes. Bucket identifiers are HMAC digests with an expiry; no raw IP or user id is stored (test asserts the raw address is absent). Limiter store failure refuses with 503 and never calls the provider. |
| Client identity | The anonymous client is read only from `TRUSTED_CLIENT_IP_HEADER`; without it every anonymous caller shares one bucket, so forged `X-Forwarded-For`, `Forwarded`, `X-Real-IP` and `X-User-ID` cannot buy quota (tests). With the header, the last comma-separated entry (the one the trusted proxy appends) must parse as an address. |
| Methods and CSRF | Non-GET requests are rejected: 403 without a valid CSRF token, 405 with one. |
| Data exposure | IPA data is public reference content. Dictionary responses contain no personal data and are `no-store`; IPA keeps Spring's default no-cache headers. |

## Deployment obligations

1. **Set `TRUSTED_CLIENT_IP_HEADER`** to a header the ingress overwrites (or appends the real peer to) and strips from client input. If the ingress does not strip it, a client can rotate the value and bypass the anonymous limit. If it is unset, all anonymous users share one 20-per-minute bucket (safe but a self-inflicted shortage): production must set it before ARCH-007.
2. **Run the worker** (`node jobs/auth-worker.mjs`) so expired rate windows and leases are removed every minute; otherwise rows only accumulate, they are never trusted past `expires_at`.

## Accepted behaviours (match Spring)

- Fixed windows allow up to twice the limit across a window boundary.
- The global provider slot and translation characters are spent before the provider answers, so a failing provider still consumes budget.
- Dictionary and sense-translation caches are per process; limits and budgets are shared through PostgreSQL.

## Not covered

Live provider calls, a deployed ingress, a logged-in browser flow in Next mode, and the `matchPartOfSpeech` enrichment path (belongs with word notes in ARCH-005).
