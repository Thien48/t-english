---
name: security-review
description: Review T-English authentication, sessions, account linking, and personal-data isolation for security defects and missing tests. Review only unless remediation is explicitly requested.
---

Read applicable `AGENTS.md` files, relevant source/diff, `docs/authentication.md`, and `docs/security-guidelines.md`. Use `docs/database-design.md` for persistence changes. Do not modify product files, configuration, or tracking files during a review-only request; return findings for the implementation/verification workflow to record.

Trace trust boundaries and report concrete findings with severity, file/line, exploit preconditions, impact, and a proposed correction. Separate confirmed defects, design gaps, and untested assumptions. Prioritize:

- OIDC code flow, PKCE, state/nonce binding and replay, trusted issuer/JWK discovery, signature/audience/expiry checks, and safe callback/return URLs.
- Session ID rotation, security-context persistence, cookie flags/scope, idle/absolute expiry, server-side invalidation, account deletion, and cache isolation.
- CSRF on mutations/logout, token renewal, exact-origin CORS, proxy-header trust, and consistent security-filter errors.
- User A reading/updating/deleting User B's resources, forged owner IDs, nested-resource ownership, mass assignment, and privilege escalation.
- Unique identity races, changed/reused emails, unsafe automatic merging, linking to another user's identity, and unlinking the last login method.
- Secret/provider-token handling in browser bundles, storage, logs, URLs, fixtures, and session persistence; least privilege and minimal provider scopes.
- Missing negative tests, especially where mocked authentication bypasses the protocol under review.

Run only authorized safe checks; report unavailable checks explicitly. Never probe a live external service or production database as part of ordinary local review. If fixes are requested, keep them within that explicit scope and the root migration/architecture rules.
