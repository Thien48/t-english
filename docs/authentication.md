# Authentication design

Status: approved architectural direction for future implementation, 2026-10-21. No authentication endpoints, dependencies, session tables, credentials, or proxy configuration were created by harness setup. [ADR 0001](decisions/0001-authentication-ownership.md) records the decision.

## Alternatives and choice

| Choice | Advantages | Costs and trust boundary |
| --- | --- | --- |
| A: Spring owns Google OIDC and app sessions | One identity/authorization owner; fits the existing JPA/Flyway backend; durable JDBC sessions use existing PostgreSQL | Requires deliberate browser routing, CSRF integration, and forwarding the app session for private Next server reads |
| B: Next.js owns authentication as BFF | Convenient Next server session access; can isolate browser/provider tokens at the BFF | Adds server-to-server identity propagation and another trust boundary; Spring must validate short-lived audience-bound signed context or another authenticated protocol, never arbitrary identity headers |

Choose A. Do not also install a Next authentication framework or invent a browser JWT layer. A gateway/reverse proxy routes public paths; it does not become a second authentication authority. Revisit only through a reviewed decision if hosting makes the selected routing impossible.

Future dependencies should use Boot 4.1.1 dependency management: Spring Security, `spring-boot-starter-security-oauth2-client`, `spring-boot-starter-session-jdbc`, and appropriate Security/OIDC test support. They are absent today. [Boot dependency coordinates](https://docs.spring.io/spring-boot/appendix/dependency-versions/coordinates.html).

## Browser and server flow

1. **Initiation:** browser navigates to `/oauth2/authorization/google`. Spring creates a short-lived authorization request bound to the initiating browser session, with unpredictable state, nonce, and PKCE S256. Restrict post-login destinations to validated same-origin relative paths; reject scheme-relative paths and external redirects.
2. **Google:** request only `openid profile email`. Use a confidential web OAuth client with its secret on the backend. No offline access/refresh-token request is needed just to keep an application session alive.
3. **Callback:** Spring receives `/login/oauth2/code/google`, consumes the stored one-time request, verifies state/browser binding, and exchanges the code server-side with the PKCE verifier. Reject unsolicited, expired, mismatched, or replayed callbacks and provider errors without creating an authenticated session.
4. **Token validation:** use Spring OIDC libraries and configured trusted Google discovery/JWK endpoints. Validate signature/allowed algorithm, issuer, audience, expiry, nonce, and applicable `azp`/time/hash claims. Restrict issuer/discovery inputs to configured providers; never fetch a JWK URL supplied by an unverified token. PKCE for a confidential client must be configured and tested, not assumed from public-client defaults.
5. **Local account:** resolve the identity using provider + validated canonical issuer + case-sensitive subject. If absent, create user and identity atomically. On a unique-identity race, roll back the losing transaction and reload the winner in a new transaction; do not continue using an aborted PostgreSQL transaction or leave an orphan user.
6. **Returning login:** load the existing local user from that identity; update permitted provider metadata without overwriting user-selected preferences. Email changes do not create a new account or change ownership. Deleted/disabled accounts cannot regain an active session through stale cached context.
7. **Session creation:** retain Spring's session-fixation protection and rotate the identifier after successful authentication. Persist a minimal principal containing the local UUID and authorized application roles. A Google profile or domain does not grant admin privileges.
8. **Validation:** Spring restores the verified security context from its server session on each private request, checks lifetime/account eligibility, and enforces endpoint/service authorization. Cookie presence alone is not proof of authentication.
9. **Frontend routes:** private Server Components call the trusted Spring session/profile API with the incoming application cookie and no shared caching. Forward cookies only to the configured backend; do not follow redirects carrying credentials to another host. A 401 produces an appropriate same-origin login redirect. Private APIs still enforce their own access rules; client-only hiding is insufficient.
10. **Logout:** a CSRF-protected POST invalidates the server session, clears the matching cookie, and causes frontend personal caches to be cleared. Subsequent use of the old cookie fails. Application logout does not log the user out of Google globally.

Spring's [OIDC login](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/index.html), [PKCE support](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/authorization-grants.html), and [session management](https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html) are the implementation references. The protocol itself is not to be reimplemented.

## Identity linking

- Google external identity key is `(google, validated issuer, sub)`, not email. Accept only issuer forms permitted by the configured provider validator, then normalize an approved alias to the one canonical stored issuer. Never broaden validation by string manipulation before trust is established. [Google identity guidance](https://developers.google.com/identity/openid-connect/openid-connect).
- Enforce unique `(provider, issuer, provider_subject)` in PostgreSQL. Treat subject as case-sensitive. Display/contact email is mutable metadata and not a unique authentication key.
- Initial AUTH-002 supports creation and returning identities. Automatic linking/merging by email is prohibited. A different subject with the same email remains a separate identity/account unless an explicit linking flow proves control of both.
- A later linking flow requires an already authenticated local user, recent reauthentication, CSRF protection, and fresh state/nonce bound to a distinct linking intent and local account. It cannot claim an identity owned by another local account. Never repurpose an ordinary login callback as an implicit link.
- Unlinking requires reauthentication and cannot remove the last usable login method. Account recovery and manual merges need a separate policy and feature; email equality is not proof of control.

## Sessions and provider token handling

Use Spring Session JDBC for application sessions across restarts/instances. Let Flyway own the eventual session schema; disable independent auto-initialization. Configure expiry cleanup, consistent serialization across deploys, and account-wide session revocation. In-memory sessions are acceptable for isolated tests, not the intended persistent production behavior. [JDBC session reference](https://docs.spring.io/spring-session/reference/configuration/jdbc.html).

Approved account-deletion policy (2026-10-25): deletion requires a new verified Google OIDC authentication using `prompt=login` and `max_age=300`; validate the signed ID token's `auth_time` within five minutes and bind it to the same existing local user. Deletion is non-cancellable, immediately blocks the account, and purges after 30 days. After purge, a later sign-in creates a new empty account. Backup expiry is expected within 30 days and restore procedures must replay deletions; the deployment's backup operations must enforce that expectation.

Session lifetime policy: seven-day inactivity expiry and thirty-day absolute expiry from authentication. A persistent cookie must never outlive absolute expiry; enforce both limits server-side regardless of browser Max-Age. Session renewal must not reset the absolute authentication time silently. Document and test restarts, multiple devices, expiry cleanup, and stale-session revocation.

Minimize stored session attributes. Do not retain Google access/ID tokens or an entire provider principal by accident through framework serialization. Use provider tokens only server-side as needed for login/userinfo, then remove unneeded authorized-client state. If a later feature needs retained provider tokens, require a specific storage/encryption/rotation policy. Google refresh tokens are not a substitute for application-session persistence.

## Cookies, CSRF, and CORS

| Environment | Planned cookie/routing policy |
| --- | --- |
| Production HTTPS | Host-only `__Host-tenglish-session`, `Secure`, `HttpOnly`, `Path=/`, `SameSite=Lax`, no Domain attribute; bounded Max-Age |
| Development gateway | `http://localhost:3000` routes Spring paths; separate unprefixed development cookie with Secure disabled only for loopback HTTP; otherwise preserve flags |
| Tests | Dedicated isolated cookie jar and fixture origin; never reuse a real browser profile or real session |

`Lax` permits the top-level GET redirect back from Google; do not switch to form-post callback behavior without reviewing SameSite implications. SameSite does not replace CSRF tokens.

Use Spring's session-backed CSRF token and a same-origin no-store bootstrap response containing the token and expected header name. Keep the token in client memory; submit it on unsafe methods and logout. Refresh it after login/logout because the old token is cleared. Keep framework deferred-token/BREACH behavior consistent with the selected token representation; do not disable CSRF globally for a JSON API. OAuth callback protection uses state/nonce/PKCE and browser-session binding. [Spring CSRF integration](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html).

Same-origin production traffic needs no broad browser CORS grant. If a separate-origin development fallback is explicitly selected, permit only the exact frontend origin, credentials, required methods, and the actual CSRF header. Use browser `credentials: include`; never combine credentialed requests with wildcard origins. CORS preflight must run before authentication rejection. Sibling hostnames do not automatically give the Next server access to a backend host-only cookie; review SSR routing rather than broadening Domain casually.

## Google client and redirect configuration

Use separate development/production OAuth web clients, configured by the project owner in Google Cloud. Set branding/consent, audience/test users while testing, and authorized exact callback URIs. No real IDs/secrets are present in these documents. Keep client secrets in a deployment secret store or ignored local environment, never `NEXT_PUBLIC_*`.

| Environment | Planned registered redirect URI |
| --- | --- |
| Local same-origin gateway | `http://localhost:3000/login/oauth2/code/google` |
| Production | `https://<approved-app-host>/login/oauth2/code/google` (template only) |

Neither gateway nor registrations exist yet. The current API port is 8080. A deliberate direct-backend local alternative would need its own exact `http://localhost:8080/login/oauth2/code/google` registration and the documented cross-origin/SSR review; it is not an interchangeable URL. No wildcard callbacks or arbitrary preview hosts.

At the gateway, route `/api/**`, `/oauth2/**`, `/login/oauth2/**`, and `/logout` to Spring and other pages to Next. Configure the external origin explicitly or trust forwarded host/protocol headers only from the controlled proxy. Do not derive security-sensitive redirect destinations from arbitrary client Host/Forwarded headers. TLS, private backend exposure, cookie forwarding, and callback routing need integration verification before release.

## Errors, ownership, and deletion

- Distinguish canceled consent, expired request, rejected token, provider outage, and local persistence failure with safe user messages. Log only redacted reason codes/correlation IDs. Do not reflect callback tokens, codes, state, exceptions, or user-supplied redirect values into UI/logs.
- Private APIs return Problem Details 401/403 as appropriate; foreign-owned resources generally return 404. Spring Security handlers, not just controller advice, enforce the error contract. Reauthentication must not replay a non-idempotent mutation automatically.
- Services use the verified local UUID and owner-scoped queries for every personal read/update/delete. No frontend-supplied owner, email, Google subject, or role may override it.
- Deletion needs recent authentication + CSRF. First deny new use and invalidate all sessions, then delete owned rows/identities according to the retention plan. Prevent an in-flight login from recreating/reactivating a deleting account; finalize deletion before allowing a deliberate fresh registration. Removing local data does not delete a Google account. Document backup expiry and retained audit-data limits.

## Verification and release boundary

See [the security test matrix](verification.md). Use a local OIDC provider double with controlled discovery/JWKS/token responses for actual protocol failures. Mock authenticated users only for service/authorization tests. Live Google staging smoke tests are an optional separate operational check, never a normal CI prerequisite. Do not release private features until AUTH-001 through AUTH-004 and the required identity schema are verified together.

## Public guest learning — GUEST-001

`/guest` and allowlisted learning sections are public, separate from unchanged protected `/home` and admin routes. GuestProvider is a presentation/data-access restriction for public learning, not identity, a cookie, a JWT, an authorization header or a backend principal. No guest account is created. Guest SSR never loads a profile; its shell receives no fabricated AdminProfile. Login links disable prefetch. A forged guest cookie/query cannot enter protected routes.

Private streak/completion/notebook/lookup APIs keep Spring USER/session/CSRF policy unchanged. Guest components do not mount personal panels or call these APIs; they ignore existing account cookies for rendering. Existing account cookies are not invalidated merely by visiting `/guest`. Only the real login/logout flow affects authentication; no guest data is promoted/merged. Guest IPA recordings bypass all existing recording-cache reads/writes/deletes. See [focused review](reviews/guest-001-security.md).

## Next.js-owned authentication (ARCH-003, behind `APP_BACKEND=next`)

Since ARCH-007 (2026-11-23) Next is the only authority: Spring and `BE/` were retired (last commit with them: b71acb4), and the Spring-specific sections above are historical. `APP_BACKEND` is read at request time by `FE/src/proxy.ts`: unset or `next` serves; any other value, including `spring`, answers 503, as does a missing `AUTH_SECRET_KEY`. In `spring` mode the proxy passes through and the existing `next.config.ts` rewrites forward `/api/*`, `/oauth2/*`, `/login/oauth2/*` and `/logout` to Spring unchanged. In `next` mode the proxy rewrites the same paths to the internal `/next-backend/[[...path]]` handler; direct access to that prefix is rejected (404) unless the request carries an HMAC marker only the proxy can produce. An API route that is not yet ported answers 503 problem+json; it is never forwarded to Spring, because a Next session is not a Spring session. Switching backend always requires a fresh login; Spring sessions are never deserialized.

- **OIDC:** `openid-client` 6.9.0 authorization-code flow with PKCE S256, state and nonce (the nonce is derived from the state with HMAC so only digests are stored). The one-time transaction (ten minutes, bound to an HttpOnly browser cookie, PKCE verifier AES-256-GCM encrypted and bound to its row id) is consumed atomically before the code exchange. `openid-client` does not verify the ID-token signature for tokens returned by the token endpoint, so signature, issuer, audience, expiry and algorithm are additionally verified with `jose` 6.2.17 against the provider JWKS; the login is rejected before any session exists. Provider tokens are discarded.
- **Identity:** `(google, https://accounts.google.com, subject)`; never merged by email; bootstrap-admin enrollment through the singleton `admin_accounts` row and `ensureBootstrapAdmin` under the authorization lock, exactly as Spring; deleting/disabled accounts cannot sign in; deletion reauthentication requires `prompt=login`, `max_age=300`, `auth_time` and the expected user (its start route belongs to ARCH-006).
- **Sessions:** 32-byte opaque token in `__Host-tenglish-next-session` (HTTPS) or `tenglish-next-session` (local HTTP), HttpOnly, SameSite=Lax, Path=/; only its SHA-256 digest is stored in `next_sessions`. Rotated at login, seven days idle, thirty days absolute (renewal never extends the absolute bound), active-account check on every request, revoked on logout. `node jobs/auth-worker.mjs` (active when `APP_BACKEND` is unset or `next`, idle for any other value; advisory-lock protected) removes expired sessions and OIDC transactions every minute.
- **CSRF:** `GET /api/v1/auth/csrf` keeps the `{token, headerName: X-XSRF-TOKEN, parameterName}` contract. The token is an HMAC of the server-validated session token under an HKDF-derived key; there is no client cookie to forge. Unsafe methods (including logout) also require an exact `Origin` when one is sent and reject `Sec-Fetch-Site: cross-site`. Order matches Spring: CSRF, then 401, then role 403.
- **Configuration (server-only):** `AUTH_SECRET_KEY` (32 bytes base64), `APP_PUBLIC_ORIGIN` (HTTPS in production), `GOOGLE_OAUTH_CONFIGURED`, `GOOGLE_CLIENT_ID/SECRET`, `ADMIN_ENROLLMENT_*`, `DATABASE_URL`. Next mode validates the schema catalog (`initializeServer()`) before serving; a failure answers 503 and is retried.

### Account deletion and purge in Next mode (ARCH-006)

Spring kept the deletion challenge and its proof as two HTTP-session attributes. Next mode stores each as one HttpOnly signed cookie (`__Host-tenglish-next-deletion` on HTTPS): `kind.timestamp.HMAC`, where the HMAC (HKDF subkey of the CSRF key) covers the opaque session token, the user id and the timestamp. A proof therefore cannot be moved to another session or account, lives at most five minutes, and dies with the session. Flow: `POST /api/v1/me/deletion/reauth` (CSRF, session) sets the pending challenge; `GET /oauth2/authorization/google?reauth=deletion` is a 404 unless that challenge is valid for this session, then starts an OIDC transaction with `intent=deletion_reauth`, the expected user id, `prompt=login` and `max_age=300`; the callback never creates or rotates a session: the verified Google identity must belong to the session's user and `auth_time` must be present, within five minutes and not older than the challenge (30 s skew), otherwise the session is revoked as Spring invalidates it. `DELETE /api/v1/me` needs the proof (428 otherwise), locks the authorization row then the account row, marks the account `deleting` and revokes all its sessions. The auth worker also runs the V11 purge every minute under its advisory lock: `deleting` accounts older than thirty days, batches of 100, `FOR UPDATE SKIP LOCKED`; foreign keys cascade their data. No schema change was needed.
