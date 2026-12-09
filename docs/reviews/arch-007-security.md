# ARCH-007 consolidated security review (preliminary, self-review)

Date: 2026-11-15. Scope: the consolidated Next-mode app as a whole: the backend selector and proxy, the internal handler prefix, response headers, cross-feature authorization order, cookies and sessions, the worker, and the switch/rollback surface. Per-area reviews remain in `arch-002` to `arch-006`. Method: code reading against `docs/security-guidelines.md`, ADR 0005 and the Spring baseline, plus the integration, browser and contract suites. Performed by the implementing agent; **no independent reviewer, and this document does not satisfy ARCH-007-V3**, which also needs the user's approval before `BE/` is removed.

## Result

No exploitable finding. One parity gap was found and closed in this session (API response headers).

## Checked

| Area | Conclusion |
| --- | --- |
| Backend selector | `APP_BACKEND` is server-only, read at request time; any value other than `spring`/`next` answers 503 (fail closed). Unset means Spring. In Next mode no path falls back to Spring: unported `/api/**` answers 503 problem+json and `BACKEND_URL` is never contacted (browser suite points it at a closed port). |
| Internal prefix | `/next-backend/**` is reachable only through the proxy's rewrite, which adds an HMAC marker derived from `AUTH_SECRET_KEY`; direct, forged-marker and Spring-mode requests are 404 (browser spec). The handler additionally refuses when the mode is not `next`. |
| Authorization order and identity | One `requireSession` implementation serves every private route: CSRF (unsafe methods), 401, then role 403, with roles read from PostgreSQL per request. Owners come only from the verified session. Per-area tests cover User A versus User B and administrator versus learner; the browser suite repeats the main cases through the real UI. |
| Sessions, cookies, CSRF | Opaque 32-byte tokens, only SHA-256 digests stored; `__Host-` Secure cookies on HTTPS; HttpOnly, SameSite=Lax; rotation at login, idle and absolute limits, account-wide revocation; HMAC CSRF tokens bound to the session. Deletion proof cookies are bound to session and user. `AUTH_ALLOW_LOOPBACK_HTTP` only relaxes the HTTPS-in-production rule for loopback hosts (unit-tested, never for a public host); it must not be set in a deployment. |
| Operational surface | `/actuator/health` returns `{status: UP}` only; every other `/actuator/**` and `/api/internal/**` path is 404. Responses carry a sanitized `X-Request-ID`; the request log uses the route template, never the raw path, query or body. |
| Response headers | Next-mode API responses now send `X-Content-Type-Options: nosniff` and `X-Frame-Options: DENY` (previously only Spring's defaults provided them); `Cache-Control: no-store` on private and problem responses was already enforced. HTML pages are unchanged from Spring mode. |
| Jobs | One worker, advisory-locked, idle unless `APP_BACKEND=next`, so exactly one backend owns cleanup and the account purge. Deployment must stop Spring's scheduler when switching (runbook step). |
| Rollback surface | Schema is shared and additive; Spring and Next sessions live in separate tables and cookies, so switching in either direction forces re-login and neither reads the other's session format. |

## Not covered or still open

Real Google sign-in/re-authentication, production ingress (`TRUSTED_CLIENT_IP_HEADER`, TLS, header overwriting), a deployed cutover and rollback rehearsal, dependency audit of the final tree, and independent review. The AUTH-005 manual deletion review remains a separate gate.

## Retirement review (2026-11-23, self-review)

Scope: removing Spring/`BE/` after the user deleted the directory and approved retirement in the session. The seven-day observation window was **waived by the user**. Last commit containing `BE/` is b71acb4. Method: code reading of the changed paths, plus the unit, browser and PostgreSQL suites recorded in `harness/feature_list.json` (ARCH-007). There was no independent reviewer.

| Area | Conclusion |
| --- | --- |
| Backend selector | `APP_BACKEND` accepts unset or `next`. Any other value, including the old `spring`, makes the proxy answer 503 on API/auth/internal paths, so it fails closed. There is no pass-through and no `BACKEND_URL` rewrite left (`next.config.ts`), so no request can be forwarded to another service. Unit-tested. |
| E2E profile hook | `src/server/e2e-fixture.ts` replaces the old `BACKEND_URL` path for server-rendered pages in the UI suite only. It needs `TENGLISH_E2E_FIXTURES=1` exactly, and the origin must be `http://127.0.0.1:<port>` with no credentials, path or query; anything else throws. API routes never consult it: a browser test shows the fixture cookie gets 503 on `/api/v1/me`. **Residual risk:** someone with control of a deployment's environment and a loopback listener could make pages render a chosen profile. API authorization would still be enforced. Deployment docs must never set these variables (stated in `docs/security-guidelines.md`). |
| Migrations | V1–V20 were moved to `FE/db/migration` byte-for-byte (manifest hashes verified). Flyway checksums and history are unchanged, and the runner refuses a set that differs from the manifest. |
| Spring session data | `spring_session` / `spring_session_attributes` remain in the schema. Any rows left from Spring are now unusable, but the serialized attributes can contain profile data. **Recommendation:** an approved forward migration to drop them (or `DELETE` first) before production. |
| Features since the 2026-11-15 review | V17–V20 owner APIs (word review schedule, lesson activity credits, daily goal) were each reviewed in their own feature with User A versus User B tests. V20 and the lesson import touch only shared content; the import is offline and never part of the web app. |
| CI | The Maven job was replaced by the disposable PostgreSQL runner. It has not run on GitHub yet; check the first CI run after push. |

Still open: real Google sign-in and production ingress (unchanged from above), the AUTH-005 manual gate, the spring_session cleanup migration, and an independent review.
