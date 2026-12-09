# ARCH-006 focused security review

Date: 2026-11-15. Scope: Next-mode `PATCH /api/v1/me`, administrator account listing and ADMIN role grant/revoke, deletion re-authentication (`POST /api/v1/me/deletion/reauth`, `GET /oauth2/authorization/google?reauth=deletion`, callback), `DELETE /api/v1/me`, session revocation and the account purge worker. Method: direct review of `FE/src/server/account/**`, the changed parts of `FE/src/server/auth/handlers.ts` and `FE/src/server/jobs/cleanup.mjs` against `docs/security-guidelines.md`, ADR 0005, the Spring baseline and the ADMIN-002 and AUTH-005 migration notes, plus the PostgreSQL integration tests. Performed by the implementing agent without sub-agents; no independent reviewer.

## Result

No exploitable finding. One deliberate hardening beyond Spring and some accepted differences are listed below. AUTH-005 stays blocked on its own manual review; porting does not satisfy that gate.

## Checked

| Area | Conclusion |
| --- | --- |
| Authorization source | Every admin request goes through `requireSession(..., anyRole: ["ADMIN"])`, which loads roles from PostgreSQL per request. Forged role headers are ignored (tested); a role removed in the database stops working on the next request. Order is CSRF, 401, 403, like Spring. |
| Role mutations | Global authorization lock first, then the acting administrator is re-verified as an active ADMIN under that lock (a revoke that races a grant wins; tested), then the target row is locked. The last active administrator cannot be revoked; a disabled or deleting target does not count and an inactive grant target is 409. Sessions of the target are revoked only when the role actually changes; the grantor id is recorded. Concurrent mutual revocations leave exactly one administrator (tested). USER can never be removed (no route). |
| Data exposure | The list returns id, email, display name, status, roles and creation time only; avatar URL, provider subject and tokens are never selected. Search uses `POSITION`, not `LIKE`, so `%` and `_` have no wildcard meaning; every value is a bind parameter, and only constant fragments and `$n` placeholders are concatenated. Bounded paging (1..50) and query length (100). Administrators gain no access to other users' learning data. |
| Profile update | The owner is the session user, never a body field; unknown fields (including `id`, `userId`, `role`) are rejected; language is an allow-list; timezone must match the region-id shape and be accepted by ICU, so offsets and free text fail; writes lock the account row (shared with deletion) and a deleting account answers 401 without being modified. |
| Re-authentication binding | The pending challenge and the verified proof are signed cookies bound (HMAC over session token, user id and timestamp) to this session and user. Tested: another session of the same account, another account, a tampered signature, a swapped kind, an expired challenge and an expired proof are all refused. The callback must have a pending challenge for the current session, the provider identity must be the session user, `auth_time` must be present, at most five minutes old, not before the challenge (30 s skew) and not in the future; failures revoke the session (as Spring invalidates it) and clear both cookies. A successful callback does not create or rotate a session, so re-authentication cannot be used to mint a session for another identity. |
| Deletion | `DELETE /api/v1/me` requires CSRF, an active session and a valid proof for that exact session (428 otherwise), then locks the authorization row and the account row, sets `deleting`, records the time and revokes all sessions in one transaction; a replay is 401. A deleting account cannot sign in (existing identity rule). Other users are unaffected (tested). |
| Purge | `status='deleting' AND deletion_requested_at <= now-30d`, batch 100, ordered, `FOR UPDATE SKIP LOCKED`, inside the advisory-locked worker; accounts that are active, disabled, newer than thirty days or without a request time are never touched; repeated and concurrent runs are idempotent (tested, including cascade of dependent rows). The worker still idles unless `APP_BACKEND=next`, so Spring's scheduler and this one never both own the job. |

## Hardening beyond Spring

An administrator who is the last active administrator cannot delete their own account (409); Spring would let that account enter `deleting` and leave no active administrator, contradicting ADMIN-002. The FE never offers deletion to administrators, so only direct API use is affected.

## Accepted differences from Spring

- Deletion challenge and proof are signed cookies instead of HTTP-session attributes; they expire in minutes and cannot outlive or cross sessions.
- Invalid or oversized `PATCH /api/v1/me` bodies answer 400/413 "Invalid profile update" and an unsupported media type 415; timezones are validated with ICU plus a region-id shape check, which may differ from Java's `ZoneId` list for obscure legacy ids.
- Creation timestamps in the admin list have millisecond precision.

## Not covered

A logged-in browser flow and a real Google re-authentication in Next mode (needs a disposable database and fake provider in the browser suite; planned for ARCH-007), the AUTH-005 manual review, and deployment.
