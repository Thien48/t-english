# ARCH-003 focused security review

Date: 2026-11-15. Scope: Next.js-owned Google OIDC sign-in, identity resolution, opaque sessions, CSRF, logout, `APP_BACKEND` dispatch, in-process profile read and the cleanup worker. Method: `security-review` skill (security-guidelines, authentication.md and ADR 0005 as the reference), direct code reading of `FE/src/server/auth/**`, `FE/src/proxy.ts`, `FE/src/app/next-backend/**`, `FE/src/server/profile*.ts`, `FE/src/server/jobs/**`, plus the PostgreSQL integration tests and a production-build routing probe.

## Result

No finding at or above the reporting threshold. Two forward-looking notes are recorded for later features.

## Checked

| Area | Conclusion |
| --- | --- |
| ID token | `openid-client` 6.9.0 verifies state, PKCE, nonce and claims; it does **not** verify the signature of a token-endpoint ID token. `jose` 6.2.17 `jwtVerify` additionally verifies signature, issuer, audience and algorithm (RS256/ES256) against the discovered JWKS. A wrongly signed token is rejected before a session exists (test). No handwritten JWT code. |
| OIDC transaction | One-time, atomically deleted, requires state digest and browser-binding digest, ten-minute expiry, PKCE verifier AES-256-GCM encrypted with the row id as AAD, nonce derived by HMAC (only digests stored), fixed redirect URI, relative-only return path. `allowInsecureHttp` is code-only. |
| Sessions | 32-byte CSPRNG token, SHA-256 digest only, rotation at login, 7-day idle / 30-day absolute, active-account check each request, revoked on logout, host-prefixed Secure HttpOnly SameSite=Lax cookie on HTTPS, exact token-shape validation. |
| CSRF | HMAC of the server-validated session token with an HKDF key (no forgeable client cookie), constant-time compare, exact `Origin` when present, `Sec-Fetch-Site: cross-site` rejected, Spring ordering (CSRF, 401, 403), logout protected. Anonymous token has no ambient authority to protect. |
| Identity | `(provider, canonical issuer, subject)`; never merged by email; deleting/disabled blocked; concurrent first logins and concurrent admin enrollment tested; admin bootstrap and USER/ADMIN roles as Spring; reauth requires the expected active user. All SQL parameterized. |
| Dispatch | Unknown `APP_BACKEND` or missing secret fails closed (503). Internal prefix reachable only with a proxy-issued HMAC marker, only in Next mode (verified on a production build with a Spring recorder: zero fallback requests). Unported APIs answer 503, never reach Spring. |
| Exposure | Generic problem+json errors; worker logs error codes only; profile returned only to its owner with a restricted avatar host. |

## Forward-looking notes (not vulnerabilities today)

1. **ARCH-006:** a completed `deletion_reauth` transaction currently issues a normal session. No code creates such a transaction yet (`?reauth=` returns 404). The deletion start route must require an authenticated session of the expected user and record the reauthentication on the existing session, as Spring does.
2. **ARCH-004:** `/oauth2/authorization/google` writes one transaction row per request; the shared limiter belongs to ARCH-004.

## Not covered

Live Google, a deployed environment, secret-manager handling, and a logged-in browser flow in Next mode (needs a disposable database in the browser suite; planned for ARCH-007 cutover).
