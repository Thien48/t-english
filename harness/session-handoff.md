# Session handoff

## 2026-11-25 — UI-015 all five Japanese screens reworked (V1 passed, waiting for the user's V2)

- Grammar: compact search toolbar (level segment, hint + JLPT note), contents as a sticky sideways strip on phones / uniform left list on wide panels, patterns paged 5 at a time with the shared Pager, conjugator after the section.
- Kanji: sticky horizontal group tabs above the tiles (dock pager kept); game button + selected count in the band.
- Translator: one work panel (direction bar, panes without nested cards, privacy line), sample sentences in the empty result (fill only, no request), sticky Translate bar on phones.
- Vocabulary: category switch sticky under the header; phone rows fixed (forms button no longer squeezed into the 44px speaker column).
- Captures: docs/reviews/evidence/UI-015/after-6. Kanji select circle now has a visible label; the noun draft note was removed at the user's request (minna-supplement.json still says review_status draft until JPN-008-V2). Nothing committed; full --frontend not run.

## 2026-11-25 — UI-015 Japanese screens redesign in progress (first pass); JPN-008 blocked on its V2

- Live romaji while typing: POST /api/v1/translate/reading (local kuromoji, CSRF, zod, own 120/min bucket, no provider call); translator fetches it 300 ms after typing stops (not during IME composition).
- impeccable critique ran as two isolated sub-agents (design review 25/40; detector: 0 findings in FE/src/features/japanese, text scan only). Before images: docs/reviews/evidence/UI-015/before; after: after-2.
- Done: shared PageHead band (N5 badge, title, meta, intro, status card) on all 5 screens, 1040px cap (practice 880px); vocabulary as paged table-like rows (10/page, window pager, View all) with segmented categories and a one-row toolbar; practice setup as one panel of steps with tinted lesson chips, two-column question types, count segment and a summary + Start bar that is sticky on phones; guest banner side bar removed.
- Still to do (critique P2/P3): grammar body (search card ahead of content, ragged section list), kanji (group tabs instead of the 1/8 dock, labelled selection), translator (direction segmented control inside the panel, examples in the empty result).
- Checks: 80 Japanese unit tests, Japanese e2e desktop 31 / tablet+mobile 25 passed; lint, typecheck; detector clean. No V1 evidence recorded yet (feature incomplete). Nothing committed.

## 2026-11-25 — JPN-008 Minna N5 supplement in progress (V1 passed, waiting for the user's V2); VOCAB-013 paused

- FE/src/features/japanese/data/minna-supplement.json (draft): 571 nouns and 58 extra grammar patterns (new section `bo-sung`), every lesson 1-25 covered. Meanings, explanations and examples are original T-English text in Minna lesson order; vnjpclub text was not copied (site is (c) and renders by script).
- The vocabulary page opens on the new Nouns category with a "draft" note; practice questions include nouns.
- JPN-007 follow-ups made the same day: romaji under vi->ja results (kuromoji@0.1.2 server-side, serverExternalPackages + dict tracing in next.config.ts), auto-translate after 0.5 s with a per-visit cache, machine-translation notes removed from the translator and the Reading example bubble.
- Risk: auto-translate spends the translator rate limit (10/min per client) faster; watch for 429s.
- Next: the user samples lessons (JPN-008-V2) and corrections go into minna-supplement.json; then set review_status to reviewed. VOCAB-013/UI-013/UI-014 still wait for their V2. Nothing committed; full --frontend not run.

## 2026-11-25 — VOCAB-013 Tatoeba example sentences (V1 passed, waiting for V2); UI-013/UI-014 blocked on V2

- Every word-set word except 16 has one Tatoeba example; 3,090 have a linked Vietnamese translation. The expanded row shows the example with the word emphasised, the VI translation (vi locale) and a "Tatoeba #id" source link. Credits are in the footer, the data LICENSE.md and scripts/word-lists/README.md.
- To regenerate: download the 3 per-language exports, then run `node scripts/add-word-examples.mjs --source <dir>`. Always run it after build-word-sets.mjs, which drops examples.
- Next: the user samples examples per level (VOCAB-013-V2) and reviews UI-013/UI-014 captures. Nothing committed; full --frontend not run.

## 2026-11-25 — UI-014 rebuilt after the user's mockup (V1 passed, waiting for V2); UI-013 blocked on V2

- UI-014 now follows the user's mockup:
  - a header band with a progress card;
  - Study list / Statistics tabs;
  - a start card;
  - learned checkbox rows with a status chip and an expandable definition;
  - 5 per page with View all.
