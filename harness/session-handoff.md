# Session handoff

## 2026-11-26 — PERF-001 completed, VOCAB-012 awaiting V2

- VOCAB-012 committed (67e4fbc); V2 (user screen review + security note) still pending. PERF-001 completed: sections are code-split per route.
- Next candidates need user approval first: VOCAB-008/ARCH-008 (STRICT migrations) or JPN-004 (large).

## 2026-11-26 — VOCAB-012 in progress

- HEAD `07a2304`, dirty tree: JPN-003 completion records, Kanji catalog "Clear selection" button, and the VOCAB-012 migration/API/UI/tests/docs (see harness/PROGRESS.md).
- PROGRESS-005 lesson-key allowlist regenerated (+reading:lost-art-of-doing-nothing); server integration passes end to end (190/190 twice, 5 Next-mode flows).
- Remaining for VOCAB-012: `node harness/verify.mjs --frontend` at commit level; user review of word-set screenshots (V2) and a focused security review note for the owner API.
- Nothing committed, pushed or migrated outside disposable test containers.

## 2026-11-26 — UI-015 completed

- Branch `main`, HEAD `52b44b7`. The worktree contains UI-015 source, tests, UI guidance, harness records, and the restored Impeccable launcher execute bit. UI-015 is completed with V1 and V2 passing.
- Current UI: Japanese pages fill the content column, the Kanji card toggles selection by color, desktop tiles have a 112px minimum, and the expand icon sits above the character. Gallery: `docs/reviews/evidence/UI-015/` (local, git-ignored) (before 66, after 132 images).
- PASS: 99 Japanese/translate units; 56 E2E passed / 40 project skips across desktop/tablet/mobile; 7 Kanji interaction E2E; 2 responsive capture E2E at 320/375/768/1024/1440/1920; focused ESLint, TypeScript and `git diff --check`.
- Impeccable returned zero findings on the five changed Japanese UI files. The product and test diff fingerprint matches the preceding verification. `node harness/verify.mjs` still reports existing missing review/research links and observation sources.
- Next backlog candidate: JPN-003 (Japanese Kanji typing shooter review).
