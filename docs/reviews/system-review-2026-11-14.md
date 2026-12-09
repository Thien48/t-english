# System review and roadmap — 2026-11-14

Read-only review of FE, BE, database, security, operations and the harness. It sets the improvement roadmap now tracked in [the backlog](../../harness/feature_list.json). This document plans work and claims no product completion.

## Target and goal

- **Learners:** Vietnamese adults, from absolute beginner to intermediate (A0–B1), on mobile and desktop equally.
- **Goal:** anyone can start at their level and improve all four skills: listening, speaking, reading and writing.
- **Cost constraint:** work that needs a paid AI service, hosting or external monitoring is deferred. Those features are recorded as `blocked` with a cost reason and resume only when the user approves.

## Scores

| Area | Score | Main reasons |
|---|---|---|
| Learning UX | 5/10 | Writing is missing. Speaking has no feedback. Reading/Listening give no streak credit. No level check or path. |
| UI/UX & accessibility | 8/10 | Tokens, dark mode, S/M/L text, axe checks, 44px targets. Weaknesses: hard-coded Vietnamese copy, Vietnamese-first SSR, desktop-first CSS. |
| Architecture & code | 7/10 | Clear modules and a strong harness. Weaknesses: static FE content is disconnected from the DB `lessons` tables, and each feature duplicates fetch/CSRF code. |
| Database | 8/10 | Strong constraints, idempotency and optimistic locking. Content tables appear unused. |
| Security | 8/10 | Spring-owned OIDC, deny-all default, CSRF, session limits. Weaknesses: a narrow CORS method list, and the public dictionary lookup is not rate-limited. |
| Performance & SEO | 5/10 | Hard-coded `lang="vi"`, root-only metadata, no sitemap/robots, large static Japanese data. |
| Testing & operations | 6/10 | Full CI on PostgreSQL. Almost no logging, no monitoring, no deployment path. |

## Verified findings behind the roadmap

- `FE/src/app/learn/page.tsx`: renders the legacy IPA dashboard without a guard → NAV-002.
- `FE/src/features/home/navigation.ts` and `FE/src/app/home/[section]/page.tsx`: hard-coded Vietnamese copy and "coming soon" sections → LOCALE-001.
- `FE/src/app/layout.tsx`: metadata advertises writing that does not exist, and `lang` is fixed to `vi` → LOCALE-001, LOCALE-002, WRITING-001.
- `FE/src/lib/api-client.ts`: `apiGet` targets an absolute origin while every other caller uses same-origin rewrites → API-001.
- `BE/src/main/java/com/tenglish/config/WebConfig.java`: CORS allows GET/PUT/POST/OPTIONS only. Harmless today because writes are same-origin → SEC-001.
- `BE/src/main/java/com/tenglish/vocabulary/notes/WordRequestLimitFilter.java`: limits only POST word notes, so the public dictionary GET is unlimited → SEC-001.
- `FE/src/features/reading/catalog.ts`: local lessons deliberately give no progress or streak credit → PROGRESS-005, which needs the user to approve reversing that rule.
- `BE/src/main/java/com/tenglish/account/service/AccountDeletionService.java` holds the only logger in main code → OPS-001.

Correction: an earlier draft said the session handoff omitted UI-008. That was wrong — UI-008 is completed and recorded in the handoff.

## Roadmap

Implement one feature at a time with `node harness/feature-context.mjs <ID>` and the `implement-feature` skill. The mode is stated in each feature's description.

### Phase A — quick wins

| ID | Feature | Mode |
|---|---|---|
| NAV-002 | Retire legacy `/learn` route | FAST |
| LOCALE-001 | Localized navigation, hide unavailable sections | STANDARD |
| API-001 | Shared same-origin API client | STANDARD |
| SEC-001 | Harden public API surface (CORS, dictionary rate limit) | STRICT |
| OPS-001 | Structured backend logging and request correlation | STANDARD |
| SEO-001 | Public guest metadata, sitemap, robots | FAST |

### Phase B — this month (largest learning impact, no paid services)

| ID | Feature | Mode |
|---|---|---|
| PROGRESS-005 | Activity credit for local lessons (streak reflects real study) | STRICT |
| ONBOARD-001 | Level check and suggested starting path | STANDARD |
| WRITING-001 | Local writing practice with rule-based checking | STANDARD |
| VOCAB-008 | Spaced repetition review for saved words | STRICT |
| LISTENING-008 | Shadowing with local recording and self-assessment | STANDARD |

### Phase C — long term

| ID | Feature | Mode |
|---|---|---|
| LOCALE-002 | Server-rendered interface locale | STANDARD |
| PERF-001 | Measure and split heavy static course data | STANDARD |
| PROGRESS-006 | Daily goal | STRICT |
| CONTENT-002 | Canonical lesson content source decision | STRICT |
| COURSE-001 | Four-skill learning path | STANDARD |

### Deferred — requires payment (`blocked`)

| ID | Feature | Why deferred |
|---|---|---|
| IPA-003 | Pronunciation feedback (existing) | Paid speech assessment; already deferred by the user |
| SPEAKING-002 | Automated sentence speaking feedback | Paid AI speech assessment |
| WRITING-002 | AI writing feedback | Paid AI model |
| OPS-002 | Production hosting and delivery pipeline | Paid hosting |
| OPS-003 | Error monitoring service | External service |

## Open decisions for the user

1. PROGRESS-005: may finishing static lessons earn streak credit, which reverses the rule in `FE/src/features/reading/catalog.ts`?
2. CONTENT-002: keep static FE content, or move lessons to the database?
3. NAV-002: redirect `/learn` or remove it?
4. Is Japanese inside the four-skill goal or a side course? This affects PERF-001 and COURSE-001 priority.
