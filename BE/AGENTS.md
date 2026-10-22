# Backend

Read the root [working agreements](../AGENTS.md). Keep the modular monolith and existing `com.tenglish` package structure.

- Baseline: Spring Boot 4.1.1 and Java 21, Maven Wrapper 3.10.0, PostgreSQL 17, Flyway. Verify the POM and Boot-managed versions before adding dependencies; avoid redundant libraries or separately pinning managed Spring versions.
- Group by domain, then controller/service/repository/domain/DTO as the existing `ipa` module does. Keep authentication separate from learning-domain logic. Controllers validate request DTOs; services own transactions and authorization-sensitive operations; repositories scope personal data to the authenticated owner. Never return JPA entities directly.
- Preserve `/api/v1` conventions and `application/problem+json` errors. Spring Security filters need their own compatible authentication/denial handlers; controller advice alone cannot handle filter failures.
- Use Spring Security for OIDC, sessions, endpoint authorization, and appropriate service boundaries. Do not introduce custom tokens, trust user headers from browsers, or copy Spring 5/6 examples without checking Boot 4/Security 7 compatibility.
- Use Flyway for all schema changes, including future Spring Session tables. Keep Hibernate `ddl-auto: validate`; disable independent session-schema initialization when Flyway owns it. Obtain migration-plan approval before generating or executing migrations. Never test against production or modify V1/V2 in place.
- Test authentication with controlled OIDC infrastructure and Spring Security test helpers. Mocked authenticated principals prove authorization behavior, not real token/state validation; test both paths separately.
- Existing command from `BE/`: `.\mvnw.cmd -B -ntp verify` (Windows) or `sh ./mvnw -B -ntp verify` (Linux/macOS). The test profile starts HTTP and runs Flyway. Default H2 is disposable, but inherited `TEST_DB_*` can redirect it. Use the guarded runner described in [verification](../docs/verification.md) after test-migration authorization.
- PostgreSQL integration checks remain required for real constraints, migration SQL, locking, and concurrency; H2 compatibility mode is not equivalent. Existing CI provisions a disposable PostgreSQL 17 database.
