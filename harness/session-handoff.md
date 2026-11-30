# Session handoff

## 2026-11-30 — VOCAB-009 completed

- Branch `main`. Pushed today: c76579d (N5 all-words tab), e525a16 (CONTENT-007, JPN-004). The next commit contains UI-010 (closed, V3 waived), GRAMMAR-001 and VOCAB-009 (both completed after user approval); see `git log`.
- To change unit words: edit `FE/scripts/word-lists/unit-sets-*.txt`, run `node scripts/build-unit-word-sets.mjs` from `FE`, then the unit tests. New or edited grammar drills go back to `{ status: "draft" }` (`FE/src/features/grammar/model.ts`).
- **Deployment note (CONTENT-007):** V23 has not been applied to any shared or production database. Follow `docs/migrations/0021-content-007-progress-paths.md`. The local dev database also needs `docker compose --profile migrate run --rm flyway migrate`.
- No feature is `in_progress`. Dependency-ready P1 features: LISTENING-009, READING-004, SPEAKING-003.
- Next action: start the next P1 feature with `node harness/feature-context.mjs <ID>`.
