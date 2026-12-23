# Session handoff

- 2026-12-23, AI-003 in_progress: adapter written and smoke-tested (ADR 0009), AI tests 222/222, uncommitted. Next: AI-003 V1 and V2, then a manual eval entry point and the v1/v2 holdout run (closes AI-005 V3).
- 2026-12-23, AI-005 blocked on V3 (needs AI-003); V1 and V2 evidence recorded at e5badf8, committed on wip/ai-001, not pushed. Next candidates: AI-003 (local `claude -p` adapter, STRICT) to compare prompt v1 and v2 on the holdout; VOCAB-023 evidence (audit script committed with AI-005). v1 stays the default prompt until that comparison.
- 2026-12-23, AI-001 completed (V1 and V2 evidence; V2 follow-ups 4-10 in ADR 0008), committed on wip/ai-001. Next: set AI-005 in_progress and continue D1 at step 4 (corrector.ts joining input-validator, renderer, callModel and output-validator; pass the escaped learner text to the validator and unescape accepted feedback), then the eval files and injection matrix; AI-003 (live adapter) is needed to compare prompt v1 and v2 on a real model. Uncommitted and belonging to AI-005: schemas/writing-feedback.ts, guardrails/output-validator.ts, prompts/ (renderer, registry, corrector.v1.xml) and their 3 test files; VOCAB-023: FE/scripts/audit-vocabulary.mjs.
- 2026-12-22, VOCAB-020 (IELTS track 39 sets / 975 words, 125 AI-written topic words; Spanish restored for units 1-38, none yet for IELTS 39-67) VOCAB-021 (IELTS word set beside the general set in path units 29-67) and VOCAB-022 (IELTS words menu entry) implemented, committed on wip/vocab-020, all blocked on V2 user review. Open: Spanish for the 600+ new IELTS words (optional), look at the IELTS path in a browser (two vocabulary lessons per unit), review the AI IPA/definitions in `source/ielts-topic.tsv`, ask for a checkpoint commit on a wip branch. Keep IPA-003 files out of any commit.

- 2026-12-19, tooling only: optional graphify code graph (AGENTS.md "Code graph") and the research-before-building rule. On a new machine install uv (Windows winget, macOS brew), then `uv tool install --python 3.12 graphifyy==0.9.131`, then `graphify update .`; re-audit before raising the pin. No graphify hooks, skills or MCP config are installed by design.

- 2026-12-18, REVIEW-001 (missed-question spaced review) implemented, uncommitted, blocked on V4 user review. Open: rerun `node harness/server-tests.mjs --allow-test-migrations` once the IPA-003 `owner-pronunciation` test is fixed (fresh-database stage unrun); two low UI items; apply V25 (`flyway migrate`) before using it in a real database. Checkpoint per AGENTS.md: ask to commit on `wip/review-001` before another feature.
- 2026-12-17, CONTENT-018 committed and pushed to main (6a54b77), implemented (Japanese, and English with Vietnamese notes), blocked on V2 user review. The tree stays dirty with IPA-003 and workflow-doc edits. Open: `en`/`es` notes for English banks; the authorized content import (`import-lessons --apply`) before reading/listening screens show the notes. Keep IPA-003 files out of any commit.
- japanese.spec.ts:91 (speak exact kana) fails on clean HEAD too.

- 2026-12-17, main at 882f8e2, dirty working tree. Latest authorized task is JPN-019 sentence translations for Minna N5/N4 and Riki N5.
- Implemented shared reader, explicit aligned data for 73 passages, VI/EN/ES/JA controls, independent reveals and lesson reset. Source and tests are uncommitted. Scope and evidence are in [JPN-019 review](../docs/reviews/jpn-019-sentence-translation.md).
- Verification passed with 20 focused unit/component tests, scoped lint, typecheck, 36 browser checks and six inspected screenshots. Full unit/full frontend not run. Historical evidence files missing or changed still fail global harness verification.
- CONTENT-018 edits remain uncommitted. IPA-003 changes, previous workflow documentation edits and other pre-existing work are preserved. Use git status before staging; Japanese Riki and Minna model files also contain earlier changes.

## Review queue

- JPN-019 is blocked only on V2 user review of the mode and adapted Riki translations in lessons 2, 11 and 19. Review artifact is linked above. No commit/push authorization was requested or exercised for this feature. Before starting another feature, obtain the user's choice about a scoped checkpoint on wip/JPN-019 under AGENTS.md.
- JPN-018 (2026-12-17): lesson 10-21 exercises, Kanji part and 14 missing kanji added and pushed to main; lessons 22-25 pending (see PROGRESS.md).
- JPN-018 content review and other parked feature decisions remain recorded in harness/feature_list.json. Do not mark them completed based on JPN-019 checks.
- JPN-018 (2026-12-18): 14 missing Riki kanji added to the catalog/sheets/strokes (pushed with the exercises); `japanese.spec.ts` speech test fails independently of it.