- Learned words live in the browser store (tenglish.wordSets, `learned`). VOCAB-012 keeps its V21 plan and swaps the storage later.
- New files: FE/src/features/word-sets/word-set-detail.tsx, word-set-detail.module.css and speak.ts. Copy is in src/i18n/word-sets.ts (`detail`, VI/EN/ES/JA).
- Skill retrospective: tenglish-ui-rules now carries the skill orchestration order, mockup intake, the desktop composition rules and capture technique.
- Review: docs/reviews/evidence/UI-014/mockup-3 and UI-013/after-3. Nothing committed; full --frontend not run.

## 2026-11-25 — UI-013 shell + tokens in progress (V1 passed, waiting for the user's V2)

- UI-013 (STANDARD): shadcn/ui foundation (components.json with Radix base; Button and Skeleton in FE/src/components/ui; deps cn, radix-ui, class-variance-authority). Tailwind semantic colors alias design-tokens.css. The shell header, sidebar and menus are polished. The UI-013 block lives at the end of globals.css.
- Next: the user reviews docs/reviews/evidence/UI-013/after-3 against baseline/ (V2). Then the next screen goes through its own feature. Candidates: the English home card at 768px, and the history page (raw content-key eyebrows).
- New vendor skills (ui-ux-pro-max, impeccable, shadcn, playwright-cli) are registered in harness/verify.mjs. The link check now ignores inline code.
- Nothing is committed. Full --frontend was not run; run it at commit time. The .gitignore change is still unrelated.

## 2026-11-24 — JPN-007 completed; nothing in progress

- Next candidates need the user first: VOCAB-012 (plan 0019 still mentions the Spring fallback/H2 and must be updated) and ARCH-008 (STRICT migration plan).
- The .gitignore change (/estudyme-research) is still uncommitted.

## 2026-11-24 — UI-012 completed; next: JPN-007 Japanese translator

- Next: JPN-007 (pending, plan in feature_list). Reuse the provider rules in FE/src/server/dictionary (fixed MyMemory host, limiter, anonymous client id) with a new langpair ja|vi / vi|ja endpoint; forms from FE/src/features/japanese/data/minna-vocabulary.json (verbs group 1/2/3, adjectives i/na). Add the section in navigation.ts and both [section] pages.
- Run focused checks per feature; the user triggers the full --frontend at commit time.
- Local DB is at V20. Remember to run the Flyway migrate profile after new V* files.
- The .gitignore change (/estudyme-research) is still uncommitted and not part of any feature.

## 2026-11-23 — ARCH-007 completed; next: UI-012 TOEIC path redesign pilot

- Spring is gone. Next.js is the only backend. Migrate with `docker compose --profile migrate run --rm flyway migrate` (FE/db/migration). Server tests: `node harness/verify.mjs --server-integration --allow-test-migrations` (Docker, from PowerShell at D:\).
- The GitHub CI server-integration job has not run yet; check it after the push.
- The user asked for a UI/UX redesign pilot on the TOEIC 650 Path (UI-012, STANDARD, presentation only). VOCAB-012 (learned words + word-sets redesign, plan 0019 approved) is still pending; the plan still mentions the Spring fallback and the H2 suite and must be updated before it starts.
- ARCH-008 (drop spring_session tables, STRICT) needs its own migration plan.

## 2026-11-23 — JPN-006 grammar search waiting for the user's V2; next: word-sets redesign

