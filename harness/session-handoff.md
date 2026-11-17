# Session handoff

## 2026-11-17 — JPN-004 Japanese Minna lessons (awaiting user review)
- Uncommitted FE work: 104-kanji catalog (group 21), Vocabulary/Grammar/Practice routes, KanjiVG stroke order. Checks passed (see PROGRESS). Next: user reviews screens/content, then record JPN-004 evidence; Next.js printed a security-upgrade advisory during build (not acted on).

## 2026-11-17 — eStudyMe research package (finished)

- User approved the research-only checklist for both IELTS and TOEIC, Vietnamese Markdown plus JSON. Added [research README](../estudyme-research/README.md): 32 sources (30 readable descriptions, two shell-only pages), eight skill profiles, three foundations, six roadmaps / 19 stages, 23 resource links. No app integration or downloaded question/audio bank.
- Branch main; HEAD e12c480beeadb1d7eab7bd17bb80a9b857eb168a; dirty tree contains concurrent Japanese/course work. Preserved those changes. No commit, push, deployment, dependency or database work.
- PASS: dataset assertions documented in [verification](../estudyme-research/verification.md), existing harness validator. Final local checks are recorded there. FE/BE checks are not applicable to this documentation/data change.
- Gaps: personalized pages unreadable beyond shell; IELTS 7–8 and TOEIC S/W progression are explicitly editorial synthesis; fees, login and interactive scoring untested. See [caveats](../estudyme-research/gaps-and-caveats.vi.md).
- Product statuses unchanged by this task. ARCH-007 remains in_progress; use feature-context for latest evidence (V1/V2 pass records exist). The older product snapshot below is preserved for continuity, not current verification. Next action: user reviews the research package; product integration needs its own authorized scope.

## Prior product handoff — historical snapshot

- 2026-11-15; main; HEAD c05135c; working tree dirty with uncommitted ARCH-006 and ARCH-007 (safe slice) work. No commit/push/deployment. Existing local/development DB untouched; all owned test containers removed.
- ARCH-001..006 completed; ARCH-007 in_progress (safe slice only). Spring stays the default backend; `APP_BACKEND=spring|next` is dispatched at request time by `FE/src/proxy.ts`. Next mode serves every inventoried API, auth, deletion, admin, health and request ids; unported `/api/**` answers 503, never Spring.
- Evidence this session: PostgreSQL runner 155 tests x2 databases + 5 Next-mode logged-in browser tests + Spring 9/9 (exit 0); lint; typecheck; 247/248 units (known ipa-quiz-engine timeout under load, passes alone).
- ARCH-007 still needs the user: real-Google cutover/rollback rehearsal (V2), `node harness/verify.mjs --frontend` on the final tree (V1), final security review and approval (V3), seven stable days then separately approved retirement (removal of BACKEND_URL paths, `BE/`, `--backend` mode, doc rewrites, CI). See docs/migrations/0014-arch-007-cutover-readiness.md. Record V1-V3 evidence only when actually performed.
- Windows notes: run Vitest/harness from an upper-case `D:\` path (PowerShell). Bash heredocs with apostrophes can fail; prefer Write/Edit. The runner now needs Chromium and builds the app once more (a few minutes).
- AUTH-005 manual gate and IPA-003 deferral persist.
