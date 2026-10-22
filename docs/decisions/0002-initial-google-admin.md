# ADR 0002: Initial Google administrator

- Date: 2026-10-22
- Status: accepted for ADMIN-001 local implementation on 2026-10-22; production rollout remains separately controlled.
- Scope: ADMIN-001; preserves Spring-owned OIDC and server sessions from [ADR 0001](0001-authentication-ownership.md).

## Context and scope

The user narrowed the immediate objective from the general users/identities schema to one initial administrator and explicitly selected Google sign-in. The repository has no account, authentication, or role implementation. General user registration/profile/linking and learning ownership are broader unfinished features.

Implement a single tracked admin-only slice, ADMIN-001, with FOUNDATION-001 as its completed tooling dependency. It supplies its own minimal admin persistence, verified Google login, bounded JDBC session, protected admin identity page/API, and logout. This deliberately changes the immediate delivery order; it does not mark DATA-001 or AUTH-001 through AUTH-004 complete or claim their broader criteria have passed. Those features retain their existing dependency graph. No user-management/content-management screens are included.

## Identity and initial grant

- Store one admin record with a local UUID and unique `(google, validated canonical issuer, case-sensitive subject)`. A database singleton constraint limits this initial feature to one record. Only an active stored admin receives the server-assigned ADMIN authority.
- The owner explicitly configures an enrollment address privately and enables initial enrollment; both are server-only configuration and enrollment is disabled by default. A matching verified Google identity can populate the empty singleton once. This is an explicit initial grant, not an email-based merge or an open first-login-wins rule.
- Email-based enrollment requires the configured complete address, `email_verified=true`, and a Google-authoritative email (Gmail or verified Workspace with the appropriate `hd` claim). For a Google account using third-party email, require an explicitly pinned verified Google subject instead of treating `email_verified` alone as current mailbox ownership. Do not implement custom token verification.
- After enrollment, compare the persisted issuer/subject, not the current email, to authorize login. Changed email for the same subject preserves the account; the same email with a different subject fails. Changing an environment email must not transfer ownership. Disable the enrollment flag after initial binding; a disabled record remains present and cannot be automatically replaced.
- Insert atomically. A concurrent unique/singleton conflict rolls back, reloads the winner in a fresh transaction, and succeeds only for that same verified identity. Other accounts create no local row and receive no admin session. No public grant/reset/link/unlink endpoint exists.

## Authentication and sessions

Use the existing Spring-owned authorization-code OIDC design, framework issuer/audience/signature/expiry/state/nonce verification, PKCE, safe same-origin redirects, and session-ID rotation. Use Spring Session JDBC with Flyway-owned tables and a minimal local principal; do not retain provider access/ID/refresh tokens after authentication.

Proposed admin lifetime for approval: 30-minute inactivity and 8-hour absolute lifetime, enforced server-side. Use a browser-session cookie, Secure/HttpOnly/host-only in HTTPS production, SameSite=Lax, and CSRF-protected POST logout with server invalidation. Check the stored admin's active status on protected requests. This policy is specific to ADMIN-001; it does not silently approve the longer proposed general-user policy in AUTH-003.

Keep a single external origin with routing to Spring for API/OIDC/logout and Next for pages. Server-rendered admin pages forward cookies only to the fixed trusted backend and never share-cache private responses. Existing public IPA reads remain public. Other Google accounts cannot access the admin page/API even if they can authenticate to Google.

## Deployment and verification

Follow the [admin migration/verification plan](../migrations/0002-admin-001-bootstrap.md) before generating/executing schema changes. Real Google OAuth client settings belong in ignored local configuration or deployment secrets, never chat, committed examples, logs, or public Next variables. Automated tests use a local provider double and disposable databases.

Future general users/roles must explicitly reconcile this admin identity with the approved user model through a reviewed migration; do not auto-merge by email or introduce a second authentication owner. Multi-admin management and recovery are separate scopes.

Reference: [Google token identity and email authority guidance](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). This informs the initial enrollment check; the application still uses Spring's OIDC validation rather than a bespoke JWT path.
