---
name: security-review
description: Review T-English authentication, sessions, account linking, and personal-data isolation for concrete defects and missing tests. Review only unless remediation is explicitly requested.
---

Treat this as STRICT work. Read applicable instructions, relevant source/diff, and [security guidelines](../../../docs/security-guidelines.md). Read [authentication](../../../docs/authentication.md) for identity/session/OIDC changes and [database design](../../../docs/database-design.md) only for persistence changes.

Trace the affected trust boundaries. Verify framework-based OIDC validation, state/nonce/PKCE and replay handling; session rotation/expiry/invalidation; CSRF/CORS/proxy behavior; provider+issuer+subject identity; owner-scoped data access; secret/token handling; and negative tests relevant to the change. Do not expand into unrelated checklist items.

Report findings with severity, file/line, exploit preconditions, impact, and correction. Separate confirmed defects, design gaps, and untested assumptions. Mock principals do not prove protocol validation. Never probe production, live external providers, or real user data during ordinary review.

Do not modify product/configuration/tracking files during review-only work. If fixes are authorized, keep them within the selected feature and root migration/architecture rules.