- JPN-006 is blocked only on the user's screenshot review (docs/reviews/evidence/jpn-006/2026-11-23). JPN-004 V1 is recorded; JPN-004 V2 is still open.
- The user asked next to restyle the word-sets screen after a supplied mockup. Scope it as a new tracked feature (the mockup's sidebar items such as "Upgrade to Pro" and "Teleprompter" do not exist in the app).

## 2026-11-23 — CONTENT-004 completed

- The import command is FE/scripts/import-lessons.mjs (see harness/course-authoring.md). No real database has been imported yet. Running it with --apply against a real database is a deployment step for the user.
- Next content step: CONTENT-005 (public read API, STRICT). It is blocked on ARCH-007 retirement (earliest 2026-11-30).
- The user asked next for a grammar search on the site. Scope it as a new tracked feature first.

## 2026-11-23 — ARCH-007: Next is now the default backend (observation window running)

- Default cutover is done and V1 passed on this tree (evidence in feature_list; plan "Default cutover to Next" in docs/migrations/0014). Rollback is `APP_BACKEND=spring` plus a fresh login.
- Local use:
  - Migrate a fresh database with `docker compose --profile migrate run --rm flyway migrate`. Next does not migrate at startup.
  - Start Spring only with `docker compose --profile spring up` and `APP_BACKEND=spring`.
- ARCH-007 is blocked until the window ends. Retirement is no earlier than 2026-11-30 and needs all of:
  - no rollback was needed;
  - the security review (docs/reviews/arch-007-security.md) is refreshed for V17–V20 (V3);
  - the user approves BE/ removal in that session.

  Retirement then: move migrations to FE/db/migration, keep BE/.env.local, remove BACKEND_URL paths and the --backend mode, update docs and CI, re-run V1, and record the last commit that contains BE/.
- Also uncommitted in this tree: CONTENT-002 and CONTENT-003 (both completed). Next content work: CONTENT-004 (import command, STANDARD; depends on CONTENT-003).
- Run Vitest and the harness runners from PowerShell at D:\. Back up docs/reviews/evidence before full e2e runs (restored this session).
- A stale container from 2026-11-15 (tenglish-arch002-ed97b7d3d6dd6a86) is still there.
- Still waiting for the user: JPN-003/JPN-004 reviews, IPA-009 V2/V3, LISTENING-008 V2, UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2. The pre-existing .gitignore change is uncommitted.

## 2026-11-23 — CONTENT-003 completed; ARCH-007 cutover requested

- V20 (lesson document columns) is done and verified. Evidence is in feature_list; plan docs/migrations/0018. Not committed.
- User decisions for ARCH-007 (2026-11-23):
  - Make Next the default backend now, but keep the rule of 7 stable days before deleting BE/.
  - At retirement, move Flyway migrations to FE/db/migration and keep BE/.env.local (a local secret file; do not read or delete it).
  - Next step: resume ARCH-007 (set in_progress), plan the default switch (FE/src/proxy.ts default, .env.example, e2e fixtures that rely on BACKEND_URL, docs), record the cutover start date, then do the separately listed retirement after 7 days with an updated security review (V3).
- Run FE Vitest and the --server-integration runner from PowerShell at D:\ (a lower-case d: path makes Vitest fail with "failed to find the current suite").
- A stale container from 2026-11-15 (tenglish-arch002-ed97b7d3d6dd6a86, exited) is still there; it was left as is.
- Still waiting for the user: JPN-003/JPN-004 reviews, IPA-009 V2/V3, LISTENING-008 V2, UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2. The pre-existing .gitignore change is left uncommitted.

## 2026-11-23 — CONTENT-002 completed (decision only)

- ADR 0006 (docs/decisions/0006-content-002-lesson-content-source.md): lesson content goes into the DB. Authoring stays in files and an import command publishes them. Guests use a public read API. Four-skill lessons move first. The API goes on Next only, after ARCH-007.
- Next ready work: CONTENT-003 (STRICT, write the migration plan first and get user approval before any migration file). CONTENT-005 waits on ARCH-007 (user V3).
- Still waiting for the user: JPN-003/JPN-004 reviews, IPA-009 V2/V3, LISTENING-008 V2, UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2, ARCH-007 V3. Pre-existing .gitignore change left uncommitted. Nothing committed.

## 2026-11-22 — LOCALE-002 completed and committed

- Locale cookie read on the server; html lang and first paint match. Evidence in feature_list. SEO-001 also committed (fbc2f96).
- Next ready work: CONTENT-002 (needs a user decision). Still waiting for the user: JPN-003/JPN-004 reviews, IPA-009 V2/V3, LISTENING-008 V2, UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2, ARCH-007 V3. Pre-existing .gitignore change left uncommitted. Not pushed.

## 2026-11-22 — SEO-001 completed

- Guest pages now have localized title/description/canonical; /robots.txt and /sitemap.xml exist. Evidence in feature_list. Committed after verify.mjs --frontend passed.
- Note for OPS-002: sitemap, robots and canonical URLs are built at build time from APP_PUBLIC_ORIGIN, so set it before next build in production.
- Note for LOCALE-002: pass the server locale to guestSectionMetadata/guestHomeMetadata (they take a locale argument) and drop defaultMetadataLocale.
- Next ready work: LOCALE-002 (STANDARD), CONTENT-002 (needs a user decision). Still waiting for the user: JPN-003/JPN-004 reviews, IPA-009 V2/V3, LISTENING-008 V2, UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2, ARCH-007 V3. Pre-existing .gitignore change left uncommitted.

## 2026-11-22 — OPS-001 completed

- OPS-001 verified (backend 166/0, RequestLoggingTests 8/8, log-field review) and marked completed. Only harness files changed; nothing committed.
- OPS-002 (production hosting) is now unblocked by dependencies but is still marked blocked; it needs the user to choose hosting before work starts. Note ARCH-007 plans to retire Spring, which affects OPS-002 scope.
- Still waiting for the user: IPA-009 V2/V3, LISTENING-008 V2, UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2, ARCH-007 V3. Pre-existing .gitignore change left uncommitted.

## 2026-11-22 — SEC-001 completed

- SEC-001 verified (backend 166/0, security review) and marked completed; evidence in feature_list. Only harness files changed; nothing committed.
- OPS-002 now waits only on OPS-001. OPS-001 code is also at HEAD and failed earlier only on the same fixed test, so it can likely be verified the same way (needs the user to approve the test DB again).
- Still waiting for the user: IPA-009 V2/V3, LISTENING-008 V2, UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2, ARCH-007 V3. Pre-existing .gitignore change left uncommitted.

## 2026-11-21 — PROGRESS-006 completed

- Daily goal done (plan docs/migrations/0017). Waiting for the user: IPA-009 V2/V3, LISTENING-008 V2, UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2, ARCH-007 V3. Next ready work: CONTENT-002, SEC-001, OPS-001, SEO-001, LOCALE-002, JPN-003/004.

## 2026-11-21 — IPA-009 awaiting user review

- IPA-009 V1 passed and committed. User to do V2 (docs/reviews/evidence/ipa-009/2026-11-21) and V3 (check FE/src/features/ipa/prosody.ts against Cambridge/Oxford UK).
- Remaining M1 items GRAMMAR-001, VOCAB-009, LISTENING-009, READING-004 depend on UI-010 (user V2/V3). WRITING-001 waits for user V2. Other ready work: PROGRESS-006 (STRICT, migration), SEC-001, OPS-001, SEO-001, LOCALE-002, JPN-003/004.

## 2026-11-21 — PROGRESS-005 completed and pushed

- Static Reading/Listening/Speaking/Writing lessons now earn a completion-only streak credit (V18, plan docs/migrations/0016). Allowlist: regenerate with UPDATE_LESSON_KEYS=1 npm test -- lesson-activity-keys when catalogs change.
- Unblocked by this: PROGRESS-006 (daily goal) and CONTENT-002. Still waiting for the user: UI-010 V2/V3, ONBOARD-001 V2, WRITING-001 V2, COURSE-006 V2, VOCAB-011 V2, ARCH-007 V3.
- Pre-existing .gitignore change left uncommitted.

## 2026-11-21 — UI-011 completed and committed

- UI-011 (UX review follow-ups) is completed: user approved V2; full verify.mjs --frontend passed (e2e 877/0).
- Also fixed: VOCAB-008 phone rating buttons back to 56px (the known red test is now green).
- Captures (local only, docs/reviews is gitignored): docs/reviews/evidence/ui-011/2026-11-21.
- Still open: COURSE-006 and VOCAB-011 waiting for user V2; proposals 8 (COURSE-004) and 9 (PROGRESS-006) stay separate features.
- Pre-existing .gitignore change left uncommitted. Not pushed.

## 2026-11-21 — UI-011 V1 passed; waiting for the user's V2

- UI-011 (UX review follow-ups) is blocked waiting for the user's visual review of docs/reviews/evidence/ui-011/2026-11-21 (64 captures).
- The quick dictionary opens from a header button now (user's choice for AC5); the floating launcher and phone edge tab are gone.
- Still open from the UX review: the IPA page title and sound-group names stay English in VI ("IPA Pronunciation Lab", "Monophthongs"); proposals 8 (COURSE-004) and 9 (PROGRESS-006) remain separate features.
- Before commit: node harness/verify.mjs --frontend and the full e2e suite (back up docs/reviews/evidence first). The rename dictionary-edge-tab → dictionary-header-button is staged in the git index.
- No commit.

## 2026-11-20 — COURSE-006 TOEIC path in progress; VOCAB-011 blocked on user V2; new responsive-ui-ux skill

- COURSE-006 (TOEIC 650 path) is in_progress with V1 passing; user V2 (plan, guidance, part strategies) pending.
- VOCAB-011 is blocked, waiting for the user's V2.
  - Review: glosses/topics in FE/scripts/word-lists/topics, AI-authored IPA in source/ipa-extra.tsv, attribution (NGSL/NAWL/TSL CC BY-SA, Britfone MIT).
- UX review and proposals: docs/reviews/ux-review-2026-11-20.md. Proposals 1 and 3–9 need the user's go-ahead as separate features; 2 (guest banner) is done.
- New skill: .agents/skills/responsive-ui-ux (registered in harness/verify.mjs).
- Known red test outside scope: vocabulary-due-review phone rating buttons (VOCAB-008, paused).
- Before commit: npm run build and node harness/verify.mjs --frontend. Do not edit UTF-8 files with Windows PowerShell 5.1 Get-Content/Set-Content (it corrupted a spec once; restored from git).
- No commit.

## 2026-11-20 — VOCAB-011 (word sets A1–C2 and TOEIC) awaiting user V2

- VOCAB-011 is in_progress; V1 passed (see feature_list evidence).
- User review needed (V2):
  - Vietnamese glosses and topic grouping in FE/scripts/word-lists/topics/*.txt;
  - attribution in FE/scripts/word-lists/README.md and FE/src/features/word-sets/data/LICENSE.md.
- To change content: edit the topic files, then run node scripts/build-word-sets.mjs from FE.
- Before commit: npm run build and node harness/verify.mjs --frontend.
- VOCAB-008 was moved back to pending at the user's request; its code and the V17 migration are unchanged.
- Still open from the same user request: the TOEIC 650 guided path inside the app, and new lessons for the four skills. Each needs its own scoped feature (see english-path-plan.md; COURSE-001/003/004 depend on UI-010 and other pending items).
- No commit.

## 2026-11-18 — ONBOARD-001 and WRITING-001 awaiting user V2; COURSE-002 completed

- COURSE-002: completed after the user approved the catalog and authoring guide.
- ONBOARD-001 (level check): blocked after V1 passed.
  - User review needed: [onboard-001-level-check.md](../docs/reviews/onboard-001-level-check.md), the captures in docs/reviews/evidence/onboard-001/2026-11-18, and the item English and translations.
- WRITING-001 (writing practice): blocked after V1 passed.
  - User review needed: [writing-001-local-writing.md](../docs/reviews/writing-001-local-writing.md), the captures in docs/reviews/evidence/writing-001/2026-11-18, and the lesson English and VI/ES translations.
- Still waiting for the user: UI-010 V2/V3 and ARCH-007 V3.
- Content features (GRAMMAR-001, VOCAB-009, LISTENING-009, READING-004, SPEAKING-003, WRITING-003) depend on UI-010 being completed.
- Next options:
  - when the user approves a V2, record it and complete that feature;
  - otherwise choose a pending feature whose dependencies are complete, for example VOCAB-008, LISTENING-008 or PROGRESS-005 (check with feature-context).
- Before each full e2e run, back up docs/reviews/evidence and restore it afterwards.
- docs/reviews is ignored by the user's pending .gitignore change, so the review docs and captures exist only locally.
- No commit.

## 2026-11-18 — COURSE-002 awaiting user approval (V2)

- COURSE-002 V1 passed (validator 39/39, units 325/325, lint, typecheck). Next: the user reviews the item-type catalog in FE/src/features/course/item-types.ts and [course-authoring.md](course-authoring.md) (COURSE-002-V2). After approval, record V2 and complete COURSE-002. The next feature in plan order is ONBOARD-001 (M0), then the Phase 1 content features.
- Still waiting for the user: UI-010 V2/V3 (visual matrix and real phone) and ARCH-007 V3.

## 2026-11-18 — UI-010 paused for review; COURSE-002 in progress

- UI-010 V1 passed on the final tree (units 286/286, full e2e 814/0, lint, typecheck, build). It is now blocked until the user does the V2 visual review (captures in docs/reviews/evidence/ui-010/2026-11-18-final; the 768px/S/EN-ES-JA/reduced-motion matrix is still missing) and the V3 real-phone check. ARCH-007 is also blocked, waiting for the user's V3. See [UI-010 review](../docs/reviews/ui-010-scroll-economy.md).
- COURSE-002 (English path content model and validator) is in_progress. Before each full e2e run, back up docs/reviews/evidence and restore it afterwards, because older specs overwrite historical captures.

## 2026-11-18 — English learning path plan (finished; planning only)

- Plan: [english-path-plan.md](english-path-plan.md). Backlog gained 17 pending features and a refined COURSE-001; UI scroll-economy/sticky/mobile-action rules added to tenglish-ui-rules. Harness validation passed; no product code changed. HEAD d75560f, dirty tree (pre-existing .gitignore change preserved).
- Next: the user reviews the plan and answers decisions D1–D6 (streak rule, CC BY-SA word lists, exam audio, IELTS default variant, AI feedback, content storage). Suggested first implementation: UI-010, then COURSE-002. ARCH-007 is still in_progress, so only one feature may become in_progress after it is resolved or paused.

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
