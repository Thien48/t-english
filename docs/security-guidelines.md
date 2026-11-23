# Security review requirements

The canonical authentication policy is [authentication](authentication.md); data invariants are in [database design](database-design.md). This file defines review focus and evidence, not a second architecture.

## Trust boundaries

Treat browser inputs, path IDs, profile fields, provider metadata, uploaded audio, callback parameters, and forwarded headers as untrusted. Only configured OIDC verification establishes external identity; only the server security context establishes the local owner. Ignore/deny user-supplied identity/role headers at the public edge.

| Boundary | Required control and evidence |
| --- | --- |
| Google -> Next server | Trusted library verification; code/PKCE/state/nonce binding; issuer/audience/signature/expiry checks; callback replay and rejection tests |
| Browser -> session | HTTPS production cookie flags, bounded persistence, rotation, logout invalidation, CSRF, exact-origin policy |
| Server Components -> Next server | Read the verified session in-process; never forward cookies to another service; no arbitrary forwarded identity; no shared personal cache. The e2e profile hook (`FE/src/server/e2e-fixture.ts`) is loopback-only and must never be enabled in a deployment |
| Service -> personal data | Owner-scoped read/update/delete and nested-object checks; User A versus User B tests; server-owned scores/roles/IDs |
| Database -> lifecycle | Unique identity, transactional creation, retry/idempotency constraints, revocation/deletion, isolated migration verification |

## Review checklist

- Default-deny new private routes; explicitly allow intended public catalog/auth/probe routes. Restrict operational endpoints; do not expose actuator env/config/heap data.
- Validate request shape, size, enum/range, and field allowlists. Avoid mass assignment. Use parameterized JPA queries and safe output encoding; do not render provider/content HTML unsanitized.
- Keep CORS and CSRF separate. Test missing/invalid CSRF tokens even with a valid session and after token renewal. Do not disable protection because the API uses JSON.
- Check security-filter 401/403 handling, unauthorized methods, replayed requests, expired sessions, disabled/deleted users, and role escalation. A frontend redirect is not access control.
- Treat email as profile data. Review same-email/different-subject cases, changed email, simultaneous first logins, link-to-existing-account attacks, and last-identity unlinking.
- Keep Google secrets and sensitive tokens server-side. Inspect serialized session principals/authorized clients for unnecessary tokens. Avoid credentials, session IDs, authorization headers, callback query strings, private answers, or audio in logs and test artifacts.
- Store production secrets outside Git. Example local/CI passwords are disposable fixtures, not deployment defaults. Use separate DB runtime/migration privileges, restrict network access, and bound request/connection/query timeouts.
- Return generic safe auth errors with correlation IDs; prevent open redirects and untrusted Host/Forwarded injection. No token-in-URL navigation.
- Clear personal frontend query caches on logout/account change. Disable caching of private/CSRF responses in Next, proxies, and CDNs.
- For future audio processing: explicit consent, MIME/content/size/duration limits, safe object keys, private access, server-side ownership, rate limits, deletion TTL, and provider transfer review. A user-supplied avatar/audio URL must not enable arbitrary server-side fetching.
- Check dependency advisories against exact resolved versions when dependencies or deployment are changed; do not claim a source review is a vulnerability scan. Pin/review dependency and CI updates deliberately.

## Reporting and release

Use findings with severity, exact location, impact, exploit preconditions, and recommended fix. Distinguish a demonstrated bug from an unimplemented control or an unrun check. The local `security-review` skill is review-only unless fixes are explicitly requested.

Authentication/data releases require the negative test matrix in [verification](verification.md), including PostgreSQL concurrency/isolation behavior. Mocked principals and a green build are insufficient evidence for token validation or session security. No production database, real user credentials, or live Google requirement in ordinary automated tests.
