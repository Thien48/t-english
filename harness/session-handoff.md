# Session handoff

- 2026-11-15; main; HEAD c05135c; working tree dirty with uncommitted ARCH-006 and ARCH-007 (safe slice) work. No commit/push/deployment. Existing local/development DB untouched; all owned test containers removed.
- ARCH-001..006 completed; ARCH-007 in_progress (safe slice only). Spring stays the default backend; `APP_BACKEND=spring|next` is dispatched at request time by `FE/src/proxy.ts`. Next mode serves every inventoried API, auth, deletion, admin, health and request ids; unported `/api/**` answers 503, never Spring.
- Evidence this session: PostgreSQL runner 155 tests x2 databases + 5 Next-mode logged-in browser tests + Spring 9/9 (exit 0); lint; typecheck; 247/248 units (known ipa-quiz-engine timeout under load, passes alone).
- ARCH-007 still needs the user: real-Google cutover/rollback rehearsal (V2), `node harness/verify.mjs --frontend` on the final tree (V1), final security review and approval (V3), seven stable days then separately approved retirement (removal of BACKEND_URL paths, `BE/`, `--backend` mode, doc rewrites, CI). See docs/migrations/0014-arch-007-cutover-readiness.md. Record V1-V3 evidence only when actually performed.
- Windows notes: run Vitest/harness from an upper-case `D:\` path (PowerShell). Bash heredocs with apostrophes can fail; prefer Write/Edit. The runner now needs Chromium and builds the app once more (a few minutes).
- AUTH-005 manual gate and IPA-003 deferral persist.
