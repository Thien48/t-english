# Backend

Read the root [working agreements](../AGENTS.md) first.

- Baseline: Spring Boot 4.1.1, Java 21, Maven Wrapper 3.10.0, PostgreSQL 17, and Flyway. Verify the POM before version-dependent work and rely on Boot-managed dependency versions.
- Preserve the modular monolith and `com.tenglish` domain-first structure. Controllers validate DTOs, services own transactions and authorization-sensitive behavior, repositories scope personal data to the authenticated owner, and HTTP responses never expose JPA entities.
- Preserve `/api/v1` and `application/problem+json`. Security-filter failures need compatible authentication/denial handlers because controller advice does not handle them.
- Use Spring Security for OIDC, sessions, and authorization. Do not introduce custom tokens, browser identity headers, or unverified principals. Protocol tests must exercise the real security chain with a controlled provider; mock principals cover authorization behavior only.
- Use forward-only Flyway migrations and keep Hibernate `ddl-auto: validate`. Never edit V1/V2 or enable automatic production schema creation. Schema/session migrations require the root STRICT workflow and approved plan.
- Run focused tests while editing. Before backend feature handoff or merge, run the relevant Maven/integration/PostgreSQL checks required by its criteria. H2 does not prove PostgreSQL constraints, locking, or concurrency.
- Backend tests run Flyway. Use the guarded command in [verification](../docs/verification.md) only after an approved disposable test-migration plan; never target production or inherited external database settings.
