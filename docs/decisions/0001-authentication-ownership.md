# ADR 0001: Spring owns authentication and application sessions

- Date: 2026-10-21
- Status: superseded for the target architecture by approved [ADR 0005](0005-nextjs-backend-consolidation.md), 2026-11-15. Spring remains the current runtime authentication/session authority until the staged ARCH-007 cutover. The original decision below is retained as history.
- Scope: Next.js frontend, Spring Boot backend, Google OIDC, PostgreSQL

## Context

The audited repository already has a Boot 4.1.1 modular monolith, PostgreSQL/Flyway, and Next.js 16.4.2. It has no authentication library or user schema. The product needs persistent sessions and strict user ownership. Existing browser calls cross origins, and older README text suggested password login and separate deployment origins.

## Decision

Choose Option A: Spring Security handles Google authorization-code OIDC and server-side application sessions. Use PKCE, trusted claim verification, provider/issuer/subject identities, explicit linking policy, and Spring Session JDBC persistence. Prefer one public HTTPS origin routing pages to Next and auth/API requests to Spring. The browser receives an opaque secure session cookie; Next does not become a second authentication authority.

Option B (Next-owned BFF authentication with validated server-to-server context) is viable but adds another authentication boundary and is not selected. Never substitute unverified `X-User-Id`-style headers for that validation. No parallel implementation of both options.

## Consequences

- Identity, authorization, and learning ownership remain close to the existing backend data layer.
- Durable sessions need a later approved Flyway migration, expiration/cleanup, and serialization/revocation design.
- Same-origin gateway, cookie forwarding for private Next rendering, and CSRF bootstrap require future implementation. The current separate-origin client cannot simply be labeled authenticated.
- The persistent session policy does not require Google refresh tokens. Avoid retaining unneeded provider tokens, including via framework session serialization.
- Exact hosting domains, cookie lifetimes, retention periods, and Google client registration remain explicit implementation decisions. Revisit the architecture if the hosting topology cannot support the gateway; review this ADR before changing ownership.

## References

- [Authentication specification](../authentication.md)
- [Spring OAuth login](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/index.html)
- [Spring Session JDBC](https://docs.spring.io/spring-session/reference/configuration/jdbc.html)
- [Google OIDC identity](https://developers.google.com/identity/openid-connect/openid-connect)
