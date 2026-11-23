# Architecture and repository audit

Audit: 2026-10-21, baseline commit `fd95f7a`. The working tree was clean. Harness creation was subsequently approved; product implementation was not. Version observations below are repository facts, not recommendations to upgrade.

Implementation update, 2026-10-22: FOUNDATION-001 was separately authorized. FE now has ESLint, Vitest/Testing Library, Playwright/axe, isolated fixtures, and CI checks; see [verification](verification.md). Node requirements now follow `FE/package.json` (`^22.22.2 || ^24.15.0 || >=26.0.0`). The audit table below retains its historical baseline; authentication and user persistence are still unimplemented.

## Observed implementation

| Area | Evidence and current behavior |
| --- | --- |
| Frontend | `FE/package.json`, lockfile, and installed packages agree on Next.js 16.4.2, React/React DOM 19.3.1, TypeScript 5.9.3, TanStack Query 5.104.5, Tailwind 4.3.3. next-themes 0.4.6 is declared. Node >=22 is required; CI/Docker use 24. |
| Rendering | App Router server layout/page render a client learning dashboard. Feature hooks use a shared GET client with a ten-second timeout. `next.config.ts` uses standalone output. Strict TypeScript is enabled. |
| Experience | Six sample IPA sounds, category filtering, selected sound explanations, EN/VI/ES dictionaries, theme/locale preferences, responsive CSS, focus styles, reduced-motion support, and loading/error/empty states. Accessibility/browser behavior has not been verified in this audit. |
| Backend | `BE/pom.xml`: Boot 4.1.1, Java 21, MVC, Validation, JPA, Flyway, PostgreSQL, Actuator. Domain-first `ipa` package has controllers, DTOs, service, repository, and entity. Maven wrapper pins 3.10.0; Docker builder currently uses a floating Maven 3.9 image. |
| Database | PostgreSQL 17 in Compose/CI. V1 creates `ipa_sounds`; V2 seeds six records. Examples are comma-separated and explanations use three language columns. Hibernate validates schema; Flyway runs at startup. |
| HTTP | Public `/api/v1/ipa/sounds` list/filter/detail. DTO responses; service read-only transactions; Problem Details for missing sounds and framework errors. Health/info Actuator exposure; health details hidden. |
| Authentication | No Spring Security/OIDC dependencies, security chain, application user model, login/logout, or ownership authorization. localStorage contains locale preference, not authentication tokens. |
| Tests | Eight JUnit Jupiter/AssertJ HTTP tests in one Spring Boot test class. H2 defaults locally; environment-overridable PostgreSQL in CI. No separate service unit, security, frontend component, or browser test suite. |
| CI | Existing `npm ci`, typecheck, build, and Maven verify against a disposable PostgreSQL 17 service. No frontend lint/test scripts or security/dependency scanning job. |
| Instructions | No root/nested AGENTS files or repository skills at audit time. |

## Boundaries to preserve

```mermaid
flowchart LR
  B[Browser] --> G[Proposed same-origin HTTPS gateway]
  G -->|Pages| N[Next.js FE]
  G -->|API and login routes| S[Spring Boot BE]
  N -->|Private server reads with session| S
  S -->|OIDC code exchange| O[Google]
  S --> P[(PostgreSQL)]
```

The gateway, authentication, and private reads in this diagram are approved design, not deployed infrastructure. Today the browser calls a separately addressed public backend directly.

- Keep a modular monolith: controllers -> services -> repositories, with DTOs at the HTTP boundary. Add modules only with approved features; keep identity/session logic separate from learning logic.
- Keep HTTP transport in `FE/src/lib`, feature calls/types under `FE/src/features`, and shared locale/theme providers in their current locations. Prefer Server Components where useful; retain client boundaries for browser interaction.
- **ARCH-007 (2026-11-23): Spring is retired.** Next.js serves all API, auth and private SSR in-process (ADR 0005); `BE/` was removed with the user's approval (last commit containing it: b71acb4) and the Flyway history moved byte-for-byte to `FE/db/migration` ([plan](migrations/0014-arch-007-cutover-readiness.md)). The Spring-era descriptions in this document are historical.
- The Next server owns identity and sessions; Server Components read the verified session in-process. See [ADR 0001](decisions/0001-authentication-ownership.md) and [authentication](authentication.md).
- Preserve `/api/v1` contracts. New personal APIs derive ownership from the security context. [API contracts](api-contracts.md) separates present routes from proposed routes.
- Use Flyway and PostgreSQL constraints for new persistence. Existing V1/V2 remain unchanged. [Database design](database-design.md) is a logical design, not executable migration material.

## Gaps and risks

1. Public reads are the only implemented domain behavior. Adding private resources before authentication and ownership checks would expose data.
2. Current GET-only CORS and credential-free cross-origin fetch do not support authenticated writes; the selected gateway approach requires future routing and client changes. The older Vercel/separate-origin README guidance must not be copied unreviewed into cookie authentication.
3. Application configuration includes development database password fallbacks. Production needs externally supplied secrets, least-privilege runtime credentials, and a separate migration role/process.
4. Tests run Flyway and accept `TEST_DB_*` environment values. Harness setup must not run them; future testing must use the approved disposable boundary.
5. H2 cannot prove PostgreSQL constraints/locking/concurrency. Missing frontend/security tooling is tracked as `FOUNDATION-001` and later auth requirements.
6. Content entities needed by progress, exercise history, and vocabulary do not exist. Track them through `CONTENT-001`, not invented foreign keys to the IPA table.
7. Source-level responsive/accessibility support is not runtime evidence. IPA-001 remains pending until its full criteria pass.
8. Maven Docker/wrapper versions differ; image tags and GitHub Action tags are mutable. Pinning/updating build infrastructure should be a scoped follow-up, not a silent application upgrade.

## Harness ownership

`AGENTS.md` holds invariants and routing; nested files contain application-specific rules. Skills contain procedures. `harness/feature_list.json` owns feature status/evidence; progress is an append-only session history and handoff is the latest restart state. Documents own detailed contracts. Avoid copying the same instructions into every artifact.

The dependency-free `node harness/verify.mjs` validates metadata, references, feature dependencies, completion evidence, and command availability. It does not prove feature behavior or truthful evidence. See [verification](verification.md).

## Open decisions

Exact hosting domains/gateway, production session durations, retention policy, full learning-content format, and pronunciation provider/scoring policy remain unresolved. The documents give proposed defaults where needed. Recheck the actual manifests before future version-sensitive work; Boot-managed dependencies should follow the existing Boot version.

## Guest public boundary — 2026-10-26

GUEST-001 adds Next public `/guest` learning routes and a GuestProvider restriction around shared client learning components. The guest shell has no profile/identity and no server profile fetch. Account `/home` server checks and Spring private API rules are unchanged. Readiness is in the feature tracker, not the historical audit above. Details: [guest auth boundary](authentication.md#public-guest-learning--guest-001) and [focused review](reviews/guest-001-security.md).
