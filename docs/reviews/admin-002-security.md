# ADMIN-002 focused security review

Date: 2026-10-30

Scope: persisted USER/ADMIN roles, exact-identity bootstrap migration, admin account APIs/UI, CSRF, session invalidation, final-admin concurrency, owner isolation, and recovery boundaries.

## Result

No confirmed security defects or unresolved design gaps were found in the reviewed scope.

- OIDC remains framework-validated and local identity resolution continues to use provider + validated issuer + case-sensitive subject; V14 does not link by email.
- `/api/v1/admin/accounts/**` requires `ROLE_ADMIN`; writes retain cookie-CSRF enforcement, return `no-store`, use bounded inputs, and expose only safe account summaries.
- ADMIN is additive to mandatory USER. Personal endpoints still resolve ownership from the verified local principal, not request-supplied user identifiers.
- Grant/revoke operations serialize on the authorization lock. Concurrent revocation tests confirm at least one active administrator remains.
- An actual role change invalidates every target session; idempotent operations do not create unnecessary invalidations.
- The forward-only rollout retains legacy recovery data. Collision and injected-failure tests establish transactional rollback in disposable PostgreSQL 17.

## Untested assumptions

- Ordinary verification uses controlled OIDC fixtures, not live Google credentials. Existing framework-level protocol tests remain the evidence for state, nonce, PKCE, and callback handling.
- Production migration-role privileges, backup restore, and deployment activation are operational checks outside this approved local/disposable boundary.
