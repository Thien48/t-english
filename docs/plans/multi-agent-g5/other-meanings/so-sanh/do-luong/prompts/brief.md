Feature: "Other meanings" in T-English (repository root is the current directory). A signed-in learner opens a saved word in the vocabulary notebook, then opens "Other meanings" to see the additional dictionary senses of that word.

Main files: FE/src/features/vocabulary/components/dictionary-senses.tsx, word-details.tsx and word-notebook.module.css (same folder), FE/src/server/dictionary/service.ts, handlers.ts, provider.ts. Tests: FE/tests/unit/dictionary-*.test.ts*, FE/tests/server/dictionary.test.ts, FE/tests/e2e/vocabulary-v2.spec.ts. Contract: docs/api-contracts.md, "Additional dictionary senses". Read anything else you need inside this directory.

Goal: make the feature correct, fast, economical with the free providers, and clear to learners in every state, language, theme and screen size.

Fixed constraints: documented contract behaviour is intentional (Vietnamese translation for every interface language, response shape, sense ids, auth, limits). No new dependency, no database migration, no change to login or sessions. Do not delegate to other agents.
