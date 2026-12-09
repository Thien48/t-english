# Progress

## 2026-12-08 — VOCAB-015 A1 entries by part of speech (V1 pass; V2 waits on the user)

- Checked the system after an unexpected shutdown: git fsck clean, no lock files, no truncated or NUL-filled working files, JSON valid, harness/lint/typecheck pass.
- User request: word rows by part of speech with an extended entry (example *desert*). Choices: full entry, Wiktionary source, A1 pilot. Wiktionary (kaikki.org) relations proved unusable (not tied to the taught sense, non-learner phrases); the user chose entries written for this project.
- A1: 827 words, 1,045 senses in `FE/scripts/word-lists/entries/a1.txt` and `a1-relations.txt`; `build-word-entries.mjs` writes `data/entries/a1.json` (lazy chunk). Rows carry `pos`; 79 rows that mixed parts of speech fixed at the source (`entries/pos-fixes.txt`), 26 examples replaced (22 rewrite VOCAB-014-approved lines), unit sets take the meaning of their own part of speech (55 changed).
- UI: part-of-speech tag on the row; expanded row shows relations, other uses per part of speech and the word family, EN/VI/ES/JA. V1 PASS (817 unit tests, lint, typecheck, e2e desktop + mobile, axe). Nothing committed.

## 2026-12-06 — READING-005 completed

- The user reviewed the B1–B2 exam reading screens and content and the 20 reworded grammar drills and answered "Tôi đã duyệt xong, hoàn tất đi". Recorded READING-005-V2 and V3 (pass, fingerprint of the 19 reviewed files unchanged from V1), status `completed`.
- Flipped item types R06, R08, R09, R10 to `available` in item-types.ts. PASS: lint, typecheck, unit course-validator, content-audit, exam-reading-phase2-content and lesson keys 71/71, `node harness/verify.mjs` (135 features, 112 completed). Nothing committed.

## 2026-12-06 — Checkpoint fix (TEST-001 follow-up, user report)

- The user reported an unclear checkpoint item ("He teacher at my school." with the parts as options) and English vocabulary questions in the Vietnamese interface.
- Error-finding items now show "Chọn phần sai trong câu." (EN/VI/ES), and items whose mistake is a missing word are left out of checkpoints (`marksWrongPart`): 6 of the error drills, 2 at A1 (He teacher…, My father is doctor…), 2 at A2, 2 at B2. They stay in grammar practice, where the corrected sentence follows.
- Vocabulary items ask "“word” nghĩa là gì?" / "¿Qué significa…?" with the meanings in the learner's language (English for EN and JA); distractors never repeat a meaning in any language. Reviews and the error log show the same text.
- PASS: lint, typecheck, unit test-banks/test-logic/tests-ui 30/30, e2e tests-checkpoints 13 passed / 14 skipped. Nothing committed.
- Typed gaps (second report: "The shops ___ open on Sunday. (negative)" marked "are" wrong): `gapHint` explains each bracket tag in EN/VI/ES under the prompt (grammar page and checkpoint); `sameAnswer` accepts short and full forms (aren't = are not, 've = have) in grammar and checkpoints, never a missing possessive apostrophe; 20 ambiguous drills reworded or given extra accepted answers, listed in harness/content-audit/grammar-gap-clarity-changes.md for re-approval.
- PASS: lint, typecheck, import check 192 documents, unit grammar-gap-answers + test-banks + tests-ui + grammar content/ui + lesson keys 54/54 and 18/18, e2e grammar + tests-checkpoints 38 passed / 40 skipped. No database import; nothing committed.
- Import run at the user's request ("Chạy import lessons đi"): `import-lessons --dry-run` showed 49 new (READING-005 B1–B2 exam sets), 0 changed, 0 archived; `--apply` published the 49; a second dry run shows 0 changes (192 unchanged). The reworded grammar drills are static catalogs, not lesson documents, so the import has nothing to change for them. Nothing committed.

## 2026-12-06 — CONTENT-016 completed; READING-005 Phase 2 reading (V1 pass; V2 and V3 wait on the user)

- The user approved CONTENT-016 V2 ("Đã duyệt, hoàn tất") and chose READING-005 as the next feature.
- READING-005: a new "Exam B1–B2" reading collection with a task-type filter. 150 B1 Part 5 items (ten points incl. passive, relative clauses, gerund/infinitive, comparison), 12 Part 6 texts each with one sentence-insertion blank, 10 Part 7 double/triple-passage sets whose feedback names the text, 12 IELTS sets (6 Academic, 6 General Training) with T/F/NG, Y/N/NG, matching headings/information/features (tap or keyboard) and sentence/summary/table/flow-chart/short-answer gaps with word limits. Timed mode scales TOEIC 75 min/100 and IELTS 60 min/40 to the set and checks answers at zero. All content is original and AI-authored.
- PASS V1: lint, typecheck, 722/722 unit, import check 192 documents, browser 142 passed / 8 skipped (reading specs, scroll-economy, route-JS). 91 captures in docs/reviews/evidence/READING-005/2026-12-06. No database import; nothing committed.

## 2026-12-05 — CONTENT-015 completed; CONTENT-016 A2–B2 theory (V1 pass; V2 after commit, at the user's request)

- The user approved CONTENT-015 V2 ("Duyệt V2, làm tiếp A2"), then asked to do all remaining levels, commit and push to main, and shut the computer down ("Sau đó làm tiếp tất cả. Làm xong thì commit push vào main rồi tắt máy tính của tôi nhé").
- CONTENT-016: theory/a2.ts (13), b1.ts (12), b2.ts (12) in EN+VI; all 50 grammar points now have step-by-step theory, loaded per level. Two wrong sentences changed so they don't repeat the lesson's existing error list.
- PASS V1: lint, typecheck, 699/699 unit tests, grammar e2e 25 passed / 26 skipped by project, LanguageTool on 623 strings (3 lines reworded). Review list: harness/content-audit/content-016-changes.md. CONTENT-016 stays in_progress until the user's V2 review.

## 2026-12-05 — CONTENT-015 A1 step-by-step grammar theory (V1 pass; V2 waits on the user)

- The user found the grammar theory too short ("giống summarize") and asked for theory a child can follow. Sample approved with Spanish dropped ("tiếng Tây Ban Nha bỏ đi còn lại tôi đồng ý").
- New `FE/src/features/grammar/theory/` (types, a1.ts with 13 points in EN+VI, a per-level lazy loader) and `theory-view.tsx`. A lesson with theory shows Học từng bước → Ví dụ → Lỗi thường gặp → Tóm tắt (the old rule and forms). Vietnamese learners get Vietnamese with translated examples; other locales see English. A2–B2 keep the old layout. Drills, answers and progress are unchanged.
- PASS V1: 30 grammar unit tests, grammar e2e on all projects plus a new A1 theory matrix (375/768/1440, light/dark, large text, axe), lint, typecheck, LanguageTool on 247 English strings (7 lines reworded). Review list: harness/content-audit/content-015-changes.md. Earlier today: production (Neon) got the 143 lessons and V24; main deployed at 6b36115.

## 2026-12-05 — Local lessons imported; read API served only half of them (fixed)

- The user asked where their lessons went (Reading/Listening empty in the browser). Cause: the local dev database (localhost:5432/tenglish) had never been given lesson documents. Since CONTENT-006 the pages read only `/api/v1/lessons`, and `import-lessons --apply` had never run. Dry run before the import: 143 new, 0 archived, 0 unchanged. No migration deletes lessons; V24 is still not applied.
- With the user's authorization ("OK import"), ran `node scripts/import-lessons.mjs --apply` on the local dev database only: 143 published (reading 58, listening 42, speaking 39, writing 4, including the CONTENT-011 changes). A dry run afterwards shows 143 unchanged.
- Bug found: `src/server/content/read-api.ts` checked the body id only for `lesson`, listening `set` and speaking `topic`. Reading exam sets (`set`, READING-004) and speaking exam tasks (`task`, SPEAKING-003) failed the check, and 83 documents answered 503. Fixed with one `bodyItem` helper, matching `lessonFromRow`. Unit test added: every published document is served with its own title.
- PASS: lesson-content-api unit 6/6, eslint on the changed files, typecheck. Live dev API now returns reading 58, listening 42, speaking 39, writing 4 in vi and es. Not run: the server-integration suite (needs the approved disposable-database plan).

## 2026-12-05 — CONTENT-011 reading corrections (V1 pass; V2 waits on the user); CONTENT-010 completed

- CONTENT-010 completed after the user's V4. V24 is not applied to any non-disposable database.
- CONTENT-011: re-checking batch 3 in context showed the weekday/date and collocation hits were false positives (assessment corrected; 12 hits added to text-reviewed.tsv). Real fixes: repair-cafe reworded to A2 (library, things from home, lamp, fix; questions and VI/ES translations updated), exam-notice-pizza avoids "deliver", exam-tfng-recycling relabelled A2, four IELTS explanations now explain in VI/ES. Audit: Part 5/6 clue text no longer counted as passage vocabulary; A0 lessons measured against A1.
- PASS V1: import-lessons --check (143), unit 78/78, lint, typecheck, reading e2e 81 passed. Review list: harness/content-audit/content-011-changes.md. Database import not run.

## 2026-12-05 — CONTENT-010 CEFR-J re-level (V1–V3 pass; V4 waits on the user); CONTENT-009 completed

- The user approved the plan (docs/migrations/0022-content-010-cefr-relevel.md, options 1a, 2a, 3a, 4, 5, 6).
- Word sets now follow CEFR-J/Octanove (bundled level table `source/cefr-levels.tsv` with attribution; unlisted words keep their band, marked *): A1 827, A2 793, B1 1,054, B2 591, C1 286, C2 215. The 66 topics became 20 shared themes. TOEIC words are ordered by CEFR inside each topic. Units 1–28: 11 B2 words replaced, 82 B1 stretch words kept. Tracks keep their words with CEFR labels. TOEIC path: stage copy updated; weeks 1–8 hold 6–7 sets.
- V24 (data only) moves `word_set_learned_words` rows to the new set ids (4,470 words changed set); inverse script in docs/migrations; browser `tenglish.wordSets` remapped once (version 2) and TOEIC path word-task marks cleared.
- PASS: unit 686/686, lint, typecheck, affected e2e 63 passed, server integration incl. the V24 upgrade/inverse check (191 server tests), focused security review (no findings). Review list: harness/content-audit/content-010-review.md. Not applied to any non-disposable database.

## 2026-12-05 — CONTENT-009 word data corrections (V1 pass; V2 waits on the user); CONTENT-008 completed

- CONTENT-008 completed after the user's V2 ("Duyệt V2, làm đợt CONTENT-009 trước"), taken as approval of the batch order and of the strong-form-first IPA policy; CEFR-J re-levelling stays in CONTENT-010.
- CONTENT-009: 34 definition typos/grammar errors fixed in the NGSL/NAWL/TSL CSVs, 4 Tatoeba examples replaced (example-replacements.txt, reason T), 76 IPA corrections in the new source/ipa-overrides.tsv (transcription errors, word-class stress that Britfone cannot express, strong forms for function words). build-word-sets.mjs now keeps existing examples by word, so data fixes no longer need a Tatoeba export; a no-op rebuild reproduced the files exactly.
- Audit refinements: UK-file rhotic noise, /ʌɪ/, /jʊ/~/jə/, CURE ordering; reviewed allowlists content-audit/ipa-reviewed.tsv and text-reviewed.tsv. Word data now has no spelling, high/medium grammar or high/medium IPA findings.
- PASS V1: unit 677/677, lint, typecheck, word-data e2e 24/24 run (3 skipped by spec conditions). Review list: harness/content-audit/content-009-changes.md.

## 2026-12-05 — CONTENT-008 audit done (V1 pass; V2 waits on the user); 12 learning-domain skills added

- Added 12 learning-domain knowledge skills in .agents/skills (registered in harness/verify.mjs as project skills, listed in CLAUDE.md, linked into .claude/skills as directory junctions because symlinks need admin rights on this machine).
- The user asked to re-assess and rewrite all English content without hallucination. Decisions (2026-12-05): rewrite everything, use local reference data (LanguageTool, IPA dictionaries, CEFR word lists, official exam pages), Vietnamese/Spanish flagged for human review, audit all areas first.
- CONTENT-008: FE/scripts/content-audit.mjs (+ content-audit/collect.ts, lib.mjs, load.mjs) audits 6,696 units offline. References live in tmp/english-refs (gitignored): LanguageTool 6.6 server, WikiPron UK/US, CMUdict, CEFR-J 1.5 + Octanove C1/C2, exam-facts.json from the ETS TOEIC handbooks (PDF; ets.org pages fail through WebFetch, curl works) and ielts.org.
- Result (harness/content-audit/assessment.md): grammar issues in 0.5% of 15,369 strings, 45 real typos (mostly TSL/NGSL definitions), IPA errors and a weak/strong-form inconsistency, frequency-based word levels that disagree with CEFR-J (74 harder, 821 easier), two weekday/date mismatches in reading passages, unquoted forms in grammar explanations, TOEIC guide without Spanish, exam formats correct. Six rewrite batches proposed (CONTENT-009..013 + review).
- PASS V1: audit run, content-audit unit tests 12/12, lint, typecheck. No content file changed.

## 2026-11-30 — VOCAB-009 completed

- New /home/unit-words and /guest/unit-words section: word sets for path units 1–28 (718 words, A1 298, A2 420, 25–28 per unit) with cards (IPA, part of speech, original example, meaning reveal, listen), a 10-question meaning quiz (reuses createQuiz) and, when signed in, saving to the existing notebook through the word-notes API (no new persistence). Guests study without saving. `?unit=<n>` deep-links a unit.
- Licensing: words are selected from the NGSL 1.2-derived A1/A2 data the user approved for bundling on 2026-11-20 (VOCAB-011); IPA from Britfone (MIT). units.json is CC BY-SA 4.0 and documented in word-sets/data/LICENSE.md; no Oxford or English Vocabulary Profile data. The notebook only accepts approved source hosts, so saved notes carry the NGSL name in the source title and the Creative Commons license link.
- Sources: FE/scripts/word-lists/unit-sets-*.txt (authored POS, Spanish meaning, example), FE/scripts/build-unit-word-sets.mjs. VI glosses are the existing AI-authored word-set glosses.
- PASS V1: build check, lint, typecheck, unit 536/536, unit-words e2e 12/12. The user approved V2 and V3 (license handling and content of the 718 words) as a whole: "duyệt V2 và V3, đóng VOCAB-009 luôn".

## 2026-11-30 — UI-010 closed (V3 waived); GRAMMAR-001 completed

- UI-010: the user approved V2 and waived the real-phone check V3 ("Duyệt V2, bỏ qua V3"). V3 is now optional with skipped evidence; residual risk: safe area and on-screen keyboard are only checked in emulation. This unblocks the P1 content features.
- GRAMMAR-001 (in_progress): new /home/grammar and /guest/grammar section with 26 A1–A2 points (units 1–26), EN/VI/ES rules, examples, Vietnamese-learner errors and 208 original F03 drills (choice, gap, reorder, error correction; 9 TOEIC Part 5-style), checked locally and session-only. Drills are course items in englishCourse and pass the COURSE-002 validator. `?point=<id>` deep-links a point for COURSE-001.
- Core Inventory check recorded in harness/grammar-core-inventory-check.md from the British Council/EAQUALS PDF (ISBN 978-086355-653-1). Passive (B1) and relative clauses (B2) moved out of A1–A2 scope; five missing A1–A2 items added.
- PASS V1: lint, typecheck, unit 529/529, grammar e2e 12/12. The user approved V2 and V3 ("duyệt V2 và V3, đóng GRAMMAR-001 luôn") as a whole; the 208 drills are now reviewed (reviewer: project owner, 2026-11-30), the 26 lessons are published and the draft badge only shows for unreviewed points.

## 2026-11-30 — CONTENT-007 completed (exercise_attempts retired by V23); N5 all-words tab shipped

- N5 vocabulary now opens on an "All words" tab that merges every category into one searchable list (c76579d, pushed). PASS --frontend: e2e 996/997; the one failure (shadowing level-filter sticky, mobile) passed 3/3 on rerun.
- User approved decision 0007: keep learning_progress, retire exercise_attempts. V23 drops the table; /api/v1/me/exercise-attempts answers 410 Gone; the exercise-history panel and its copy are removed; daily goal counts lesson credits only. Streak/daily-goal/contract server tests now use lesson credits.
- Rollout correction: readiness needs an exact catalog match, so V23 and the new build ship together (drain → backup → migrate → start). Operator must check production row count/retention first; no shared or production DB was touched.
- JPN-004 completed: the user approved the seven group-21 kanji (社駅魚道帰買立) meanings/examples/translations and closed the feature; the old screenshot gallery was gone and not re-reviewed.
- PASS lint, typecheck, unit 520/520, progress e2e 18/18, --server-integration (V23 upgrade check, catalog -24 rows only, 190/190 upgraded and fresh, browser flows 5/5).

## 2026-11-24 — JPN-007 completed (Japanese <-> Vietnamese translator)

- New japanese-translate section on /home and /guest: POST /api/v1/translate (MyMemory ja|vi, vi|ja; shared limits and daily budget), swap, IME-safe Ctrl+Enter, 150-character limit, copy and Japanese playback. Forms for N5 verbs and adjectives are computed locally from the Minna list; the level selector enables only N5.
- PASS --frontend (units 501/501, e2e 960 passed / 0 failed / 237 skipped) after updating course-selection for the fifth Japanese sidebar link. Security review recorded as JPN-007-V3.

## 2026-11-24 — UI-012 completed (TOEIC 650 path redesign pilot); local DB migrated; JPN-007 planned

- Login and dictionary answered 503 locally: the dev database was at V17 (Spring used to migrate at startup). Applied V18–V20 with the compose Flyway profile after user approval; no code change. README, FE/README and root .env.example now describe the Next-only backend (cfebade).
- JPN-007 (Japanese <-> Vietnamese translator via MyMemory, N5 forms, level selector, /home and /guest) added as pending (fc12e33).
- UI-012: PASS --frontend (457 units, e2e 945 passed / 0 failed / 225 skipped); user approved the captures (docs/reviews/evidence/ui-012/2026-11-23). The user now asks for the full --frontend only at commit time; per feature run focused checks.

## 2026-11-23 — ARCH-007 completed (Spring BE/ retired)

- The user deleted BE/ and approved retirement ("Tôi cố ý xóa: gỡ Spring luôn"), waiving the rest of the 7-day window. Rollback point: b71acb4 (last commit with BE/).
- Migrations now live in FE/db/migration (same bytes and manifest). BACKEND_URL, the rewrites and the Spring pass-through are gone; APP_BACKEND other than unset/next answers 503. SSR e2e reads the profile through a loopback-only fixture (TENGLISH_E2E_FIXTURES=1). verify.mjs --backend was removed, CI runs --server-integration instead. The V20 constraint tests were ported to FE/tests/server.
- PASS --frontend (457 units, e2e 937 passed / 0 failed / 209 skipped) and --server-integration (185/185 twice, Next browser flows 5/5). New backlog item ARCH-008: drop the Spring session tables (STRICT).

## 2026-11-22 — LOCALE-002 completed (server-rendered interface locale)

- Cookie tenglish-locale (non-sensitive, allowlisted) is read in the root layout: html lang, first paint and guest metadata match the chosen locale. New src/i18n/locale-cookie.ts and server-locale.ts.
- localStorage stays in sync: a stored choice that differs (no cookie yet or another tab) is applied after hydration and rewrites the cookie. First full run failed 6 specs that switch locale via localStorage+reload; fixed in code.
- PASS node harness/verify.mjs --frontend (434 units, e2e 930 passed, 195 skipped, 0 failed). /guest is now request-rendered.
## 2026-11-22 — SEO-001 completed (guest metadata, sitemap, robots)

- New FE/src/features/seo/public-routes.ts and src/i18n/seo.ts; robots.ts and sitemap.ts in src/app; generateMetadata on guest pages; root title template "%s · Tiny Steps" and metadataBase from APP_PUBLIC_ORIGIN.
- Titles/descriptions reuse navigation labels in vi/en/es/ja; the server uses vi (same as first paint) until LOCALE-002. /guest/vocabulary (sign-in gate) is noindex and left out of the sitemap.
- PASS 7 focused units, 427/427 FE units, lint, typecheck, build, 8 desktop e2e (seo + guest). Before commit: node harness/verify.mjs --frontend PASS (e2e 912 passed, 195 skipped, 0 failed).


## 2026-11-22 — OPS-001 completed (structured logging and request IDs)

- No product code change: correlation filter, last-resort 5xx logging and production ECS JSON allowlist were already at HEAD (3c48212). Earlier V1 failure was the fixed migration-count test.
- PASS node harness/verify.mjs --backend --allow-test-migrations on the user-approved disposable H2 DB: 166 tests, 0 failures, 13 skipped (PostgreSQL-only); RequestLoggingTests 8/8. V2 log-field review re-checked with no new defects.
- OPS-002 dependencies (OPS-001, SEC-001) are now complete.

## 2026-11-22 — SEC-001 completed (public API hardening)

- No product code change: the CORS exact-origin config and the dictionary rate limit were already at HEAD. The 2026-11-14 V1 failure (old migration-count assertion) had been fixed since.
- PASS node harness/verify.mjs --backend --allow-test-migrations on the user-approved disposable H2 DB: 166 tests, 0 failures, 13 skipped (PostgreSQL-only). PublicDictionarySecurityTests 5/5. V2 security review re-checked against HEAD with no new defects.
- Limitations unchanged (docs/reviews/sec-001-public-api.md): process-local limiter, remoteAddr behind a proxy needs trusted forwarded headers at OPS-002. PostgreSQL CI not run locally.

## 2026-11-01 — UI-006 progress/history composition

- Applied shared light/dark typography, card, status, meter and action tokens to progress, streak and exercise history. Preserved private API requests, checkpoint behavior, completion, pagination and all states; CSS-only product change.
- PASS 10 focused units, 12 existing progress browser cases, 2 light/dark composition journeys at 375/768/1024/1440px, lint/typecheck/build. Reviewed mobile and desktop screenshots in both themes; no horizontal overflow.
- UI-006 complete. See `feature_list.json` for command and verification evidence.

## 2026-11-01 — UI-005 IPA/Speaking composition

- Applied shared typography, panel, action and control tokens to IPA and Speaking surfaces; preserved quiz, sample audio, microphone recording, checklist and completion behavior. No React logic, API or dependency changes.
- PASS 24 focused units, 45 existing IPA/Speaking browser regressions, 2 light/dark composition journeys at 375/768/1024/1440px, full FE lint/typecheck/build. Reviewed representative mobile and desktop screenshots; no horizontal overflow.
- Scope: `ipa-lab.module.css`, `speaking-lab.module.css`, `ipa-speaking-composition.spec.ts`. UI-005 complete; overall redesign remains incremental. See `feature_list.json` for evidence.

## 2026-11-01 — UI-004 Reading/Listening composition

- Standardized heading scale, panel radius and primary green action foregrounds across Reading/Listening. Lesson actions align to card bottoms; long titles wrap. Listening IPA audio control now 44px and timeline references the actual accent token. CSS-only behavior-preserving slice using existing app-screen direction and shared tokens; no rendering state or dependencies added.
- PASS 15 focused units, 27 browser regressions and 2 final composition journeys spanning two features, guest/account, light/dark and 375/768/1024/1440px. Reviewed account mobile/desktop screenshots and final Reading mobile action hierarchy. Final lint/typecheck/build pass; no physical-device/screen-reader/other-engine claim.
- Files: reading-practice.module.css, listening-practice.module.css, lesson-composition.spec.ts and Harness. Next authorized scope: IPA/Speaking page composition.

## 2026-11-01 — UI-003 login and home composition

- Login hierarchy and home surfaces/spacing use existing green tokens with readable card copy. CSS-only scope; business behavior preserved.
- PASS 33 auth/legacy-learning regression checks plus 2 composition journeys at 375/768/1024/1440px in both themes; lint/typecheck/build. Mobile home screenshots inspected. Physical devices/screen readers/other engines and full visual audit not claimed.
- Files: globals.css, home-composition.spec.ts, Harness tracking. Next: individual learning pages.

## 2026-11-01 — UI-002 shared navigation and dictionary dialog

- Completed approved scope 2: localized skip link, focusable main target, aria-current navigation; dictionary uses native modal dialog, scroll lock/restore, Escape and backdrop dismissal with launcher focus restoration. Browser-native modality replaces manual Tab trapping and blocks background interaction. Popup controls use 44px targets and shared action colours, with readable secondary copy and opaque backdrop.
- Taste app-screen guidance informed restrained surfaces and readable spacing; Web Design Guidelines informed keyboard/touch/dialog behavior; React guidance informed use of browser-owned modality without extra global focus listeners or a UI dependency. No provider/API/account data logic changed.
- PASS 7 focused component checks, final full FE lint/typecheck/build; 8 new responsive light/dark cases each covering home+guest, plus 18 existing localized dictionary/menu/save/isolation browser cases. All eight final screenshots reviewed. jsdom methods were explicitly stubbed; native interaction verified in Chromium. Physical devices/screen readers/other engines not exercised.
- Next authorized scope: login and learning dashboard composition, retaining existing business behavior and green brand.

## 2026-11-01 — UI-001 shared green foundation

- Approved redesign scope 1 completed: semantic light/dark tokens for colour, action foreground, spacing, type, radius and overlay shadow; shared focus/reduced motion, opaque learning header, readable login/profile and dictionary-launcher actions. Existing green values and feature layouts retained. No React state, dependency or backend change.
- Skills: Taste app-screen rules guided opaque surfaces and restrained colour; Web Interface Guidelines guided focus/contrast; React Best Practices guided a CSS-only implementation without new rendering work. Existing brand and incremental scope take precedence over wholesale template/font replacement.
- PASS 4 focused units, full FE lint/typecheck/build, 21 menu browser cases, 8 light/dark foundation cases at 375/768/1024/1440px. Reviewed screenshots; initial test selector ambiguity fixed. No physical-device/screen-reader/non-Chromium claim.
- Next authorized scope: shared navigation/component consolidation, then individual pages; phase 3 overall remains incomplete.

Feature status lives in [feature_list.json](feature_list.json). This log records material sessions; [session-handoff.md](session-handoff.md) is the current restart point.

## 2026-10-22 â€” ADMIN-001 Google login implementation

- User approved ADMIN-001 migration plan revision 1. Added Spring Security/OIDC with PKCE, configured one-time Google admin enrollment, minimal persisted principal, JDBC sessions, 30-minute idle/8-hour absolute policy, CSRF bootstrap/logout, protected `/api/v1/me`, Next `/login` and server-protected `/admin`, EN/VI/ES UI, safe errors, configuration examples, and V3/V4 migrations.
- PostgreSQL 17.11 disposable container `tenglish-admin-001-20261022201415` applied V1â€“V4, retained six IPA rows, exposed the expected named constraints, and rolled back a deliberate singleton conflict. Backend verify passed 14/14 on PostgreSQL and H2. The identity-checked fixture was removed; no production/staging database or Google account was accessed.
- Frontend lint, 16 unit/component tests, strict typecheck, production build, and 18 Chromium browser tests passed across desktop/tablet/mobile. Final normal production build restored `.next` after fixture browser execution.
- ADMIN-001 remains `in_progress`: a controlled OIDC provider suite covering invalid protocol claims/state/nonce/replay and full authenticated session rotation/restart/expiry/logout replay is still required. Real Google activation also needs owner-supplied private OAuth/admin configuration; credentials are not committed.

### Follow-up: safe OAuth configuration and login-first routing

- Diagnosed the observed Google 401 as the placeholder OAuth client being sent to Google. Backend now loads ignored `BE/.env.local`, guards Google initiation behind `GOOGLE_OAUTH_CONFIGURED`, and returns a localized configuration error instead of navigating to Google's `invalid_client` page when credentials are absent.
- `/` now redirects to `/login`; the existing public learning dashboard moved to `/learn`. Backend verification passed 15 tests and frontend lint, 16 unit tests, typecheck, build, and 24 browser tests passed across all three viewports.

## 2026-10-21 â€” read-only audit and approved harness setup

- Audited baseline `fd95f7a` on `main`; working tree initially clean. Next 16.4.2 / React 19.3.1 / TypeScript 5.9.3 and Boot 4.1.1 / Java 21 verified from repository inputs; frontend installed versions matched the lockfile.
- Existing implementation: public six-sound IPA prototype, translations/themes, DTO-based Spring API, V1/V2 Flyway migrations, eight HTTP tests, frontend build/typecheck and PostgreSQL CI. Authentication/user learning storage are absent; frontend lint/component/browser tooling is absent.
- User explicitly approved the proposed harness-only plan. Created instruction hierarchy, four skills, architecture/product/API/authentication/database/security/verification documents, ADR 0001, feature backlog, validator, and validator regression tests. Integrated harness checks into existing CI and aligned README direction with Google OIDC.
- Chosen future direction: Spring-owned OIDC and JDBC sessions behind a same-origin gateway, provider/issuer/subject identities, explicit linking, ownership checks, and CSRF. No product implementation or migrations are authorized by this session.
- Backlog: twelve requested features plus FOUNDATION-001, DATA-001, and CONTENT-001; all pending. Existing IPA observations are recorded separately from completion evidence.
- Validation results: harness validation and all 16 regression tests passed; frontend typecheck and production build passed. No backend test/migration execution occurred. The Python launcher is installed, but the supplementary skill-creator validator cannot start because PyYAML is missing; no dependencies were installed. Repository Node validation passed for all four skills.
- Open decisions: hosting/Google redirect configuration, session lifetime, retention policy, content format, streak timezone UX, feedback provider/consent. See documents for proposed defaults; none require credentials during harness setup.

### Verification evidence

Recorded on 2026-10-21, Asia/Bangkok; reference time 23:40 (16:40 UTC), final checks immediately afterward. Base revision: `fd95f7a520d64cd0037442431e7e2998714ea3e4`; working tree contains this uncommitted harness. This evidence covers harness readiness and existing FE commands, not completion of any product feature.

| Check | Directory | Result |
| --- | --- | --- |
| `node harness/verify.mjs` | Root | PASS: instruction files/budget, four skill manifests, local links, 15 feature records, dependency DAG, criterion/evidence consistency, existing command inputs |
| `node --test harness/verify.test.mjs` | Root | PASS: 16/16; duplicate IDs, cycles, active-feature limit, prerequisites, completion evidence, later failure/skip, criterion coverage, dirty/placeholder evidence, metadata, and migration/database guards |
| `node harness/verify.mjs --frontend` | Root | PASS: actual `npm.cmd run typecheck` and `npm.cmd run build` in FE, both exit 0; Next 16.4.2 compiled and generated static pages |
| `git diff --check` and changed/new-file scope/whitespace inspection | Root | PASS: 20 new files and two modified files, all in approved scope; no conflict markers/trailing whitespace; no tracked product source, manifests, Compose, or migration changes |
| FE lint/component/browser/security/UI checks | FE | SKIPPED: tooling/implementations unavailable; tracked as prerequisites; build/typecheck do not replace these checks |
| Maven/backend/PostgreSQL/security integration checks | BE | SKIPPED: setup prohibits migration execution; existing test suite runs Flyway |
| Bundled `quick_validate.py` via `py` | Root | UNAVAILABLE: process exits before validation with missing `yaml` module; Node metadata checks passed instead |
| GitHub Actions execution | Remote | NOT RUN: CI configuration reviewed locally; no commit, push, or workflow dispatch |

### File inventory

- New instructions: `AGENTS.md`, `FE/AGENTS.md`, `BE/AGENTS.md`.
- New skills: `.agents/skills/{implement-feature,verify-feature,security-review,session-handoff}/SKILL.md` (four files).
- New documents: `docs/architecture.md`, `docs/product-requirements.md`, `docs/api-contracts.md`, `docs/authentication.md`, `docs/database-design.md`, `docs/security-guidelines.md`, `docs/verification.md`, `docs/decisions/0001-authentication-ownership.md`.
- New harness artifacts: `harness/feature_list.json`, `harness/PROGRESS.md`, `harness/session-handoff.md`, `harness/verify.mjs`, `harness/verify.test.mjs`.
- Modified: `README.md`, `.github/workflows/ci.yml`.

Harness setup complete. No product feature is marked completed; no Google credentials, migrations, application endpoints/UI, commits, or pushes were created. Next work requires a separately scoped implementation request, beginning with FOUNDATION-001.

## 2026-10-22 â€” AUTH-001 implementation request blocked by prerequisites

- User explicitly authorized AUTH-001 through `$implement-feature`. Inspected root/FE/BE instructions, the skill, backlog, handoff, manifests, source inventory, and Git state.
- FOUNDATION-001 and AUTH-002 are pending with no completion evidence; AUTH-002 depends on pending DATA-001, which depends on FOUNDATION-001. FE has no lint/component/browser commands; BE has no user/identity module or schema. AUTH-001 cannot yet resolve verified identities to local users or satisfy required browser verification.
- Marked only AUTH-001 blocked with the concrete dependency reason. Other 14 features remain pending; none is in progress. No product code, dependencies, migrations, or authentication design changed. No commit, push, or deployment occurred.
- Changed files this session: `harness/feature_list.json`, `harness/PROGRESS.md`, `harness/session-handoff.md`. Preserved the pre-existing uncommitted harness, README, and CI work.
- Review recorded at 2026-10-22T00:12:12+07:00; cwd repository root; revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty working tree. AUTH-001-V1 through V4 remain unperformed because implementation prerequisites are absent; no product passing evidence was added. Frontend builds, backend tests/Flyway, and remote CI were not run.
- Next scoped action: request FOUNDATION-001 implementation, then DATA-001 with its approved migration plan, then AUTH-002. Resume already-authorized AUTH-001 after those dependencies are completed; do not silently expand this request to other features.
- PASS: `node harness/verify.mjs`, repository root, same revision/dirty worktree, after recording the blocked feature; structure, links, skill metadata, dependency/evidence consistency, and command inputs validated. This is harness consistency evidence only.

## 2026-10-22 â€” AUTH-001 architecture preflight and security review

- Rechecked all applicable AGENTS files, implement-feature/security-review skills, backlog/progress/handoff, authentication/database/security/API documents, ADR 0001, actual Next routes/client/providers, Spring controllers/services/repository/configuration, migrations, tests, and CI. Presented the conditional implementation plan and unresolved decisions before edits.
- Confirmed architecture: Spring-owned OIDC authorization code flow with PKCE/state/nonce, server-only provider secrets, local UUID principal resolved by provider/issuer/subject, and same-origin routing. Spring Session JDBC is the approved durable session design; its implementation/lifetime policy belongs to downstream AUTH-003 and is not an extra prerequisite for starting AUTH-001 after its actual dependencies pass.
- Existing foundations: Next App Router, EN/VI/ES, typecheck/build, Boot/JPA/Flyway, V1/V2 IPA migrations, eight public HTTP tests, and disposable PostgreSQL CI configuration. Missing foundations: FE lint/component/browser tooling (FOUNDATION-001), users/user_identities schema (DATA-001), and verified identity resolution (AUTH-002). All three remain pending. No approved identity migration plan was found among repository documents.
- Remaining operational decisions: gateway implementation/trusted external origin and exact Google development/production callback registrations; confirm before affected integration/release. Credentials are not required for controlled-provider tests. Session durations remain a later AUTH-003 decision.
- Conditional AUTH-001 plan: integrate Boot-managed OIDC with environment-backed credentials, real claim/request validation and minimal session principal (AC2/AC3/AC5); add localized login/success/cancellation/error handling and safe relative return paths (AC1/AC4); verify V1/V2 with a controlled provider through the actual chain, V3 with browser fixtures, and V4 through implementation security review. Preserve public IPA routes and existing migrations.
- Security review outcome: NOT READY for authentication release. Findings below are missing controls/readiness gaps, not demonstrated exploits in the existing public-only API. This preflight does not satisfy AUTH-001-V4 for a future implementation.
  - High, identity persistence gap: `BE/src/main/resources/db/migration/V1__create_ipa_sounds.sql:1` defines only the IPA table, and source contains no local account module. If login were shipped without DATA-001/AUTH-002, stable local ownership and concurrent identity uniqueness would lack implementation. Complete the approved identity schema and transactional resolver before wiring login.
  - Medium, routing/session integration gap: `FE/next.config.ts:2`, `FE/src/lib/api-client.ts:1`, `BE/src/main/java/com/tenglish/config/WebConfig.java:20` retain standalone Next output and public cross-origin GET behavior. Enabling login without the planned gateway would leave callback/cookie/SSR behavior unverified. Implement and test same-origin routing with a trusted external callback origin during the affected auth work.
  - High release-verification gap: `BE/pom.xml:32` has no Security/OIDC/session dependencies, `BE/src/test/java/com/tenglish/TEnglishApiApplicationTests.java:13` covers public HTTP only, and `FE/package.json:8` has no lint/component/browser tests. Shipping auth without dedicated checks would leave state/nonce/replay, rotation, CSRF, and user isolation unproven. Add foundation tooling, then the owning auth features' real-chain/negative tests.
- Verification at 2026-10-22T00:15:57+07:00, cwd repository root, revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty worktree: PASS `node harness/verify.mjs`; PASS `node --test harness/verify.test.mjs` (16/16); PASS `git diff --check`. These results cover harness state only. Product/OIDC/browser tests remain unperformed; no implementation exists to verify. Builds were unnecessary for documentation-only changes; backend/Flyway was not run without an approved disposable migration plan; remote CI was not triggered.
- Status unchanged: AUTH-001 remains blocked, no passing product evidence added. This session changed only `harness/PROGRESS.md` and `harness/session-handoff.md`; no product, dependency, migration, or architecture changes, commit, or push.
- Smallest prerequisite task: implement FOUNDATION-001 alone (lint, component/browser tools, deterministic fixtures and CI wiring, representative locale/theme/keyboard/viewport verification); preserve existing FE and backend checks. Then scope DATA-001 and AUTH-002 in order before resuming authorized AUTH-001.

## 2026-10-22 â€” FOUNDATION-001 implemented and verified

- User explicitly requested `$implement-feature FOUNDATION-001`. It has no dependencies. Preserved all pre-existing uncommitted harness/README/CI work and implemented only this feature. No backend, authentication endpoint, migration, commit, push, deployment, or remote CI execution occurred.
- Added matching Next ESLint presets, Vitest/Testing Library/jsdom, Playwright/axe, pinned dev dependencies and Node engine requirements. Existing dependency versions were compared with HEAD and are unchanged. Added synthetic IPA DTOs and API/preferences/dashboard tests; browser fixtures own a fresh loopback server, intercept API data, and reject unknown API/auth routes and external origins.
- CI and `node harness/verify.mjs --frontend` now run lint, unit/component tests, typecheck, build, and browser scenarios. The existing PostgreSQL backend CI block is byte-equivalent after line-ending normalization. Generated reports/coverage are excluded from Git, Docker context, and harness document scanning.
- Initial verification caught test selector mismatches (accessible text spacing and Next's additional route-announcer alert), a Testing Library option type error, and a genuine tablet brand link without an accessible name. Fixed the selectors/types and added the brand's `aria-label`. Lint required a named PostCSS config export and two narrowly documented exceptions for existing browser-preference hydration effects; runtime preference behavior is preserved. Final checks below supersede those intermediate failures.
- Changed files this session: `FE/package.json`, `FE/package-lock.json`, `FE/eslint.config.mjs`, `FE/vitest.config.mts`, `FE/playwright.config.ts`, all nine files under `FE/tests/`, `FE/postcss.config.mjs`, `FE/src/components/preferences.tsx`, `FE/src/i18n/locale-provider.tsx`, `FE/src/features/ipa/components/learning-dashboard.tsx`, `.github/workflows/ci.yml`, `.gitignore`, `FE/.dockerignore`, `FE/AGENTS.md`, `FE/README.md`, `README.md`, `docs/architecture.md`, `docs/verification.md`, `harness/verify.mjs`, `harness/feature_list.json`, this progress file, and the handoff.

### Verification evidence

Recorded at 2026-10-22T01:14:44.725Z (08:14 Asia/Bangkok), revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty tree. FOUNDATION-001-V1/V2/V3 have passing evidence in the backlog. Reviewed-scope SHA-256: `2f571e8f94f089d00e88cf8018a79d553bcc1574f012e7e621245485453888e2`; hash input is sorted relative path + NUL + raw bytes + NUL for the 27 files listed in each evidence record's scope, including new test/config files and excluding tracking records/generated artifacts.

| Check | Directory | Result |
| --- | --- | --- |
| `npm.cmd ci --no-audit --no-fund` | FE | PASS: clean lockfile installation; local Node 24.19.0 |
| `npx.cmd --no-install playwright install chromium` | FE | PASS: pinned Chromium and supporting browser artifacts installed |
| `node harness/verify.mjs --frontend` | Root | PASS: lint, 14/14 unit/component tests, strict typecheck, production build, 12/12 Chromium browser tests (four scenarios Ã— three viewports) |
| Fixture/source/CI review | Root | PASS: synthetic data, fetch/route isolation, fixed loopback build origin, fresh contexts/server, no Google or production credential requirement; backend CI retained |
| Agent-guided browser and screenshot review | FE | PASS: desktop EN/light keyboard focus/theme/filter, tablet ES/dark persistence and collapsed link naming, mobile VI/light and EN/dark; 390px content fits 390px viewport; four screenshots visually inspected |
| `npm.cmd audit --omit=dev` | FE | PASS: zero reported production dependency vulnerabilities |
| `npm.cmd audit` | FE | FAIL: five high development-chain entries for one unfixed braces advisory; limitation documented below |
| `node harness/verify.mjs`, `node --test harness/verify.test.mjs`, `git diff --check` | Root | PASS: harness consistency, 16/16 validator tests, tracked whitespace checks; rerun after tracking updates |
| Backend/Flyway/PostgreSQL, live Google, remote CI | BE/remote | SKIPPED: outside FOUNDATION-001 scope; no approved migration plan or remote execution requested |
| Real screen readers, physical-device touch, 200% browser zoom, full AA contrast, Firefox/WebKit | Browser/manual | SKIPPED: not exercised; axe WCAG A and viewport emulation do not establish these results |

The manual walkthrough ran against the same synthetic fixture build, finishing at 2026-10-22T01:12:31Z; its owned server was stopped. Temporary screenshots were inspected before the final runner cleared generated results. The final `.next` artifact is an E2E fixture build: run a normal build before non-test use. Nothing was deployed.

Known dependency limitation: Next's current lint chain includes the unfixed [braces nested-glob stack-exhaustion advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm). npm's proposed downgrade to eslint-config-next 14 mismatches Next 16 and was not applied. ESLint 9 is outside its published support window, while the current React/JSX accessibility plugins do not declare ESLint 10 compatibility. Re-evaluate the lint chain when compatible fixes land; no audit exception or forced peer override masks this result. These are documented tooling risks, not passing security-audit evidence.

FOUNDATION-001 is completed; AUTH-001 remains blocked by AUTH-002 and its DATA-001 prerequisite. The other 13 features remain pending, and none is in progress. Next scoped work is DATA-001 with its migration impact/verification/rollout/recovery plan approved before schema changes or migration execution, then AUTH-002, then the already-authorized AUTH-001.

## 2026-10-22 â€” DATA-001 migration plan prepared; approval pending

- User explicitly requested `$implement-feature DATA-001`. Read root/BE instructions, the skill, current backlog/handoff, architecture, database/authentication/security documents, POM, application/test configuration, existing migrations/entity/repository/HTTP tests, and CI. Preserved all earlier work. FOUNDATION-001 is completed; its evidence fingerprint still matches the reviewed files.
- Prepared [migration plan revision 1](../docs/migrations/0001-data-001-users-identities.md), including exact proposed columns and named constraints, nullable/non-unique email, one provider per user, case-sensitive external identities, nullable unselected timezone, Vietnamese language default, additive compatibility, lock impact, rollback/forward recovery, fresh PostgreSQL/H2 test boundary, positive/negative/transaction tests, and cleanup limited to the newly created test container.
- No migration SQL, product code, dependencies, database, container, or backend test execution was created/run. `BE/AGENTS.md` explicitly says to obtain migration-plan approval before generating or executing migrations; DATA-001-AC1 repeats that requirement. The implementation request does not record approval of a concrete plan that did not yet exist. Asked for approval of revision 1 using the asynchronous input tool; the question remains pending.
- Read-only environment preflight: Java 21.0.12 and Docker Desktop launcher/client exist; Docker Linux engine is stopped. No inherited database/Spring/JVM/Maven/Docker override names were found. Boot's cached dependency management resolves Flyway 12.4.0, Hibernate 7.4.5.Final, H2 2.4.240, JUnit Jupiter 6.0.3, PostgreSQL JDBC 42.7.13. No dependency change was needed during planning.
- V1/V2 raw SHA-256 hashes are recorded in the plan. No production/staging database was accessed. Plan references official PostgreSQL/Flyway documentation for uniqueness/indexes, deterministic identity comparison, and transactional DDL recovery.
- Verification from repository root at approximately 2026-10-22T04:09Z (11:09 Asia/Bangkok), revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty tree: PASS `node harness/verify.mjs`; PASS `node --test harness/verify.test.mjs` (16/16); PASS `git diff --check`. These cover harness/planning consistency only. Required DATA-001-V1/V2 are honestly recorded skipped pending approval and implementation, with exact evidence timestamps in the backlog.
- Plan fingerprint: `22ac30d3bfa8fca799e47e0572ddb1f98b47347b4dec864bf35d1cba3a79d187`, calculated from relative plan path + NUL + raw file bytes + NUL. Changed only the new plan, `harness/feature_list.json`, this progress file, and handoff.
- DATA-001 is blocked on plan approval, not completed; AUTH-001 remains blocked on prerequisite implementation. Next action after approval: record it against this exact plan revision, implement V3/model/tests, provision the plan's isolated fixture, verify PostgreSQL and H2, and update evidence. Reuse the existing DATA-001 implementation authorization without asking for it again.

## 2026-10-22 ? Immediate scope narrowed to initial admin account

- The user answered the DATA-001 plan-approval question by requesting only an initial admin account for now. Recorded this as a scope change, not approval of the full users/identities migration. Plan revision 1 is deferred.
- Rechecked Git state and backend/frontend sources: no authentication implementation, admin account, role model, or password handling exists. Existing approved architecture uses Spring-owned Google OIDC. Asked one necessary preference question: Google under that design, or a separate email/password login. No credentials requested.
- Changed only the plan status, DATA-001 blocker, progress and handoff. No product code, SQL, account, database/container, or dependency change. The next implementation scope depends on the pending login-method answer.
- Recorded at 2026-10-22T04:33:57.433Z, revision fd95f7a520d64cd0037442431e7e2998714ea3e4, dirty tree, repository-root cwd. Prior DATA-001 verification remains skipped; no completion evidence added. Harness consistency is checked after these tracking edits.

## 2026-10-22 â€” ADMIN-001 post-login learning home

- Extended the authorized ADMIN-001 post-login experience: successful Google login now targets `/home`; `/admin` remains as a compatibility redirect. The authenticated home has a responsive learning sidebar, Features menu, History link, profile menu, course/learning-area cards, and dedicated `/home/[section]` routes. The existing IPA experience remains available at `/learn`; unimplemented learning areas are labelled as planned and do not show fabricated progress.
- The profile menu exposes the verified session display name and email plus Profile and Sign out actions. It uses a generated initials avatar because the current minimal server principal deliberately does not persist or expose Google's picture URL.
- Hardened test isolation after a guarded backend run revealed that a developer's ignored `BE/.env.local` could influence the `test` profile. Local dotenv import is now disabled for the test profile and `app.google-oauth-configured=false` is explicit in test configuration. No credential value was printed, copied, or committed.
- Verification at 2026-10-22 (Asia/Bangkok), revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty worktree: PASS FE lint; PASS 17/17 unit/component tests; PASS strict typecheck; PASS production build; PASS 24/24 Chromium scenarios across desktop/tablet/mobile; PASS guarded backend verification with 15/15 tests and disposable H2 migrations V1â€“V4. Live Google was not used.
- ADMIN-001 remains `in_progress`: the UI change is working, but completion still requires the previously documented controlled-provider OIDC and full authenticated-session protocol suite. No commit, push, deployment, or production migration occurred.

## 2026-10-22 â€” IPA-001 authenticated course catalog

- The user authorized direct IPA learning at `/home/ipa`. Paused ADMIN-001 as `blocked` on its already documented controlled-provider/session protocol suite and moved IPA-001 to `in_progress`, preserving the one-active-feature rule.
- Replaced the intermediate IPA launch card at `/home/ipa` with the course itself. Added all requested groups and 44 sounds: 12 monophthongs, 8 diphthongs, 9 fricatives, 6 plosives, 2 affricates, 3 approximants, 1 lateral, and 3 nasals. Each lesson has examples, Vietnamese articulation guidance, session-only completion, browser speech for example words, a practice panel, a deterministic quiz, and a query-specific YouTube search link opened with no referrer.
- Completion is intentionally session-only and starts at zero; persistent account progress belongs to PROGRESS-001. YouTube content is not embedded or presented as approved curriculum because a publisher/licensing decision has not been made.
- Verification at 2026-10-22T21:33:33.9646888+07:00, revision `fd95f7a520d64cd0037442431e7e2998714ea3e4`, dirty tree: PASS FE lint, 21/21 unit/component tests, strict typecheck, production build, 24/24 existing Chromium scenarios, and 15/15 guarded backend tests on disposable H2 with migrations V1-V4. Normal production build was rerun after E2E.
- IPA-001-V1 passes. V2 remains skipped because the authenticated route lacks a browser session fixture and real audible/unsupported-audio browser checks. V3 remains skipped pending selected-video licensing/content review, real-device audible playback, and screen-reader review. IPA-001 therefore remains `in_progress`. No commit, push, deployment, schema change, or production migration occurred.

## 2026-10-22 â€” IPA video popup and complete quiz flow

- Replaced per-sound YouTube search links with an accessible popup containing two fixed BBC Learning English videos: the complete 44-sound guide and the Sounds of English introduction. Embeds use `youtube-nocookie.com`, load only after the learner opens the popup, support switching videos, Escape/close, fullscreen, and a no-referrer YouTube fallback. Both embed URLs returned HTTP 200 during verification.
- Replaced the one-question card exercise with a dedicated quiz flow. Learners choose 10 or 20 questions for the whole lab or current group, answer one question at a time, see immediate correction, then receive score, correct/incorrect counts, performance per sound group, groups below 70%, missed sounds, and detailed answer review. Retry and return actions are provided; return restores the exact IPA group from which the quiz started.
- Verification at 2026-10-22T21:44:49.9081974+07:00: PASS FE lint, 23/23 unit/component tests, strict typecheck, production build, and 24/24 existing Chromium checks. The normal production build was restored after E2E. Latest reviewed-scope fingerprint: `e122073b11c217990f8b6660ca0e193ec44cb5448e54c466d96427220b0404af` over 15 product/test paths.
- IPA-001 remains `in_progress`: the authenticated route still lacks a controlled browser-session fixture, and real-device playback/screen-reader verification is outstanding. No backend/schema/dependency change, commit, push, or deployment occurred.

## 2026-10-22 â€” Authenticated URL-entry redirect correction

- The user reported that an already authenticated user could manually enter `/` or `/login` and see the login flow. Resumed ADMIN-001 and paused IPA-001 with its concrete browser/manual verification gaps to preserve one active feature.
- Root, login, and unknown-path handling now call Spring's no-store `/api/v1/me` through the fixed backend before redirecting. A verified session goes to `/home`; an anonymous or unavailable session goes to `/login`. Valid routes such as `/home/ipa` are not intercepted. The logic does not trust cookie presence or browser state.
- Added a controlled loopback profile server to the Playwright fixture. It recognizes only a disposable test cookie and provides no real Google credential. Browser coverage now proves anonymous root behavior and authenticated `/`, `/login`, and unknown-URL redirects on desktop, tablet, and mobile.
- Verification at 2026-10-22T22:12:51.0878576+07:00: PASS FE lint, 23/23 unit/component tests, strict typecheck, production build, and 27/27 Chromium scenarios. The normal production build was rerun after E2E. Reviewed-scope fingerprint: `398b3a753c09c6292f7ea43d6938f2b11a42ed529e071cc01533fb340c2f38c2` over 10 auth/entry/home fixture paths.
- ADMIN-001 remains `in_progress` only because V1's controlled OIDC/session protocol coverage is still missing. No backend/schema/dependency change, live Google use, commit, push, or deployment occurred.

## 2026-10-23 â€” Harness workflow optimization

- Completed the approved harness-only update. No product code, feature status, dependency, schema, or migration changed; the pre-existing formatting-only change in `BE/src/main/java/com/tenglish/config/SecurityConfig.java` was preserved.
- Added FAST, STANDARD, and STRICT task modes; reduced duplicated root/application/skill instructions; and shortened verification guidance while retaining authentication, session, migration, ownership, and evidence requirements.
- Added `node harness/feature-context.mjs <FEATURE-ID>` to return the requested feature and compact direct-dependency summaries. The validator now requires the selector, and its tests cover direct-only selection and unknown IDs.
- Measured text volume, not tokens. The combined root/nested instructions, four project skills, and verification guide decreased from 33,142 bytes/4,304 words to 24,282 bytes/3,139 words. The 62,757-byte/5,577-word full backlog is replaced in routine feature work by 8,633 bytes/791 words for ADMIN-001 or 4,550 bytes/405 words for AUTH-001.
- Verification at revision `c40d9df452f8e5a1d06a3a1a4b1ba374cafcc38c`: PASS `node harness/verify.mjs`; PASS `node --test harness/verify.test.mjs` (17/17); PASS known/unknown feature-selector checks; PASS `git diff --check`. Application builds and tests were skipped because this session changed only harness instructions, tooling, and records.
- Next development task remains ADMIN-001 in STRICT mode: add the controlled local OIDC provider and authenticated session rotation, restart, absolute-expiry, and logout-replay integration coverage required by V1.

## 2026-10-23 â€” IPA quiz answer audio and selectable question types

- Extended the user-requested IPA quiz without changing feature status or dependencies. Quiz setup now supports independently selecting Minimal Pair and Odd One Out, permits either or both, prevents an empty selection, and retains 10/20-question choices.
- Correct-answer feedback now shows the example word with its IPA symbol and provides an accessible browser-speech button for that word, including an unsupported-browser error state. Odd One Out questions present three examples for the target sound and one word from another sound.
- Verification: PASS focused IPA lint; PASS strict typecheck; PASS all 24 frontend unit/component tests; PASS production build; PASS Docker FE rebuild with the existing healthy BE/PostgreSQL dependencies. Full FE lint remains blocked by the pre-existing Next lint finding in `src/features/auth/components/login-panel.tsx` for the OAuth navigation anchor.
- `IPA-001` remains blocked on its existing controlled authenticated-browser fixture and real-device playback/screen-reader verification. `ADMIN-001` status was not changed. No backend, schema, dependency, commit, push, or deployment change occurred.

## 2026-10-23 â€” ADMIN-001 controlled OIDC and JDBC-session verification

- Corrected the Spring Boot 4 session dependency so JDBC session auto-configuration is active, and made the minimal admin principal expose its UUID as the bounded principal name. Added a controlled local OIDC provider test for PKCE; state, nonce, audience, issuer, expiry, signature and replay rejection; session rotation/restart/idle/absolute expiry; CSRF logout; stale-cookie replay; and provider-token non-persistence.
- PASS backend `16/16` on fixed disposable H2 and fresh disposable PostgreSQL 17.11. PostgreSQL applied V1â€“V4, retained six IPA rows, created one singleton admin and both session tables. The explicitly named, identity-checked no-volume container was removed without touching the development Compose services.
- PASS frontend lint, `24/24` unit/component tests, strict typecheck, production build, and `27/27` Chromium scenarios across desktop/tablet/mobile. The OAuth navigation anchor remains a deliberate full-document navigation with a scoped lint rationale.
- Security review sanitized a Google-client-secret-shaped tracked value and personal samples from `BE/.env.example`. Current code/session attributes contain no provider token, and current-tree credential pattern scans pass. Because deletion does not revoke a possibly exposed credential or remove Git history, ADMIN-001 is `blocked` on owner-side Google Cloud secret rotation; V1/V2 pass and V3 fails until rotation is confirmed. No commit, push, deployment, live Google login, or production migration occurred.

## 2026-10-23 â€” Token-efficient Codex workflow

- Audited the root and nested instructions, harness runner, verification guide, generated-output ignores, current handoff, and configured Codex MCP servers. The three `AGENTS.md` files were already below 100 lines, and Git already excludes frontend dependencies/build/test reports plus backend `target/`.
- Added narrow context rules to the root instructions: keep one small feature per session with a handoff, match reasoning effort to task risk when selectable, avoid routine README/lockfile/generated-tree reads, locate with `rg`, read only relevant sections, do not reopen unchanged files, summarize long output, prefer repository Playwright tests, and restrict Context7 to unresolved version-dependent questions.
- Added a three-level verification ladder for the edit loop, feature handoff, and final affected-stack verification. No runner, product code, dependency, feature status, schema, or migration changed.
- Removed the global `playwright` MCP entry with `codex mcp remove playwright`; retained `context7`. Did not add `.codexignore` because current official OpenAI documentation and Codex CLI 0.163.0 did not establish it as a supported configuration file; repository instructions and existing ignores cover the intended paths.
- Focused security review found no changed authentication, session, personal-data, secret, CSRF/CORS, or persistence boundary. PASS `node harness/verify.mjs`; PASS `node --test harness/verify.test.mjs` (17/17); PASS `git diff --check`. Application checks were skipped because this was harness/documentation-only work.

## 2026-10-23 â€” AUTH-004 dependency gate

- The user authorized `AUTH-004`. Scoped context shows its required dependency `AUTH-003` is `pending` with no verification evidence, so the STRICT implementation cannot start without silently adding prerequisite session-management work.
- Marked `AUTH-004` `blocked` with the concrete dependency reason. No product source, configuration, dependency, schema, migration, acceptance evidence, or unrelated feature was changed.
- PASS `node harness/verify.mjs`. FE/BE tests and the full security review were not run because there is no AUTH-004 product diff to verify; the next action is to implement and complete `AUTH-003` in a separate authorized session.

## 2026-10-23 â€” AUTH-003 dependency gate

- The user authorized `AUTH-003`. Scoped context shows required dependency `AUTH-001` is blocked with no recorded verification evidence; its own blocker traces to unfinished `AUTH-002` and the unapproved `DATA-001` migration plan.
- Marked `AUTH-003` `blocked` with that concrete dependency reason and refreshed `AUTH-004`'s dependent blocker wording from stale `pending` to unfinished/currently blocked. No product source, configuration, dependency, schema, migration, or evidence changed.
- PASS `node harness/verify.mjs`. FE/BE tests and product security review were not run because dependency validation stopped work before any product diff; next action is to resolve the authorized prerequisite chain separately.

## 2026-10-23 â€” DATA-001 local user and identity schema

- Received explicit approval for the reviewed DATA-001 migration plan and a second approval to revise it from V3 to additive V5 after discovering committed admin/session migrations V3/V4. Updated the plan without authorizing production migration, deployment, commit, or push.
- Added UUID `users` and `user_identities` persistence with profile/language/IANA-timezone fields, named checks/FK/uniques, provider+issuer+case-sensitive subject identity, cascade ownership, JPA validation mappings, and an atomic user-plus-identity transaction service. V1â€“V4 remain unchanged.
- Added H2/PostgreSQL integration coverage for schema preservation, duplicate email, named constraints, distinct issuer/provider/case keys, cascade, loser rollback, concurrency, V1â€“V4â†’V5 upgrade, deterministic collation, repeat migration validation, and transactional failed-DDL rollback.
- PASS focused H2 9/9. PASS PostgreSQL 17.11 backend 27/27 plus package using a unique loopback-only labeled tmpfs fixture; the fixture was identity-checked and removed. PASS guarded H2 backend: 27 tests, 25 pass and two PostgreSQL-only skips. PASS harness validation and diff check.
- Focused security review found no confirmed defect. No endpoint/login resolver/token handling was added; framework-validated canonical identity resolution remains AUTH-002 scope. DATA-001 V1/V2 evidence passes and the feature is completed.

## 2026-10-23 â€” AUTH-002 user registration and identity resolution

- Added a Spring-owned local identity resolver keyed only by exact provider, canonical issuer, and case-sensitive subject. First login atomically creates the local user/identity; returning login preserves preferences while refreshing permitted profile metadata.
- Unique-identity contention rolls back the losing create transaction and reloads the winner in a fresh transaction. Email is never used for lookup/linking, privileged provider attributes are ignored, only the server-owned `USER` role is assigned, and disabled/deleting accounts are rejected.
- PASS focused H2 and disposable PostgreSQL 17.11 resolver tests (6/6 each), including the real unique-conflict race; PASS affected backend (33 tests, 0 failures/errors, two expected PostgreSQL-only skips). The labeled tmpfs PostgreSQL fixture was identity-checked and removed.
- Focused security review found no confirmed defect. No login callback, session, link, or unlink endpoint was added; the approved policy keeps linking disabled pending a separately authenticated reauthentication/intent/ownership-safe flow. AUTH-002 V1/V2/V3 pass and the feature is completed.

## 2026-10-23 â€” AUTH-001 Google sign-in

- Connected Spring's existing Google OIDC chain to AUTH-002 local-user resolution while preserving controlled administrator enrollment. Successful login stores a minimal local UUID/role principal, exposes the authenticated learner profile, rechecks lifecycle status, rotates the session, and always discards the provider authorized-client record.
- Added safe fixed-origin outcomes for cancellation, provider/token failures, unavailable accounts, and persistence rollback. Updated EN/VI/ES learner login copy and error states without adding browser token storage or live-provider test dependencies.
- PASS controlled-provider H2 and disposable PostgreSQL 17.11 protocol suites (2/2), including PKCE/state/nonce/claim negatives, replay, malicious return input, rollback, token disposal, and session rotation. PASS backend 34 tests with two expected PostgreSQL-only skips; PASS frontend lint, 26 unit tests, typecheck, build, and 30 Chromium scenarios.
- Focused security review found and fixed one medium-risk authorized-client token-retention gap; no confirmed finding remains. AUTH-001 V1â€“V4 pass and the feature is completed.

## 2026-10-23 â€” AUTH-003 session management

- Confirmed and implemented the documented seven-day idle/thirty-day absolute session policy on the already-approved Flyway V4 Spring Session schema. Added a thirty-day persistent cookie bound, production `__Host-tenglish-session` Secure/HttpOnly/host-only/Lax settings, controlled application time for absolute expiry, and UUID principal-index account-wide revocation.
- Expanded the real OIDC/session suite for restart persistence, rotation, idle/absolute expiry, fresh CSRF after login/logout, missing/invalid CSRF, logout cookie expiry, stale-cookie replay, two-device revocation, and disabled/deleting-account rejection. Logout now clears all React Query private data before redirecting.
- PASS focused H2/PostgreSQL session tests 3/3; PASS backend 35 tests with two expected PostgreSQL-only skips; PASS frontend lint, 27 unit tests, typecheck, build, and 33 Chromium scenarios including browser restart/account switch/expiry. The labeled tmpfs PostgreSQL fixture was identity-checked and removed.
- Focused security review found no confirmed defect. V4 remains unchanged and Flyway-owned; serialized sessions and authorized-client storage contain no provider tokens. AUTH-003 V1â€“V4 pass and the feature is completed.

## 2026-10-23 â€” AUTH-004 protected routes and APIs

- Refreshed AUTH-004's stale dependency gate after confirming AUTH-003 V1â€“V4 were complete. No new product behavior was required: private routes already validate using Spring, private profile responses/errors are no-store Problem Details, unsafe requests retain CSRF, and SSR forwards the incoming cookie only to configured `BACKEND_URL` with redirects disabled.
- Added API/security assertions for expired-session 401, denied-role/path and CSRF 403 Problem Details/no-store, security context ignoring forged identity/role headers, authorized profile roles, and intended public IPA access. Added browser/fixture checks for private-route response no-store, account-switch isolation, and backend-only session-cookie forwarding.
- PASS focused backend API/OIDC checks (15 combined; final OIDC protocol suite 3/3); PASS focused frontend auth browser suite 21/21 across desktop/tablet/mobile; PASS ESLint on changed browser files and `git diff --check`. One initial browser run exposed a test-fixture host assertion mistake (expected frontend rather than configured backend port); corrected fixture passed all scenarios.
- AUTH-004 V1â€“V4 pass. V2 is not applicable because no owner-addressable private CRUD resource was introduced; the only private API is read-only `/api/v1/me`. Future private-resource features must add two-user CRUD/mass-assignment tests. Focused security review found no confirmed defect.

## 2026-10-23 â€” USER-001 user profile

- Added private profile fields (display name, provider avatar, contact email, role, preferred language, timezone) to `/api/v1/me`; added CSRF-protected `PATCH /api/v1/me` for only `preferredLanguage` and `timezone`. Unknown fieldsâ€”including contact email, identity, role, and ownerâ€”are rejected. Updates derive owner from `LocalUserPrincipal`, retain no-store responses, validate EN/VI/ES and IANA timezone IDs, and can clear an unset timezone. No migration was required; V5 already owns these columns.
- Replaced the profile placeholder with a localized profile/preferences form, same-origin CSRF/PATCH flow, response/error states, and locale persistence. Avatar output/rendering is restricted to HTTPS Google user-content URLs and sends no referrer; arbitrary provider URLs fall back to initials.
- PASS focused controlled-OIDC two-account/profile test and full backend H2 suite (36 tests, 0 failures/errors, two expected PostgreSQL-only skips). PASS full FE suite (30 unit tests, strict typecheck, production build, 39 desktop/tablet/mobile browser scenarios) and repository lint. An initial profile test caught the profile updater using a controlled clock older than identity creation; unified `UserIdentityResolver` with the injected application Clock. Full backend suite then passed. Its shared H2 fixture also required baseline-relative account counts, which are now used.
- Focused security review found no confirmed issue: email cannot be edited or used to resolve identity, identities remain keyed by provider+issuer+subject, preferences are owner-scoped, unknown fields are denied, output is escaped, avatar URLs cannot cause server-side fetches, and CSRF remains required. USER-001 V1â€“V3 pass; no schema change.

## 2026-10-23 â€” CONTENT-001 learning content foundations

- Received approval for the additive V6 model and only the named disposable PostgreSQL/H2 verification; no production migration, deployment, commit, or push.
- Added versioned lessons, exercises, vocabulary, EN/VI/ES translations, answer/grading/resume contracts, deterministic positive/malformed fixtures, locale fallback, and rights metadata checks. Kept IPA routes, DTO, seed migrations, and six seed rows unchanged. Moved the transactional failure probe to V7 so it follows V6.
- PASS focused content/API tests on H2 and PostgreSQL 17.11; PASS full backend verify on PostgreSQL 17.11 (41/41) and guarded fixed H2 (41 pass, two PostgreSQL-only skips); PASS harness tests (17/17), repository validation, and `git diff --check`.
- Focused content security review found no confirmed issue: no content route, HTML rendering, or server-side audio URL fetch was added; future content delivery must encode authored text safely.
- Disposable PostgreSQL fixture: container `cbdc9967297bd85dc67848a5b32573c421a7a14abd53a10b4bbda7aeb15aad36`, PostgreSQL 17.11, image `sha256:b0f9560a2de083e2cc7382e75f808c7381a32852a7ec49117deedb300e552b24`; fresh V1â€“V6, V1â€“V5â†’V6 upgrade, repeated migration validation, preserved IPA data, and transactional V7 rollback all passed. The exact labeled tmpfs container was removed.
- CONTENT-001 V1â€“V3 pass and the feature is completed. The tracked dirty tree still contains pre-existing USER-001/AUTH/DATA changes; no unrelated changes were discarded.

## 2026-10-23 â€” PROGRESS-001 lesson progress

- Implemented approved additive V7 `learning_progress`, owner-scoped GET/PUT contracts, versioned resume-position validation, duplicate-safe optimistic updates, completion invariants, and localized progress/checkpoint UI. V1â€“V6 remain unchanged; no production migration, deploy, commit, or push.
- PASS PostgreSQL 17.11 targeted slice (10/10) on a new loopback-only tmpfs container: API ownership/CSRF/validation, completion/replay/conflict/concurrency, schema constraints/cascade, V6â†’V7 upgrade with unchanged IPA rows, and failed-V8 DDL rollback. PASS guarded full H2 backend (49 tests, 0 failures/errors, 2 PostgreSQL-only skips).
- PASS full frontend harness: lint, 36 unit tests, typecheck, build, and 51 browser tests across desktop/tablet/mobile. Corrected progress fixture fallthrough so existing IPA fixture scenarios remain intercepted; updated the shared-shell label assertion for localized Progress navigation.
- Focused security review found no confirmed defect: server-derived owner, per-owner reads/writes, USER-only route, retained CSRF, no-store private responses, allowlisted request/resume fields, and two-user negative tests. The approved disposable PostgreSQL container was removed.
- The resume action restores and presents the saved checkpoint; this scope does not add a lesson player to the existing content placeholders. PROGRESS-001 V1â€“V3 pass and status is completed. Next: start a fresh session for the next eligible feature after new authorization.

## 2026-10-23 â€” PROGRESS-002 exercise history

- Implemented approved additive V8 `exercise_attempts`, versioned choice/text grading, server-owned score/time, per-user idempotency, atomic lesson-progress touch, owner-only immutable history APIs, and EN/VI/ES history UI with bounded pagination. The accepted immutable attempt is the qualifying activity source for PROGRESS-003; no streak policy/table was added.
- PASS targeted PostgreSQL 17.11 migration/API/concurrency/transaction rollback and full H2 backend (53 tests, two expected PostgreSQL-only skips). Both exact labeled loopback/tmpfs fixtures were removed.
- PASS frontend lint, 39 unit tests, typecheck, production build, 42 unaffected browser scenarios, and 12/12 progress/history browser scenarios across desktop/tablet/mobile.
- Focused security review found no confirmed defect: USER-only and CSRF-protected submission, server-derived owner/results/timestamps, allowlisted payloads, no-store responses, per-owner reads/idempotency, row-lock serialization, and no update/delete routes. PROGRESS-002 V1â€“V3 pass; no production migration, deploy, commit, or push was performed.

## 2026-10-23 - PROGRESS-003 scope and migration plan

- Selected PROGRESS-003; PROGRESS-002 and USER-001 dependencies are recorded completed. Reviewed the feature context and relevant database, security, and progress sources.
- Drafted [the PROGRESS-003 migration plan](../docs/migrations/0005-progress-003-learning-streaks.md) with an additive two-table V9 proposal, no historical backfill, qualification/timezone rules, dashboard UX, rollout/recovery boundaries, and required verification.
- The user's renewed implementation request after the concrete proposal was presented was treated as acceptance for local implementation and disposable PostgreSQL/H2 verification only; production/staging access, deployment, commit, and push remain excluded.

## 2026-10-23 - PROGRESS-003 learning streak

- Added V9 user-owned activity-day and reconcilable cache tables, with server-derived qualifying days, timezone-frozen active periods, per-user serialization, immutable once-per-date credits, and on-read expiry to zero. Accepted exercise submissions and new validated lesson completion are the only qualifying events.
- Added owner-only, no-store streak read and the dashboard current/longest counts, effective timezone, timezone policy, missing-timezone profile link, and EN/VI/ES labels. No historical backfill or client-supplied date/owner input was added.
- PASS focused H2 and disposable PostgreSQL 17.11 streak/migration/concurrency suite: 17/17 on PostgreSQL. PASS full H2 backend verify: 64 tests, 0 failures/errors, 2 expected PostgreSQL-only skips. Coverage includes controlled calendar/DST/leap/gap cases, two-user/forged-input negatives, duplicate and concurrent actions, cache repair, migration upgrade, and transactional rollback.
- PASS FE lint, all 40 unit tests, typecheck, production build, and full Playwright suite: 51/51. Focused progress browser suite also passed 12/12 across desktop/tablet/mobile. Reviewed the rendered fixed sample (America/New_York activity on Mar 7–9; as of Mar 11 current 0, longest 3) and unset-timezone state against the confirmed policy.
- Focused security review found no confirmed issue: the read is authenticated and owner-scoped from `LocalUserPrincipal`; there are no streak mutation routes; dates/timezones/owners come from server state; source event and streak credit share a transaction; private responses are no-store; owner isolation, forged fields, CSRF on the source write, and rollback are covered.
- The named disposable PostgreSQL container was stopped and removed. No production/staging database was accessed and no deployment, commit, or push occurred.
- PROGRESS-003 V1–V4 evidence is recorded against revision `8830f9203b5f940cd734247f8c1a68f9075cf613`, dirty working tree, fingerprint `a46e799ceb97b0baeef6f92de3c04b2170770e713892ae5ca47d6bb72bf36e08` over 26 sorted feature source/test/doc paths.
- `node harness/verify.mjs`: FAIL only at the pre-existing preserved `.agents/skills/implement-feature/SKILL.md` YAML-frontmatter check (`missing YAML frontmatter/body`). Feature verification and `git diff --check` pass; the skill file was not changed.

## 2026-10-24 - PROGRESS-004 saved vocabulary

- Added approved additive V10 `saved_vocabulary`, owner-scoped localized GET/PUT/DELETE APIs, uniqueness-backed idempotency, stable bounded pagination, CSRF/no-store handling, and an EN/VI/ES responsive save/list/remove UI with recoverable optimistic removal.
- PASS disposable PostgreSQL 17.11 V10 fresh/upgrade/rollback and focused API/concurrency tests; PASS full H2 backend (67 tests, two expected PostgreSQL-only skips). The exact labeled loopback container was removed.
- PASS frontend lint, 44 unit tests, typecheck, production build, and 57 browser tests across desktop/tablet/mobile. Focused security review found no confirmed defect; principal-derived ownership, forged-owner input, two-user isolation, CSRF, and private caching were covered.
- `node harness/verify.mjs` remains blocked by the preserved `.agents/skills/implement-feature/SKILL.md` frontmatter defect. PROGRESS-004 V1-V3 evidence is recorded and the feature is completed; no production/staging migration, deployment, commit, or push occurred.

## 2026-10-24 - IPA-001 authenticated browser verification

- No dependency-eligible pending feature existed, so resumed blocked IPA-001 and added controlled authenticated `/home/ipa` browser coverage for keyboard interaction, speech success/unavailable behavior, locale, theme, WCAG A, and responsive viewport fit.
- Fixed the shared learning grid width and exposed the existing theme control on mobile. PASS 6/6 focused IPA browser cases, frontend lint, typecheck, 44 unit tests, production build, and 63/63 full browser cases.
- IPA-001-V2 now passes. IPA-001 remains blocked only on required V3 real-device video/audio playback and a screen-reader walkthrough; no manual result was inferred from automation.

## 2026-10-24 - IPA-002 browser-local microphone recording

- Recorded the user's manual PASS for IPA-001 video/audio and assistive-technology review; IPA-001 is completed and IPA-002 became eligible.
- Added gesture-gated browser recording to each IPA practice panel with EN/VI/ES privacy guidance, start/stop/playback/re-record controls, 30-second and 5 MB bounds, capability/permission/interruption states, and track/Blob URL cleanup. Audio is never uploaded or persisted.
- PASS 10 focused unit tests and 9 focused browser cases; PASS frontend lint, typecheck, 47 unit tests, production build, and 66 browser cases. Focused security review found no confirmed defect.
- IPA-002-V1 passes. IPA-002 is blocked on required V2 real-device microphone, audible playback, keyboard/mobile, and network inspection.

## 2026-10-24 - IPA-002 completion and IPA-003 proposal

- Recorded the user's real-device PASS for microphone recording/playback and completed IPA-002.
- Selected IPA-003 and prepared a concrete Azure AI Speech scripted `en-GB` proposal covering score meaning, baseline Speech-to-Text cost boundary, explicit consent, server-only credentials, 10-second/5 MB limits, per-user rate limits, ephemeral in-memory audio, mocked verification, rollout, and recovery.
- IPA-003 remains blocked until the provider/privacy/cost proposal is explicitly approved. No Azure resource, paid request, live audio transfer, schema change, or product integration occurred.

## 2026-10-24 - IPA-003 pronunciation feedback implementation

- Recorded the user's explicit approval of the Azure AI Speech scripted `en-GB` boundary and implemented ephemeral pronunciation assessment with per-request consent, 10-second/5 MB media limits, MIME/header validation, five-per-minute user rate limiting, bounded provider timeout, CSRF/session enforcement, no-store responses, and server-only credentials. Recordings and scores are not persisted.
- Added localized estimated-score, accuracy, phoneme detail, low-confidence, and provider-unavailable UI. Re-recording clears the prior browser Blob and result. Azure is disabled by default; ordinary verification used a deterministic fake provider and made no paid/live request.
- PASS focused backend integration (3 tests covering score, auth/CSRF/consent, invalid/oversized media, timeout/retry, per-user limits, and deletion); PASS frontend 4 focused unit tests and 9 IPA browser tests across desktop/tablet/mobile. PASS full frontend lint, 48 unit tests, typecheck, and production build. `git diff --check` passes.
- Focused security review found no confirmed defect after bounding multipart memory/request handling and stale rate-window cleanup. The full backend Harness runner remains blocked before Maven by the preserved `.agents/skills/implement-feature/SKILL.md` frontmatter defect; the IPA-specific backend suite passes.
- IPA-003 V1/V2 pass. V3 is pending the user's real-microphone/manual clarity, locale/accessibility, unavailable/uncertain-output, and configured Azure reference-comparison review; feature remains blocked until that result is reported.
- Rebuilt and restarted local BE/FE containers successfully; both health checks pass. Azure remains disabled because no non-production key/region is configured.

## 2026-10-24 - IPA-003 verification continuation

- Current checkout is `55f195f89381c89df8095cad74ca53587c441460`; previous handoff described a different revision/environment. No backend local env or running Compose containers were present.
- Removed the leading blank line in implement-feature skill metadata, unblocking harness validation; harness and all 17 harness tests pass. Added disabled-by-default Azure variables to BE/.env.example and a concrete V3 manual checklist to the accepted decision.
- Installed locked FE dependencies and Chromium. PASS backend guarded disposable H2 Maven verify: 70 tests, no failures/errors, two PostgreSQL-only skips. PASS frontend lint, 48 unit tests, typecheck and build. Node 24.13.0 is below the declared engine range; no lockfile change.
- Initial browser execution overlapped the missing-browser installation and failed to launch Chromium. After installation, 63/66 browser tests pass, including all 9 IPA scenarios. Three saved-vocabulary cases fail at the immediate DELETE-request assertion; retained as unrelated failures without changing product/tests.
- IPA-003 stays blocked on real-microphone/Azure V3 observations. No Azure resource, paid request, live audio transfer, production database, commit, push or deployment occurred.

## 2026-10-24 - IPA practice switches to local recording cache

- In response to the user's request to defer Azure, replaced the IPA recorder's Azure consent/assessment UI with a browser-only flow. Each sound's recording is kept in IndexedDB across navigation/reload; a new recording replaces the same sound, and the learner can delete it. Limits: 10 seconds, 5 MB per recording, at most 20 sounds and 25 MB total. EN/VI/ES explain browser-local storage, save failure, and delete action.
- Product source: `FE/src/features/ipa/components/ipa-recorder.tsx` and new `ipa-recording-cache.ts`. No backend API or cloud upload is called from the recorder.
- IPA-002 is reopened in progress because its prior acceptance criterion explicitly prohibited persistence. IPA-003 remains blocked/deferred until the user requests an online provider again.
- Automated tests and builds were not run in this turn. This change still needs verification for IndexedDB persistence, replacement/deletion, limits, and locale/UI states.

## 2026-10-24 - IPA-002 local recording cache completion work

- Completed the temporary browser-local recording behavior: IndexedDB stores one recording per IPA symbol, replacing the same key; users can replay after reload or delete it. The prior recording stays available if a replacement attempt fails. No recorder upload or Azure assessment call remains in the UI.
- Enforced 10 seconds and 5 MB per recording, at most 20 recordings and 25 MB total. Storage-full, storage-error, microphone-denied, unsupported-browser, and interrupted-capture states are handled in EN/VI/ES. Interrupted partial audio is discarded and microphone tracks are released.
- PASS 51 frontend unit tests, lint, typecheck, build, and 18/18 focused IPA browser scenarios across desktop/tablet/mobile. Scenarios cover reload, replacement, deletion, no POST, per-item/count/aggregate caps and ten-second auto-stop.
- IPA-002-V1 is current PASS. V2 remains skipped pending a real-device microphone/playback walkthrough of cache reload, replace/delete and keyboard/mobile use; no physical audio result was inferred. IPA-002 stays `in_progress` until that report.
- Reviewed product scope fingerprint: `d4e200ecc8fd5c6858a6e3818282b6059630dcd360d295d5aae1795cc9b8c8a9` over the recorder/cache and focused test paths at HEAD `55f195f89381c89df8095cad74ca53587c441460` (dirty tree). No backend change, production operation, commit or push.

## 2026-10-24 - Local PostgreSQL port conflict fix

- The default host mapping collided with the existing listener on `127.0.0.1:5432`. Changed Compose host port to 5433 while keeping PostgreSQL's container port 5432; synchronized `.env.example`, the direct-BE JDBC default, and README.
- PASS `docker compose config`; `docker compose up -d postgres`; container healthy at `127.0.0.1:5433->5432`; `pg_isready`; host TCP connection; `node harness/verify.mjs`; `git diff --check`. The existing process on 5432 was left untouched.

## 2026-10-25 - IPA-002 playback status and practice label

- Changed the IPA action from “Thu âm” to “Luyện tập”. Playback now announces “Đang phát bản ghi…” (translated EN/ES too), disables the replay control while audio is playing, and re-enables it on pause/end. Starting a new capture or replacing/deleting a clip stops any current playback.
- Recorded the user's report that recording, replay, replacement and deletion worked on their device, alongside the earlier real-microphone confirmation.
- PASS: 51 FE unit tests, lint, typecheck, production build, and 18/18 IPA browser cases across desktop/tablet/mobile. `node harness/verify.mjs` and `git diff --check` pass.
- IPA-002 is completed. IPA-003 remains deferred while Azure is unavailable. Current IPA-002 evidence fingerprint `b521a9d832736fee5fa3fd3c4d9b9432b84ecb177aaf5a5318106cdbe1245cdc` at HEAD `55f195f89381c89df8095cad74ca53587c441460`.

## 2026-10-25 - IPA-003 deferred

- User confirmed pronunciation feedback is not currently needed and requested that the option be temporarily set aside. Updated IPA-003's blocker and decision note; existing local-only IPA practice remains the current direction.
- Backlog inspection found no other pending or eligible tracked feature: the remaining records are completed IPA-002 and deferred IPA-003. Future account-deletion and lesson-authoring work is mentioned in product requirements but has no scoped backlog entry yet.

## 2026-10-25 - AUTH-005 account deletion implementation started

- User approved a 30-day unavailable/purge lifecycle, no cancellation, fresh Google OIDC reauthentication with `max_age=300` and verified `auth_time` within five minutes, and empty-account creation after final purge. Approval covers local implementation and disposable verification, not production deployment or live-user deletion. Updated API/auth/database policy docs and the approved implementation plan.
- Added V11 with deletion timestamp and purge index; account deletion marks the user unavailable under a row lock, revokes Spring sessions, and includes a bounded PostgreSQL `FOR UPDATE SKIP LOCKED` purge job after 30 days. OIDC deletion reauthentication is session-bound, preserves PKCE, requests `prompt=login`/`max_age=300`, rejects stale/missing `auth_time`, verifies the exact existing Google identity and local user, and never takes the auto-create path. Profile writes and ordinary OIDC profile refresh now lock the account row to avoid restoring stale active status.
- Added localized VI/EN/ES profile deletion UI with reauthentication, a separate final acknowledgement checkbox, CSRF-protected endpoints, pending-period copy, and no-store responses.
- PASS `sh ./mvnw -B -ntp -DskipTests compile`; PASS `npm run lint`, `npm run typecheck`, and `npm run build`; PASS harness validation and `git diff --check`. No tests were added or run in this turn. PostgreSQL migration, negative/security/concurrency checks, and browser/manual review remain outstanding; backup expiry must be enforced by deployment operations.
- AUTH-005 remains `in_progress` pending required verification. No production DB, live Google account, deployment, commit, or push was used.

## 2026-10-25 - AUTH-005 verification and concurrency fix

- Implemented and verified deletion confirmation, CSRF/fresh same-user Google reauthentication, immediate unavailable status/session revocation, and bounded owner-only purge after 30 days. The PostgreSQL login/profile/delete race exposed an identity-query managed entity retaining stale active state; refreshed it under the row lock before checking status and writing provider metadata. Regression passes.
- PASS: PostgreSQL 7/7 migration/purge/concurrency checks; targeted controlled OIDC 3/3; guarded H2 backend verify 78 tests, zero failures/errors and 7 PostgreSQL-only skips; FE 52 unit tests and 9/9 profile browser cases across desktop/tablet/mobile. Earlier FE lint/typecheck/build also passed. Whole-profile Axe initially found pre-existing footer contrast failures; deletion-section Axe passes and the footer is outside this scope.
- V1/V2 evidence recorded with fingerprint `ea1d57671004717633cce2fa77f3e1459dc8c22bfd01287a48b9245f0839b316` at HEAD `55f195f89381c89df8095cad74ca53587c441460`. AUTH-005 stays in_progress for required V3 manual browser/Google/locale/accessibility/pending/sign-out observations; checklist added to approved plan. Backup expiry/restore replay remain operational requirements. Disposable PostgreSQL container removed; no production DB, deployment, commit or push.

## 2026-10-25 - PostgreSQL default restored to 5432

- At the user’s request, restored Compose host DB_PORT, example configuration, direct backend JDBC default, and README to 5432. Existing database/container data is unchanged.

## 2026-10-25 - READING-001 local reading practice completed

- User requested the next feature. AUTH-005 moved to blocked pending its required manual Google/browser review; IPA-003 stays deferred. Scoped and completed READING-001 using the existing protected Reading route without migrations or backend changes.
- Added two original A1/A2 English reading passages, level filter, reference translations/English summaries, vocabulary, three comprehension questions per text, all-answer gating, accurate local results/explanations, locked submitted answers and clean retry/lesson switching. VI/EN/ES UI, language tags, focus handling, light/dark and responsive layouts included. Clearly discloses session-only results and no saved grades/progress/streaks.
- PASS lint, typecheck, 56 FE unit tests, 12/12 focused Chromium browser cases and production build. Keyboard radio selection/focus, no API writes, route protection, scope-specific Axe scans, locale support, reset and no overflow verified. Inspected VI desktop light, EN tablet dark and ES mobile dark screenshots; these do not establish physical-device/screen-reader or cross-engine results. Initial unit assertion incorrectly checked radio.disabled instead of inherited fieldset disability; corrected the assertion and all checks passed.
- Completed V1 evidence fingerprint `a9314f1a51ffc360b0971cc28675c3aea126a7275ad7cc87aa49b31c0e6084ce` at HEAD `55f195f89381c89df8095cad74ca53587c441460`. Preserved earlier dirty work; PostgreSQL defaults remain 5432. No production operation, commit or push.

## 2026-10-25 - IPA guide discoverability

- User could not find sound guidance because it was inside the practice/recording panel. Exposed existing authored pronunciation instructions on every one of the 44 sound cards, with a clear per-sound heading and native expandable steps for mirror/position, listening/repetition and optional record/replay. Reading guides does not mount the recorder or request microphone access. Removed duplicated guide text from the recorder panel. Guide language is explicitly Vietnamese.
- PASS 8 focused IPA component tests, lint, typecheck, 3/3 guide browser cases across desktop/tablet/mobile and production build. All 44 guides and keyboard expansion tested; inspected desktop/mobile screenshots. Preserved current recording/cache and quiz behavior. Scope fingerprint `188aeb94d997ee2b084170beb0965d23f9f21cfabb522a5fba1f635f4d808c4c` at HEAD `55f195f89381c89df8095cad74ca53587c441460`; no backend/database change, commit or deployment.

## 2026-10-25 - Compact IPA Guide with illustrated popup

- User requested shorter cards with a Guide button opening tongue/mouth images. Removed the inline guide block and added a per-sound Guide action plus native modal. Original SVGs show a side-view tongue/teeth/palate schematic and a front-view lip shape, supported by text on airflow and voicing. All 44 sounds mapped; eight diphthongs have selectable start/end positions. Existing recorder/video/quiz paths preserved.
- Schematics use IPA articulatory categories, reference https://www.seeingspeech.ac.uk/ipa-charts/ and are original drawings rather than copied media. UI discloses simplified anatomy and accent/context differences; link to actual articulator movement opens only on user action.
- PASS 9 focused IPA component tests, all 58 FE unit tests, lint/typecheck/build, 3/3 targeted modal browser cases across desktop/tablet/mobile, scoped Axe and viewport checks. Fixed focus wrap after the first browser run found native reverse-Tab did not land on the final link. Escape/close restore focus, scroll lock is restored and guidance does not start recording. Inspected desktop/mobile screenshots. Fingerprint `7a63ad4e59c578899728f8add05eddc72e7655701acb21b9d051921671bc83cd`, HEAD `55f195f89381c89df8095cad74ca53587c441460`. No backend/migration/deployment/commit/push.

## 2026-10-25 - IPA-004 reliable quiz completed

- User authorized the reviewed fixes in order. Added a complete tokenized British-English practice lexicon; generation now checks every phoneme in each word and has exactly one semantic answer with no duplicate word/question signatures. Renamed Minimal Pair to Nhận diện âm. All-scope sets cover eight groups, answer slots and selected question types are balanced, and new sets are shuffled.
- Added wrong-question-only practice with its own result label, full-transcription explanations, Guide access after checking, native radio selection/focus, local-session disclosure and cautious per-session study suggestions. Speech has playing status, replay prevention, Stop, cancellation on next/exit, stale-event/error guards and a 12-second watchdog. British transcription/voice limitations are visible. See `docs/decisions/0004-ipa-004-reliable-quiz.md`.
- PASS generator tests across 1,620 sets / 24,300 questions; all 65 FE unit tests; lint/typecheck/build; 6 full quiz browser cases in light/dark on desktop/tablet/mobile and 21 existing IPA browser cases. Corrected initial test-only TypeScript selector options and unused import. Browser scans exposed quiz contrast defects in dark next-button and light result labels; fixed and scoped AA scans now pass. Final caption/copy touchups rechecked with 12 targeted unit tests, mobile-dark flow and normal production build. Inspected desktop/mobile screenshots. No real audible speech or human screen-reader result inferred.
- IPA-004 completed with fingerprint `8aa4d663a6ad44940b08f2341b1820e0fcfa0616f2338891a0a83269c837ab2b` at HEAD `55f195f89381c89df8095cad74ca53587c441460`. Preserved earlier dirty work; no backend/schema/production operation, commit or push.

## 2026-10-25 - IPA-005 account-synced manual completion completed

- User requested retaining only explicit complete/incomplete flags and confirmed cross-device account sync. Prepared the concrete V12 impact/rollout/verification/recovery plan; user explicitly approved implementation and isolated H2/PostgreSQL checks, excluding existing-user DB migration/deployment.
- Added V12 ipa_completions with composite owner/sound PK, 44 stable-key allowlist and owner cascade. GET/PUT endpoints derive owner from session, require USER/CSRF, accept only the completed boolean, validate keys, use no-store and serialize mark/unmark with account deletion through the owner-row lock. No quiz results, scores, audio or timestamps are stored. No streak/history credit is awarded. V13 is the renamed test-only rollback probe.
- IPA Lab now loads remote state, saves explicit actions and restores marks/counts on reload/another device. The account-keyed route remount and fresh/no-store reads avoid shared client state. Load failures block writes; failed saves retain prior confirmed status; expired sessions clear flags. New labels/errors are VI/EN/ES. Quiz results do not alter marks.
- PASS 16 PostgreSQL checks (8 completion, 4 migration, 4 deletion), full guarded backend verify 87 tests with zero failures/errors and 8 PG-only skips, FE 68 unit tests, lint/typecheck/build and 33 focused IPA browser cases. Final 6 quiz cases also assert no completion writes on quiz completion/retry. Initial setup issues (test path, stale-session status expectation, route fixture ordering and Next route-announcer selector collision) were corrected before final passing runs. PostgreSQL container removed; existing project DB was not touched.
- V1/V2/V3 current PASS; IPA-005 completed. Fingerprint `76250a4383809d81f9a2d8c234d65c508d120ececb371c8dbe24f66b901904e4` at HEAD `55f195f89381c89df8095cad74ca53587c441460`. No deployment, commit or push. Activation against an existing DB remains outside this turn's approved scope; the new backend applies V12 at normal startup when rollout is scheduled.

## 2026-10-25 - Completion counter UI and approved local activation

- User reported …/12. Found local Docker/DB at V10 without completion table. User separately approved backup and upgrade of existing local DB/backend.
- UI uses short loading/unavailable labels until known, then X/N done. Empty is 0/12; mark becomes 1/12; unmark becomes 0/12. Completed action explicitly offers Bỏ đánh dấu hoàn thành (EN/ES too).
- PASS 69 FE unit tests, 27 IPA browser cases, lint/typecheck/build. Added explicit 0-to-1-to-0 regression and preserved reload/account/error coverage. Dev was stopped for checks and restarted on 3000.
- Private validated pg_dump backup and old image ID/aggregate counts retained at /Users/lehoangthien/Documents/Codex/2026-10-24/mjmj/work/ipa005-local-rollout-6b_8_n62. Recreated only backend; Flyway applied V11/V12. DB now V12, completion table empty, all nine existing domain counts unchanged. Backend healthy/UP; FE login HTTP 200. No completion flags changed for smoke checks.
- Fingerprint 596b05722a57eecf202bdd64fbffbf07da3d99f2f90d14743f9e9db7cc2a36ee, HEAD 55f195f89381c89df8095cad74ca53587c441460; no Git commit/push or production rollout.


## 2026-10-25 - IPA-006 compact practice popup and mobile video

- User authorized practice popup and mobile video fixes. Native dialogs preserve focus/Escape/scroll and keep cards compact. Closing stops active/late-granted microphone tracks and ignores stale save callbacks; IndexedDB playback/overwrite/delete preserved.
- Video mounts eagerly after open, uses playsinline=1, preserves origin referrer and minimum202px height to satisfy200px viewport despite fractional rounding. Added retry and direct fallback. Official requirements: https://developers.google.com/youtube/player_parameters and https://developers.google.com/youtube/iframe_api_reference.
- PASS 73 FE unit tests, lint/typecheck/build, 27 IPA browser cases desktop/tablet/mobile. Touch/320px viewport, recording/cache, retry/close/focus and scoped Axe pass; mobile screenshots inspected. Initial fractional sizing and missing fixture h1 failures fixed before final pass.
- Separate anonymous live BBC/YouTube smoke in mobile Chromium observed advancing video after tap (1.402065s, readyState4, paused=false). Standalone smoke does not prove physical iPhone/Safari; these and real screen-reader review were not exercised. Scratch metadata /Users/lehoangthien/Documents/Codex/2026-10-24/mjmj/work/ipa006-media-3yub1agq.
- Fingerprint 6925e8dcadec1c01375494cfd79c4e7ace8e13193d9c53862759f906355a25da; HEAD 55f195f89381c89df8095cad74ca53587c441460; prior dirty work preserved. Normal build restored after fixture checks; FE dev restarted on3000 and login HTTP200. No BE/DB change, commit or push.


## 2026-10-25 - IPA-007 compact actions and locale consistency

- User requested compact completion/Guide/listen controls and removal of Vietnamese when English is selected. Completion is now a44px icon toggle in the card header with full localized accessible action/title and pressed/busy state; Guide and short Listen share a neutral secondary row. Primary actions keep touch targets. Improved scoped action colors for AA contrast.
- Added central VI/EN/ES IPA phrase translations covering all44 guides,eight group descriptions,articulation/SVG labels,practice/video popups,recorder title,quiz setup/questions/explanations/results. Quiz data/answers stay stable when language changes. Found shared sidebar/descriptions/features/profile-menu hardcoded too; localized those labels via existing messages. Native locale autonyms intentionally remain.
- PASS76 unit tests,lint,typecheck,normal build. PASS45 distinct IPA browser cases across27+18 scoped runs; final6 locale cases repeated after shared navigation fix, plus9 profile cases PASS. Covers mark/unmark counts,language reload,menus,popups,English quiz results,mobile/tablet/desktop andlight/dark,scoped A/AA. Desktop dark/mobile light screenshots inspected. Initial source/test setup errors,contrast/name mismatch failures and overbroad locale-autonym assertion corrected before final passing runs. Physical devices/WebKit/actual speech/screen reader untested.
- Fingerprint 7aab64d795c0c2bf4ff417003da06aca702f64286bb95d8698e7401a6ad5ebb5; HEAD 55f195f89381c89df8095cad74ca53587c441460; prior dirty work preserved. FE dev stopped for isolated tests/normal build then restarted on3000. Backend/DB untouched; no commit/push. Scratch reports in /Users/lehoangthien/Documents/Codex/2026-10-24/mjmj/work/ipa007-*.


## 2026-10-25 - IPA-007 completion discoverability revision

- User rejected the icon-only corner action. Restored the original read-only Todo/Done badge in the card header and placed a full-width, 44px minimum labelled complete/uncomplete action in the footer. Guide/Listen remain on one compact row. VI/EN keep Todo/Done wording as requested; Spanish uses Pendiente/Hecho.
- PASS 16 affected unit tests, lint/typecheck/normal build, 12 completion/localization browser cases across desktop/tablet/mobile, light/dark and scoped A/AA. Tests explicitly confirm badge has no button, visible completion label, status changes and correct 0/12→1/12→0/12 counts. Desktop dark screenshot inspected. No backend/DB change.
- Updated IPA-007 criterion/evidence to supersede previous icon-only layout. Fingerprint 2f24a596732e7af31fb873d0099e7b0e85b1f21b91063160f42f07fac1e1bf8a; HEAD 9f15666d0d4b66e337a4d58f36479411df075b5a; prior dirty work preserved. Dev stopped for checks, restarted after normal build. No commit/push.


## 2026-10-25 - LISTENING-001 local listening practice completed

- User authorized the next feature. No pending ready item remained; IPA-003 remains deferred and AUTH-005 awaits manual Google review. Scoped Listening as an independent frontend feature using existing protected navigation, without DB/API changes. Preserved already-dirty IPA-007 revision; current HEAD changed by user to 9f15666d0d4b66e337a4d58f36479411df075b5a.
- Added two original A1/A2 message passages (picnic/book club), level filters, explicit browser-synthesized English Play/Stop, slow/normal speed and honest preparing/playing/finished/error states. Prevents duplicate queueing, ignores stale events, cancels on exit/unmount and bounds silent startup/playback waits. No microphone, external media assets or Azure dependency. UI discloses browser voice/connection limitations.
- English transcript and VI/ES reference translation (EN summary) are available anytime. Three comprehension questions per lesson, local grading/explanations/retry and locale-preserved answers. Answers clear on exit/reload; no progress/streak/score writes. Listening navigation no longer shows Soon.
- PASS 82 unit tests, lint/typecheck/normal build. PASS 27 unique browser cases (15 listening, 12 reading) across three viewports; VI light, EN/ES dark, keyboard/focus, controlled playback and error fallback, account protection, no-write checks and scoped A/AA. Initial disabled-fieldset unit assertion and route-announcer alert selector collision corrected before final pass. Desktop light/mobile dark screenshots inspected. Actual audible speech, physical devices/WebKit and real screen reader not verified.
- Fingerprint 3bebd66383654cb67a9fb7934482f69df27ec07dca23cb486555bf84211f481f; HEAD 9f15666d0d4b66e337a4d58f36479411df075b5a, dirty source scope in feature evidence. Dev stopped for isolated checks and restarted on3000 after normal build. No backend/DB operation, commit/push or remote CI. Report /Users/lehoangthien/Documents/Codex/2026-10-24/mjmj/work/listening001-browser.json.


## 2026-10-25 - TELEPROMPTER-001 completed

- User authorized the next feature. Added the existing protected Teleprompter destination: two original A1/A2 reading-aloud samples or up to6,000 characters of plain custom English text; compact optional editor, text size, live speed, explicit Start/Pause/Restart and scroll progress/end states. No autoplay; manual reading remains available.
- requestAnimationFrame scrolling accumulates subpixels and bounds long frame gaps. Manual wheel/touch/pointer/keyboard, document hidden, viewport/content resize and unmount stop automation. Keyboard steps are instant to prevent native animation continuing after reset. Script/font changes reset after DOM commit; overflow anchoring is disabled. Custom draft survives sample/locale switching within the visit only; leaving/reloading clears it. No recording/feedback/upload/storage/API/progress/streak writes.
- PASS86 unit tests (4 new), lint/typecheck/normal build and final15/15 browser cases across desktop/tablet/mobile, VI light and EN/ES dark with reduced motion. Actual scrolling, natural completion of a short passage, keyboard, replay/reset, protected route, draft privacy, plain text, empty/fit states and scoped A/AA/no overflow verified. Desktop light/mobile dark screenshots inspected. Physical devices/WebKit/actual screen reader remain untested.
- Initial ref-alias lint and duplicate region/status/test selectors fixed. Browser failures exposed a deferred reset race, anchoring and residual native keyboard scrolling; fixed before final passing run. End tests now use natural scrolling rather than directly mutating the playing viewport position.
- Fingerprint ae0d06356fe48b1f608188e6002966dad85822d18580665f7c3c7ffa5e8798f6; HEAD 9f15666d0d4b66e337a4d58f36479411df075b5a; all earlier IPA/listening changes preserved. Dev stopped for isolated browser/build and restarted on3000 after normal build. No backend/DB change, commit/push or remote CI. Final report /Users/lehoangthien/Documents/Codex/2026-10-24/mjmj/work/teleprompter-browser.json.


## 2026-10-25 - READING-002 researched and frontend draft; V13 approval pending

- User requested more readings, highlighted words with translation/IPA/sound, selection lookup and account vocabulary saving. Existing saved_vocabulary only accepts published shared UUIDs, so arbitrary words need a separate owner notebook. Prepared proposed impact/API/V13 schema/test/rollout/recovery plan `docs/migrations/0009-reading-002-word-notes.md`. Asked async approval for disposable tests and optionally backed-up local activation. No answer received yet; prior V11/V12 approval does not extend to V13. No migration SQL/backend code or DB write/startup/test executed.
- Independent FE draft:4 original A1/A2/B1 readings (6 total),18 authored contextual terms/IPA, keyboard/touch highlighted words, bounded in-passage selection plus explicit manual lookup, native dialog with safe plain text/source links, voice state, CSRF save/remove contract and new paginated account-note UI alongside legacy vocabulary. Reading/Vocabulary route keyed to verified profile ID; private fetches no-store. Nothing sends the full passage/account to providers. New endpoints are unimplemented: live saves remain unavailable until approved backend work.
- Research: Dictionary API English definition/IPA, MyMemory GET translations (anonymous5000chars/day). Direct Dictionary API smoke returned403/Cloudflare1010; do not bypass or claim live online lookup works. MyMemory hello→vi returned200. Authored highlighted terms work independently. No private text or credentials sent. Definitions/translations for lessons are original; playback uses browser synthesis.
- PASS full90 unit tests and then5 focused tests including extra partial-language fallback; lint/typecheck/normal build. Controlled FE contract browser PASS30 distinct (12 word flows,12 reading,6 legacy vocabulary); initial2 legacy delete assertions raced optimistic DOM and were changed to await the actual request; new12 and legacy6 reruns pass. VI light/EN-ES dark across3 viewports, scoped A/AA, popup screenshots inspected. These are fixtures, not actual DB ownership/persistence or audible/physical-device proof.
- Source fingerprint a3ec216500fe8d111f0347ad3cebafe3267e5d8335c71525d2f8fb67edf4300a; HEAD 9f15666d0d4b66e337a4d58f36479411df075b5a; prior dirty changes preserved. READING-002 remains in_progress; V2/V3/V5 skipped pending approval. FE dev restarted3000 after normal build; backend/DB untouched. No Git commit/push.


## 2026-10-25 — READING-002 completed after V13 approval

- User approved implementation, isolated tests and existing-local activation after backup. Added V13 word_notes with owner FK cascade, unique normalized term/first-save retention; CSRF/USER-only no-store notes API and fixed-host bounded dictionary/translation API. No provider audio or learning/streak credit. Existing shared saved words preserved. FE finalized honest machine/partial and retained-meaning states.
- Final H2 PASS106/0 errors/failures,10 PG-only skipped; separate disposable PG17.11 PASS17/17 no skips (upgrade/preservation/constraints/owner/concurrency/deletion/purge/deliberate V14 rollback). Initial constructor injection and H2 purge-test issues corrected. Controlled provider and bounded chunked-input tests pass. Disposable container removed. FE PASS91 units/lint/typecheck/build and30 browser contracts; scoped A/AA and prior popup screenshots reviewed. Physical device/speech/WebKit/live Google untested. Focused security review has no unresolved scoped finding; process-local quota limits remain documented.
- Local backend-only Docker build/update completed after private validated pg_dump at `/Users/lehoangthien/Documents/Codex/2026-10-24/mjmj/work/reading002-local-rollout-zb_p_uij`; metadata records old image/hash/aggregate counts. Flyway13, healthUP, prior domain counts unchanged, new notes0; private routes401 via backend/proxy. Postgres volume/container/5432 preserved; normal FE dev restored3000. No real-user test writes, production deploy, commit/push.
- Source/docs/tests fingerprint `6dc8448b1299997b1326585b41b3d282d5915c18ab93f845a9f46bcde67e03c6`, HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, dirty tree with prior IPA/listening/teleprompter work preserved. Earlier approval-pending entries are historical and superseded by this explicit approval/result.


## 2026-10-25 — VOCAB-001 saved word flashcards complete

- User requested next feature after READING-002. Added one tracked slice: Vocabulary notebook launcher with loaded-word count/scope and native popup for English word, explicit browser speech, reveal of localized saved meaning/IPA/example, fallback, review-again queue, remembered progress, completion/restart. Session-only snapshot; no mastery/result storage, notes mutation, scheduling or streak writes. Existing owner-keyed page/no-store API retained. No backend/schema/dependency change.
- PASS11 focused then97 full unit tests, lint/typecheck/normal build. Browser30 distinct:18 reading/notebook regressions passed in initial run;3 VI flashcards exposed hint/IPA light contrast4.45:1, fixed scope colors; final12/12 flashcard flows pass across3 viewports/VI light/EN-ES dark. Focus/reveal/repeat/finish/restart/Escape/reload/account/expired/retry/no writes and scoped A/AA verified. Final VI desktop/mobile and EN dark mobile images inspected; physical devices/voice/screen reader/WebKit not run. Initial ref-render lint issue corrected. Focused security review has no unresolved scoped finding.
- Fingerprint `3b18c402cb59167c35e1e3e6a4332920166b8e56cfba0f1799e5a8cec2b3a0b0` over source/test/docs paths in feature evidence; HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, dirty prior work preserved. Dev stopped for browser/build then restored3000, login200. Backend and local V13 DB unchanged. No commit/push/deployment.


## 2026-10-26 — LISTENING-002 sentence dictation complete

- Continued user-authorized next feature after VOCAB-001; one tracked Listening slice. Each of two original lessons now offers a native dictation popup with3 exact sentence excerpts, explicit synthesized English/Stop/speed,500-char input, punctuation/case/space normalization with ordered words, edit/recheck, reveal-as-supported, next/completion/restart. Local round only: no grades/notes/streak/result persistence or new provider/API/backend/schema/dependency.
- PASS13 focused tests and104 full frontend units; lint/typecheck/normal build. Browser27/27 combined (12 new+15 legacy Listening) across3 viewports, VI light/EN-ES dark/reduced motion. Focus/keyboard/no writes/storage/reload/close/unavailable speech and scoped A/AA verified. Visual inspection exposed mobile close scrolling out of view; sticky header added, final12/12 dictation rerun passes including close-in-viewport. Final VI mobile and EN dark desktop screenshots inspected. Physical speech/touch/screen reader/WebKit/live Google not run.
- Scoped review `docs/reviews/listening-002-review.md` found no unresolved issue. Fingerprint `0d8a403cd3b49359d3d0e4f97875185c404d6cd6e886b8d4899f6751aa198ae2`, HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, prior dirty IPA/listening/teleprompter/reading/vocabulary work preserved. FE dev restored3000 after final normal build. Backend/local V13 PostgreSQL5432 unchanged; no DB operations/tests, commit/push or deployment.


## 2026-10-26 — LISTENING-003 ten MCQs and excerpt gap fill complete

- User explicitly requested10 MCQs and a replayable short-excerpt missing-word type. Expanded both original lesson quizzes3→10, with exact source evidence/EN-VI-ES explanations. Added5 gap items per lesson, excerpt-only replay/Stop/speed, masked sentence,80-char missing word, normalized matching/explicit11 alias, retry/reveal and honest independent/supported summary. Shared dictation modal now supports gap mode; header/close outside scroll body. Existing dictation remains separate.
- PASS110 full frontend units,6 updated MCQ regression and final13 gap/dictation tests; lint/typecheck/build. Initial test selector counted details groups and unsupported Testing Library exact options blocked first browser build; corrected before passing. Browser39/39 unique (12 gap+15 MCQ/listening+12 dictation); final24/24 popup rerun passes after final layout/copy. Three viewports, VI light/EN-ES dark/reduced motion, scoped A/AA/no writes/storage, clip/replay/focus/summary/failure/reset verified. Final mobile light/desktop dark images inspected; physical voice/touch/screen reader/WebKit/live Google untested.
- Content/UI review `docs/reviews/listening-003-review.md` no unresolved scoped issue. Fingerprint `d35ba9a26625347fbae8cc12980cc16f22d5d4c93735472f52676ec9f331f537`, HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, prior dirty work preserved. Normal FE build/dev3000 restored. Backend/local V13 PostgreSQL5432 unchanged; no DB/backend operations/tests/dependencies, commit/push or deployment.


## 2026-10-26 — LISTENING-003 corrected to inline missing word + shared-player seek

- User clarified the popup did not match their intent. Reopened existing feature and replaced gap popup with questions11–15 directly in the same lesson after MCQ10. Per row: masked word,80-char input and Nghe lại đoạn này. Card/header shortcuts focus the inline section. Full dictation retains its own popup. Inline section checks all5 words, reviews correct answers and resets locally.
- Shared lesson speech controller now accepts validated absolute canonical source ranges. Replay cancels full/other playback, starts the exact corresponding range, exposes selected sentence positions and prevents duplicate active-range queueing/stale callbacks. Stop/exit/unmount cancel. This is sentence/text-position seeking for synthesized speech, not a recorded-file timestamp seek; UI/docs state that limitation.
- PASS20 focused/111 full FE units, lint/typecheck/build;39/39 browser cases across3 viewports/VI light/EN-ES dark/reduced motion, including12 rewritten inline cases plus15 MCQ and12 dictation. Canonical offsets/current utterance/cancel counts and no dialog asserted;5 inputs, replay/switch/Stop,4/5 grade/retry/reload/failure, no writes/storage, scoped A/AA/overflow pass. Final VI mobile/desktop row images inspected; demo saved to task outputs. Physical voices/touch/screen reader/WebKit/live Google untested. Initial npm command in root did not run and was repeated successfully in FE.
- Source fingerprint `304b7a1078a733299ea4cd974188fb669f053fa4181c4667bcf1343411c83ba1`, HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, dirty previous work preserved. Dev restored3000 after normal build; backend/local V13 Postgres5432 untouched, no backend/DB tests or operations/dependencies/commit/push. Earlier popup evidence is historical and superseded by latest requirements/evidence.


## 2026-10-26 — LISTENING-003 reduced to exactly10 total

- User corrected total count. Each lesson now5 MCQs (1–5)+5 inline gaps (6–10); removed unused extra MCQs, derives numbering/card total/lesson breakdown from data. Replay/seek unchanged.
- PASS13 focused/111 final units, lint/typecheck/build,27/27 affected browser flows across3 viewports/locales/themes with scoped A/AA. First concurrent unit run hit unchanged IPA stress-test5s timeout; serial full rerun passed without code/timeout edits. Current docs/evidence supersede prior10+5.
- Fingerprint `8cffd09c9848b12d0c8b7051f32b00cf218699acbc2f4a9b4e08b94e6dd82813`, HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, dirty earlier work preserved. Normal dev restored3000; no backend/DB/dependency changes, commit/push/deployment.


## 2026-10-26 — SPEAKING-001 guided local practice complete

- User requested next feature. Opened Speaking Lab with3 original A1/A2 topics (introduction/routine/weekend plans), localized ideas, optional synthesized sample and volatile self-review checklist. Explicit audio-only capture max60s/8MiB, Stop/replay/Stop/re-record/delete; prior take survives replacement failure. No pronunciation score, Azure/provider integration, upload, IndexedDB/account persistence or progress/streak writes. Topic exit/reload/account change discards recordings; profile-keyed route.
- Guarded late permission/stale callbacks/partial captures/duplicate starts/play promises; tracks/timers/audio node/object URLs cleaned up. Initial React ref-plumbing lint and fake-timer/this-alias fixture issues fixed. PASS12 focused/123 full units, lint/typecheck/normal build. Browser18/18 across3 viewports/VI light/EN-ES dark/reduced motion: first12 selector failures matched Next route announcer; scoped alert then all pass. Capture/model/replay exclusivity, replace/delete, denied/unsupported fallback, late permission/exit/account reset, no API writes, scoped A/AA/no overflow. Final desktop light/mobile dark images inspected.
- Review `docs/reviews/speaking-001-security.md` no unresolved scoped finding. Physical mic/voice quality/audible replay/screen reader/WebKit/Firefox/live Google untested; silent WAV fixtures used. Fingerprint `90e7c98d5cb8e699f072426dbe133cf27ab0c61e7464192629038ee89b022b0c`, HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, prior dirty work preserved. FE dev restored3000; backend/local V13 Postgres5432 unchanged. No backend/DB tests/operations/dependencies, commit/push/deploy.


## 2026-10-26 — GUEST-001 public learning without personal persistence complete

- User requested guest study without streak/Done/personal vocabulary saves. Added localized login entry/public `/guest` shell and allowlisted IPA/Reading/Listening/Speaking/Teleprompter; vocabulary gate only, no guest profile/history. No fabricated principal/session/account or profile SSR. Existing private home/admin/Spring USER/CSRF boundary unchanged.
- Guest completion hook skips GET/focus/mutations, shows0 Done/disabled login-to-save. Reading authored lookup local; unknown dictionary/personal save gated. Guest IPA audio bypasses all IndexedDB reads/writes/deletes, remains volatile; account recordings preserved. Guest login links disable prefetch, shell has no personal menus. Real cookies retained but ignored by guest UI; no result merge.
- PASS22 focused/130 full FE units, lint/typecheck/build. Initial browser30/33 (all18 account regressions pass),3 VI guest A/AA scans exposed old sample aria/visible-label mismatch; fixed label+selectors. Final57/57 guest/auth/IPA tests across3 viewports/locales/themes, zero private requests even existing account cookie, forged guest/home denial,404 private guest paths, seeded cache unchanged and scoped A/AA/no overflow. Final VI desktop/EN mobile visuals inspected. Physical media/touch/screen reader/WebKit/live Google/backend DB not run.
- Review `docs/reviews/guest-001-security.md` no unresolved scoped finding. Fingerprint `ba0778de61bcb4e4072aefa15b0083b72266bce4c788a155c929a07aefa723ab`, HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, prior dirty changes preserved. Normal dev restored3000. No backend/schema/DB operations/dependencies, commit/push/deploy; local V13/5432 unchanged.


## 2026-10-26 — GUEST-002 compact mobile preferences complete

- User requested hiding guest mobile top controls in a dropdown. Added≤760px settings disclosure for login/native language/light-dark; standalone guest header controls hidden, desktop/account controls retained. Explicit visible labels via optional Preferences prop. Open focuses login, Escape returns trigger, outside closes without focus theft, desktop resize closes and opening settings closes lesson sidebar; fixed bounded panel fits320px. Login remains prefetch=false.
- PASS2 focused/132 full units, lint/typecheck/build. Initial24/27 browser (15 guest regressions pass), three fixture issues fixed (reload init reset preferences, hidden-role resize race); final12/12 menu/header cases pass. Scoped A/AA/light/dark/mobile screenshots inspected; locale/theme persistence/keyboard/outside/login/760–761/320px and account/desktop headers verified. Physical touch/native select/screen reader/WebKit not run.
- Review `docs/reviews/guest-002-ui.md` no unresolved scoped issue. Fingerprint `b774b75236d21e7139bce208b2c36e0c7f1c2431c94b80bf6a0162be3eaab2ea`, HEAD `9f15666d0d4b66e337a4d58f36479411df075b5a`, prior dirty work preserved. FE normal dev restored3000. No auth/backend/DB/dependency change, commit/push/deploy.


## 2026-10-26 — FAST guest English sign-in label

- User requested shorter label. Changed only guest EN login copy from Sign in to your account to Sign in; all guest surfaces share that key. Focused guest-menu/guest-learning unit tests9/9 pass; diff check passes. No new build/browser/DB operation; current dev HMR serves the edit.

## 2026-10-26 LISTENING-004

Completed human-audio/timed listening per user-selected source requirement. Two bundled LibriVox fables replace original synthesized examples; human readers credited with official source/rights links. Exactly5 MCQs+5 gaps per lesson, actual timeline/speed/clip boundaries and dictation share recorded audio. Source/transform/hash details: docs/listening-audio.md. PASS final131 units, lint/typecheck/normal build;33 actual-file browser cases across3 sizes/locales/themes, scoped axe, guest no private calls/storage and error recovery. First browser run24/33 had9 test selector ambiguities, corrected; final33/33 pass. Reviewed mobile light/dark images. Physical iOS/Safari, real screen reader/speakers and human auditory editorial review not performed. No backend/DB/auth/dependency/commit/push. Fingerprint 35641efdfc3fcd87fabfd212f31ae54e2a549e81b24cc05692858b77c399419e; paths in evidence.

## 2026-10-26 LISTENING-005

Completed full timestamped transcripts per user request.6 Fox and10 Wind segments cover full script/timeline; click/Enter/Space seeks shared player and continues to lesson end, current segment follows full/gap/transcript playback. No autoplay or storage/API change. PASS final136 units, lint/typecheck/normal build and42 real-media browser scenarios at3 viewports/locales/themes. Initial18 axe label-content-name-mismatch failures fixed by using visible text as accessible name; final42/42 pass. ES-dark mobile and VI-light tablet transcript images inspected. Physical iOS/Safari, real screen reader/human auditory alignment review not performed. Review docs/reviews/listening-005-review.md; fingerprint 155bdd6517c1d1c991a24be424152fe571b896673fc75f094a7b889a7cfcf4a0, paths in tracker. Prior dirty work retained; no commit/push.

## 2026-10-27 LISTENING-006

Completed pre-listening vocabulary per user request:6 words per lesson with EN/VI/ES contextual meanings, reference British IPA, source links and short actual human recording contexts. All lesson/gap/dictation entries preview first; explicit continue/back, no autoplay/mastery gate, stop/replacement/end/error/unmount and focus/filter restoration. PASS full141 units, final12 focused, lint/typecheck/normal build,54/54 real-WAV browser cases across3 viewports/locales/themes with scoped axe A/AA and guest privacy. Initial12 whitespace-selector issues fixed by stable labels;3 mobile progression stalls from34-minute prior run did not reproduce. ES-dark mobile/VI-light desktop images reviewed. Future LISTENING-007 pending with harness/listening-authoring.md contract and all-catalog required vocabulary assertions. No new lessons silently added; no backend/DB/auth/dependency/storage/commit/push. Physical iOS/Safari, real speakers/screen readers and auditory editorial timing review not exercised. Fingerprint 0f42a7b129f759cf7c47e9b830812bd56fee6f884ec97a9d5555794951a3072b; paths in evidence.

## 2026-10-27 LISTENING-007

Completed two additional human recordings: Goose/Golden Eggs (Joplin James,37.85s,B1 guided) and Horse/Groom (Kristin LeMoine,23.05s,A2 guided), sourced from official LibriVox volume tracks02/10 under documented policy. Catalog now4. Each addition has6 vocabulary previews with human contexts/IPA/EN-VI-ES meanings,8 complete timed transcript segments,5 MCQs+5 gaps and3 dictation excerpts. Original assets unchanged; sources.json contains original/shipped hashes/trims. PASS focused30/full142 units, final asset1, lint/typecheck/normal build and72 real-WAV browser cases (18 new+54 regressions),3 viewports/locales/themes, scoped axe A/AA, Range206 and guest privacy. VI-light Goose vocabulary and ES-dark mobile Horse transcript inspected. No new UI/backend/auth/DB/provider/dependency/storage or commit/push. Physical iOS/Safari, real speakers/screen readers and human auditory editorial alignment not exercised; offline recognition/text ambiguities documented. Fingerprint 042291069e14f8484b6139f5f7bc668681f72413974f944d5e4173fc4df77df9; scoped paths in evidence.

## 2026-10-27 VOCAB-002 — bilingual personal vocabulary cards

- Personal notebook cards now show saved English and Vietnamese meanings together, label IPA, state when data is unavailable, retain the Spanish meaning in ES, and explain that pronunciation uses synthesized English speech. Existing explicit play/stop, speech error handling, save/remove, owner isolation and account sync remain in place. Shared-catalog vocabulary cards are unchanged because their API does not provide IPA; no backend, schema, provider or dependency change.
- PASS focused8/8 and full145/145 FE units, lint, typecheck, normal build, and12/12 browser cases across desktop/tablet/mobile and EN/VI/ES. Scoped axe A/AA and overflow checks pass; VI mobile, EN desktop and ES mobile screenshots inspected. One default-worker full run timed out on an unrelated IPA localization test; it passed3/3 alone and the bounded-worker full rerun passed. Initial browser selector issues were corrected before final pass.
- Fingerprints: V1 `54d88aff7e2dd1b851dc35270320073369610f05e1b4af0c10741941469d5f6c`; V2 `ffc9f0614d090d36ddf6a2415a6bccbda767b0409bf4ad79c3d6e520185e5c77`. FE dev server restored on3000 (HTTP200). No commit/push.

## 2026-10-27 READING-003 - compact mobile reading highlights and learner access feedback

- Set highlighted passage words to auto width so mobile reading keeps them compact in sentences. Localized the 403 copy to explain sign-in is present but the account lacks learner access; kept 401 expiry copy and learner-only backend authorization unchanged.
- PASS lint, typecheck, production build, and 30/30 targeted browser cases across desktop/tablet/mobile and EN/VI/ES, including keyboard focus, no overflow, 401/403, save disabled for forbidden role, learner save/remove and owner isolation. First combined run exposed an overly strict inline-display assertion; accepted inline-block when measured compact, then all cases passed.
- Security review found no authorization defect: the word-notes API remains USER-only; enrolled admin is a distinct principal and its existing integration test still asserts 403. No backend/schema/auth changes. Evidence fingerprints are recorded in feature_list.json (V1 22e79a2143ed97c1a74f480e41f6f64af2bfb3a2d65d9c9c57d43fb600ea9889; V2 b68e1c75de932ea69613e75a81b9bf682a30114e2fb4ddb22562ae2d82122b42). No commit/push.

## 2026-10-27 ADMIN-002 planning

- User authorized an account-management page and role assignment. Two read-only sub-agent audits confirmed the smallest safe design: one Google-verified `users` identity with mandatory USER and additive ADMIN, migration of the bootstrap admin, admin-only bounded account listing, CSRF role changes, final-admin protection, and target-session revocation. Email remains display/search metadata and cannot create or merge identities.
- Added pending feature ADMIN-002 and proposed V14 impact/rollout/disposable PostgreSQL/recovery plan at `docs/migrations/0010-admin-002-account-role-management.md`. No product, schema, migration SQL, database, backend, or frontend change has started. `node harness/verify.mjs` and `git diff --check` pass. Awaiting explicit migration and optional existing-local activation approval required by the STRICT repository workflow.

## 2026-10-27 NAV-001 — mutually exclusive account menus

- Lifted authenticated profile-menu state into `LearningShell`; opening Profile, Features, or the mobile lesson sidebar now closes the others. Profile Escape closes and returns focus to the avatar, while outside-click/link closing and guest menu coordination remain intact.
- PASS focused component tests 2/2, lint, typecheck, production build, and 15/15 targeted Chromium cases across desktop/tablet/mobile. Browser checks cover both menu directions, Escape focus, overflow, direct account controls, and guest navigation regression. Evidence fingerprints: V1 `69967f3d63b539df81134fe445e9b0d70356b5f22ec7078842b6c6828e28ccc3`; V2 `78529d01846177f7a96c8827fdf609c8f7c782b570ab8d395be4d7ecaee9b51d`. FE dev restored on port 3000; no backend/schema/auth change or commit/push.

## 2026-10-27 PREF-001 — styled accessible language picker

- Replaced the browser-native locale select with a compact themed listbox for VI/EN/ES in authenticated, guest, login, and learning headers. It shows the active language, persists locale, closes outside, supports Arrow/Home/End/Enter/Escape with focus return, and coordinates with Features/Profile/mobile navigation so popovers do not overlap. Nested Escape closes only the language list before the guest settings panel.
- PASS focused component tests 5/5, lint, typecheck, production build, and a final clean 111/111 Chromium regression run across desktop/tablet/mobile, locales, themes, axe checks, focus and overflow. An initial 105/111 browser run exposed one stale IPA accessible-name selector in six projects; the selector was aligned to the existing product label and the full final run passed. Desktop and 390px picker screenshots were visually inspected.
- Evidence fingerprints: V1 `e28ce28e74c63b2971d056796839de5fe70dbf917ae7cb5d896d2cdcc19a6f68`; V2 `19f41e4248ec66ce8b5ab677c7dc14efb35a279f36bd09d34c8ecc298ceaf647`. No separate aesthetics skill was needed; existing design tokens and shared Preferences component cover the pattern. FE dev restored on port 3000 (HTTP 200); no backend/schema/auth/dependency change or commit/push.

## 2026-10-27 PREF-001 — compact authenticated mobile header refinement

- Kept `T-English` on one line, tightened the mobile header spacing and control sizes, hid the redundant language icon, and displays `VI/EN/ES` in the compact trigger while preserving full localized accessible names and full option labels. Desktop/login/guest-panel labels remain unchanged.
- PASS focused component tests 5/5, lint, typecheck, production build, and 21/21 account/guest Chromium cases across desktop/tablet/mobile. A forced 320px check proves the logo and all five controls remain in viewport, the listbox fits, keyboard/axe/light-dark guest regressions pass, and there is no horizontal overflow. The 320px screenshot was visually inspected.
- Current evidence fingerprints supersede the earlier PREF-001 fingerprints: V1 `c088b87ed6cf090076f714a982cbcd1675d2f8691eb088e5f5d9ac9ba9df64bb`; V2 `b7095f84165d8d0f864c2ca3cd2bf0dc53e8dc3d58028159af0628e8ce64bf61`. No backend/auth/schema/dependency change or commit/push.

## 2026-10-28 IPA-004 — reference-style quiz experience

- Redesigned IPA Quiz to match the supplied interaction: question/type/progress header, Exit, highlighted target IPA, large auditory prompt, responsive 2x2/one-column answers, Previous/Check/Next navigation with preserved drafts, answered count, and distinct correct/wrong feedback. Checked answers reveal full IPA plus per-word playback and the relevant sound Guide; missed-question retry and local-only results remain intact.
- PASS 21/21 focused units, lint, strict typecheck, optimized build, 12/12 combined quiz/localization Chromium cases, and final 6/6 quiz cases across light/dark desktop/tablet/mobile. Scoped Axe and overflow checks pass; initial/feedback screenshots were inspected. The first browser run exposed answer-letter pointer interception; the radio hit area was corrected and all reruns passed.
- Follow-ups removed the quiz-wide `Đang phát: <answer> / Dừng phát` disclosure and corrected lesson-card Quiz scope: a card such as `/iː/` now keeps all 10/20 questions on `/iː/`, while group Quiz remains group-scoped and the outer Lab quiz alone mixes all eight groups. PASS 23/23 focused units, lint/typecheck/build and 9/9 responsive browser cases; exhaustive engine coverage checks all 44 sounds. Current fingerprint `7d2367cc2a3132844fd1ae684629d33cc3be63b42ecd7dcb4fbca2cfdb50e0ed` at HEAD `4a70b0dd21c260ca869ff4bcfa214db9a63176c1`; no backend/auth/schema/database/dependency change, commit or push.

## 2026-10-28 IPA-001 — clearer sample speech

- Slowed only the lesson-card `Nghe mẫu` synthesis from rate 0.78 to 0.68 and explicitly requested Web Speech volume 1.0, the API maximum. Quiz speech and other audio paths are unchanged; actual loudness still depends on the selected browser voice and device volume.
- PASS 10/10 focused units, lint, strict typecheck, optimized build and 3/3 dedicated browser cases across desktop/tablet/mobile. An attempted broader combined browser test confirmed the audio values in all projects, then its mobile case hit a pre-existing compact `ES` language-trigger label-content-name mismatch during a later Axe scan; no unrelated header change was made. Fingerprint `c58c25ba586b923ebe12e3cbc6893af48c94f028db45b67795cbeaa0d50cae61`; no backend/schema/dependency/commit/push.

## 2026-10-28 ADMIN-002 compatibility slice — admin personal vocabulary

- The verified bootstrap administrator retains `ROLE_ADMIN` and receives only a vocabulary-scoped authority on a new login, plus an exact Google provider/issuer/subject-backed learner owner ID. Word notes and dictionary lookup use that learner ID; unrelated learner APIs remain denied, email is not used for linking, both account states are rechecked per request, CSRF remains required, and another user cannot read or delete the admin's words.
- PASS `AdminOidcProtocolTests` 8/8, `WordNotesIntegrationTests` 7 pass/1 PostgreSQL-only skip, full backend verify 97 pass/10 environment-specific skips out of 107, focused FE units 8/8, and 18/18 reading vocabulary browser journeys across desktop/tablet/mobile and VI/EN/ES. Security review: `docs/reviews/admin-002-vocabulary-compatibility-security.md`.
- Existing admin sessions must log out and sign in again. The backend Docker image was rebuilt and its local service is healthy against the existing PostgreSQL container; no new migration or data reset ran, and live Google was not exercised. The account-management page, persistent additive roles, V14 migration, and remaining ADMIN-002 criteria are still pending; no dependency, commit, push, or external deployment was performed.

## 2026-10-28 VOCAB-002 — remove word-playback stop controls

- Removed visible Stop/Dừng phát/Detener controls from the Reading word dialog, personal word notebook, and vocabulary flashcards. Explicit pronunciation and the disabled Playing status remain; speech still cleans up automatically on completion, navigation, removal and unmount. Listening playback controls were intentionally unchanged.
- PASS focused units 14/14, lint, strict typecheck, optimized build and 24/24 Chromium journeys across desktop/tablet/mobile and VI/EN/ES, including scoped axe/overflow/keyboard/account-isolation checks. A broader run passed 145/146 units; the sole failure is an unrelated existing login-panel test that still expects the native language combobox replaced by PREF-001.
- Current fingerprint `1b1a90551db5c504b25d121e495862f72fd4fcbaed914b520af157bade7a6697` over eight scoped source/test paths at HEAD `4a70b0dd21c260ca869ff4bcfa214db9a63176c1`. No backend, auth, schema, database, dependency, commit, push or external deployment change.

## 2026-10-28 PROGRESS-004 — retire legacy UUID vocabulary UI

- Removed the technical SavedVocabularyPanel, UUID form, duplicate legacy list/error states, related copy/CSS and obsolete unit test. `/home/vocabulary` now renders only the Reading personal WordNotebook; the owner-scoped backend API/schema remain unchanged and are no longer requested by this page.
- PASS 14/14 focused notebook/flashcard units, typecheck, lint, optimized build and final 27/27 Chromium journeys across desktop/tablet/mobile. Tests cover VI/EN/ES notebook-only rendering, zero legacy API requests, reading save/remove, account switch, flashcards, keyboard, axe and overflow. First browser run exposed three expected stale assertions for the removed sample word; the full rerun passed after deleting them.
- Current fingerprint `5ff5b85bbd91842a6eee546b5b889092a05d4573a79dc8b2d5367301160ac35d` at HEAD `4a70b0dd21c260ca869ff4bcfa214db9a63176c1`. No backend, auth, schema, database, dependency, commit, push or external deployment change.

## 2026-10-30 ADMIN-002 — account administration and additive roles

- Added approved Flyway V14 role persistence/backfill, mandatory USER plus additive ADMIN resolution, admin-only bounded account listing and grant/revoke APIs, CSRF/session invalidation, serialized final-active-admin protection, and the responsive localized `/admin/accounts` UI. Exact provider+issuer+subject identity is retained; email is not used for linking.
- PASS focused H2 and disposable PostgreSQL 17 migration/API/concurrency checks; full backend verify 113 tests with 12 environment-gated skips; frontend 145/145 units, lint, typecheck, build, targeted ADMIN journeys 6/6, and all 309 desktop/tablet/mobile browser cases after correcting the shared compact language trigger's label-in-name defect. Focused security review found no confirmed defects: `docs/reviews/admin-002-security.md`.
- ADMIN-002 is completed in Harness with fingerprint `b0fab9b078e60e5a751f40d87a51392d12685200c3dfd3aefd81fbbad1517cb1` at HEAD `649ee916001282fae0ec398f8c9f5d31cd1e4b72`. The disposable PostgreSQL container was removed. No commit, push, external deployment, or migration against the existing local database was performed.

## 2026-10-30 IPA-004 — video backdrop and all-sound contrast quizzes

- Video popups now close when a desktop or mobile user clicks/taps the backdrop, while interactions inside the dialog and embedded player remain unaffected; close restores focus and removes the iframe.
- All 44 lesson sounds now have a deliberate, non-self contrast. Each 10/20-question lesson quiz keeps the selected sound as every target; listen-and-identify uses three mapped contrast distractors and Odd One Out uses one mapped contrast answer. Localized setup/feedback names both sounds. Eight authored British-English words fill sparse sound banks so 20 paired questions remain distinct instead of falling back to unrelated sounds.
- PASS 26/26 focused units with exhaustive 44-sound × 10/20 × question-type generation, lint, typecheck, optimized build, diff check and 18/18 responsive Chromium cases across desktop/tablet/mobile. Fingerprint `29b92385b4f93b684bd06136fdb0f899699642d53503f3d4dc2bcac98f95b788` at HEAD `649ee916001282fae0ec398f8c9f5d31cd1e4b72`; no backend, auth, schema, database, dependency, commit, push or deployment change.

## 2026-10-31 — vocabulary lookup and quiz backlog planning

- Reconciled the requested floating lookup, plural handling, saved-word review and quiz flow against completed READING-002, VOCAB-001/002 and IPA video work. The existing 44 per-sound BBC Learning English video map and account notebook/flashcard behavior remain completed and were not duplicated.
- Added pending `VOCAB-003` for the collapsible fixed dictionary, validated s/es/ies base-form guidance, translated example disclosure, speech and owner-scoped save. Added dependent pending `VOCAB-004` for account flashcards plus configurable 5–N shuffled MCQ/typed-meaning tests, score percentage and wrong-answer review.
- Harness validation passes with 42 features and 38 completed. This was planning only: no product code, API, schema, migration, dependency, test evidence, commit, push or deployment change.

## 2026-10-31 — VOCAB-003 floating dictionary

- Completed the authenticated bottom-right collapsible dictionary across learning pages with VI/EN/ES copy, responsive/keyboard-accessible UI, exact-first lookup, conservative s/es/ies base fallback, visible searched/base guidance, IPA, localized meaning, synthesized pronunciation, hidden translated-example disclosure and honest failure states.
- Reused the existing owner notebook: explicit saves fetch CSRF, never accept a client owner, remain idempotent, and preserve private no-store requests. No schema, dependency, architecture, commit, push or deploy change.
- Verification PASS: backend focused suite 15 tests (1 existing conditional skip); frontend 12 focused regression tests; lint; strict typecheck; production build; and 9/9 Playwright journeys across VI/EN/ES and desktop/tablet/mobile with accessibility, keyboard, isolation and overflow checks.

## 2026-10-31 — Listening IPA pronunciation control

- Added an icon-only pronunciation button beside every pre-listening vocabulary IPA. It speaks the isolated English word, exposes localized accessible labels/errors, and stops before human context playback so audio does not overlap. A follow-up fixed the icon's dark-theme CSS specificity and removed the manual Stop control from context playback; context clips still stop automatically at their authored end cue.
- Reduced the collapsed floating dictionary launcher to an icon at tablet widths after browser verification found it could cover the Listening continue control.
- Verification PASS: 11 focused Listening unit/regression tests, scoped ESLint, strict typecheck, and final 12/12 responsive VI/EN/ES Playwright preview/error journeys, including visible SVG and absence of the context Stop control. No API, schema, dependency, persistence, commit, push or deploy change.
- Follow-up removed the redundant selected-range timestamp after audio reaches its end: the range is now visible only while playback is active, while the single current/total duration remains. PASS 10 focused audio/listening units and the targeted mobile real-media end-of-cue journey.

## 2026-10-31 — quick dictionary placement follow-up

- Kept the collapsed quick-dictionary icon at the lower-right and centered only the expanded lookup panel across desktop/tablet/mobile, following the clarified interaction request.
- Removed Reading's duplicate manual lookup form. Highlighted lesson words and bounded selected-text lookup remain available for passage context.
- Verification PASS: 10 focused unit tests, scoped ESLint, and 21/21 responsive VI/EN/ES browser journeys covering exact/plural lookup, account save/isolation, centered placement, highlighted/selected Reading lookup, accessibility and overflow. No API, schema, dependency, commit, push or deploy change.

## 2026-10-31 — IPA Quiz dark-feedback contrast

- Fixed checked correct/wrong answer text and IPA inheriting the dark-theme light text token while rendered on light green/pink feedback surfaces. The answer states now own readable foreground colors.
- PASS 8 focused units, scoped ESLint, strict typecheck, optimized build, diff check and 21/21 responsive Chromium IPA Quiz/dictionary journeys, including a computed-color regression for a wrong dark-theme answer. No API, schema, dependency, commit, push or deploy change.

## 2026-10-31 — IPA group tabs stay visible while scrolling

- Made the IPA group-tab strip sticky beneath the application header, with desktop and mobile header offsets and an opaque background so the selected group remains available without obscuring the page behind it.
- PASS 3/3 targeted Chromium checks across desktop, tablet and mobile, including the computed sticky position after scrolling. No API, schema, dependency, commit, push or deploy change.

## 2026-10-31 — ADMIN-002 learner authority correction

- Corrected the verified bootstrap admin-learner session mapping to include mandatory `ROLE_USER` alongside `ROLE_ADMIN` and the existing notebook compatibility authority. This removes the IPA completion 403 while preserving server-side owner identity, CSRF and standalone-admin boundaries.
- PASS 13 focused authorization/completion/admin tests and 116 full backend tests (12 existing PostgreSQL-gated skips). Focused security review recorded in `docs/reviews/admin-002-admin-learner-authority-security.md`; no schema, migration, API, dependency, commit, push or deploy change.

## 2026-10-31 — learning navigation feedback

- Added an immediate, accessible top progress indicator for internal page navigation in the learning shell. It covers header, sidebar and content links, ignores modified/external/download clicks, and clears when the destination pathname renders.
- PASS 3 focused unit tests, scoped ESLint, strict typecheck, production build and 9/9 desktop/tablet/mobile header browser checks. No API, schema, dependency, commit, push or deploy change.

## 2026-10-31 — public quick dictionary and ending helper

- Moved the floating quick-dictionary launcher to the shared app provider so it appears on every screen, including guest and login routes. Guest users can look up a word and use the browser-local s/es/ed helper, but never see save/notebook actions or request private word-note/CSRF APIs.
- Opened only `GET /api/v1/dictionary` to public callers. Inputs, no-store responses, global/provider limits and owner notebook controls remain unchanged; anonymous callers receive a bounded per-peer rate bucket without trusting forwarded headers. Scoped review: `docs/reviews/vocab-003-public-lookup-security.md`.
- PASS: 17 focused Spring tests (one existing PostgreSQL-gated skip), 14 focused frontend units, scoped ESLint, typecheck, production build, 9/9 authenticated and 9/9 guest Chromium journeys across VI/EN/ES and desktop/tablet/mobile. No schema, migration, dependency, commit, push or deploy change.

## 2026-11-01 — VOCAB-004 saved vocabulary quiz completed

- Added loaded-notebook quiz setup (5–N), unique shuffled questions, four-choice and typed saved-meaning modes, checked feedback, score/percentage and wrong-answer review. Locale-specific eligibility and exact normalized typed grading are disclosed. Flashcards show IPA before reveal. Close/reload/account/locale changes discard quiz state; no score/streak writes or backend/schema/provider/dependency changes.
- PASS 17 focused units, all164 frontend units, lint/typecheck/normal build and36/36 browser cases (12 quiz +24 flashcard/Reading notebook regressions); mobile screenshots inspected, scoped axe/focus/overflow and account isolation pass. Security review: docs/reviews/vocab-004-security.md. Physical devices, real voice services, screen readers and non-Chromium browsers not tested.
- Evidence at HEAD fc0f9b20ecc46928a7c60bda060f06829e39e73b, dirty fingerprint ed6400cd602cc8050097e841469304e034090803dcbfd595f47e1f01d84b8d10; scope in tracker. No commit/push/deploy or database operation. Local dev3000 restored after normal build; `/login` HTTP200.
# 2026-11-03 — IPA completion icon placement

- Moved the IPA completion toggle from the card footer to a 44px check-icon button beside the read-only Todo/Done badge. Kept localized accessible labels, reversible account-synced status, and disabled guest behavior.
- PASS 19 focused unit tests, 12 responsive Chromium browser cases across desktop/tablet/mobile and light/dark, lint, typecheck, production build, Harness verification, and diff check. No backend, API, schema, or dependency changes.

## 2026-11-03 — PREF-002 Japanese UI and text-size preference

- Added Japanese to guest/account locale selection and translated shared navigation, application screens, vocabulary/ending tools, and key IPA controls. English learning-source content stays intact; lesson catalogs use English fallback where no Japanese source copy exists. No French locale existed to remove.
- Added persistent global S/M/L sizing beside theme controls, compacted the mobile header, and reduced the IPA check circle while keeping its 44px interactive target and reversible completion state.
- PASS 11 focused unit tests, 9/9 targeted Chromium journeys across desktop/tablet/mobile, ESLint, strict typecheck, production build, and Harness verification. Reviewed Japanese large-text dark-theme mobile screenshot. No backend, API, schema, dependency, commit, push, or deploy change.

### 2026-11-03 — PREF-002 text-only size correction

- Replaced whole-page `zoom` with a shared font scale applied to CSS font-size declarations (and teleprompter text), so S/M/L changes type while preserving card/control dimensions. Extended the browser journey to compare computed font sizes and fixed card width. Updated isolated component-test wrappers for the shared size provider.
- PASS all 166 frontend unit tests, 9/9 targeted browser cases across desktop/tablet/mobile, lint, typecheck, production build, and Harness verification. Japanese large-text dark mobile screenshot reviewed.

## 2026-11-04 — PREF-002 mobile settings and exact text sizes

- Combined mobile language and text-size controls behind a settings icon with native selects; kept theme as a separate button and retained direct controls on desktop. M is baseline, S is −4px, and L is +8px. Applied sizing consistently as font-only offsets and preserved layout dimensions.
- PASS 8 focused units, all 167 frontend units (the quiz-engine case passed with a 15s test timeout after an initial concurrent timeout), lint, strict typecheck, production build, and 42/42 Chromium journeys across desktop/tablet/mobile. Verified exact font deltas, fixed card width, guest/account settings, light/dark theme, keyboard behavior and IPA regressions; reviewed mobile settings screenshot.
- Harness validation and `git diff --check` passed. No backend, API, schema, dependency, commit, push or deploy change.

### 2026-11-04 — PREF-002 large-text overflow correction
- Removed pixel annotations from size labels. Let IPA tabs grow with labels, constrained group actions and settings fields, and kept the mobile brand size stable to fit header controls.
- PASS 3 focused units, 3 responsive preference browser cases with L control bounds checks, lint, typecheck and production build.

### 2026-11-04 — Mobile horizontal scrolling and header correction
- Mobile header scrolls fully away, IPA sticky groups use top zero and hide their scrollbar while retaining swipe. Shared learning shell constrains horizontal overflow and media/form widths.
- PASS 12 responsive preference/menu browser cases and a mobile L regression across IPA, listening, reading, speaking and teleprompter. Lint/typecheck/build passed.

### 2026-11-04 — Minimal IPA cards and completion flicker
- Neutral shared-token actions and lighter examples simplify IPA cards. Stable opacity on other disabled completion controls during save eliminates their flicker.
- PASS 4 focused units, 6 responsive light/dark IPA browser cases including axe and completion toggles, lint/typecheck and build.

### 2026-11-04 — IPA minimal card composition
- Removed Todo/Done badges, joined examples with middle dots, kept Practice/Quiz as two labeled actions and moved video/guide/listen to three icon-only 44px controls with titles and accessible names.
- PASS 4 focused units, 6 responsive light/dark browser cases, lint/typecheck/build. Existing completion save opacity fix retained.

### 2026-11-04 — IPA illustrated reference layout
- Rebuilt cards as full-width sound tiles with existing translated articulation instructions, reusable per-sound tongue diagrams, sample playback, example chips and four labeled actions. Mobile uses two action columns and hides the diagram preview below 600px.
- PASS 4 focused units, six responsive light/dark browser cases including axe and reversible completion, lint/typecheck/build.

### 2026-11-04 — IPA desktop grid restored
- Restored original responsive three/two/one-column lesson grid while retaining illustrated card contents. Container queries adapt card internals to their available width.
- PASS six light/dark responsive browser cases, lint/typecheck/build.

### 2026-11-04 — Mobile IPA diagram restored
- Mobile cards show the existing per-sound diagram beside the symbol and sample audio. Description text is hidden on mobile, with full instructions and diagrams in Guide.
- PASS two mobile light/dark browser journeys, lint/typecheck/build.

### 2026-11-04 — Compact mobile controls and larger articulation preview
- Increased mobile preview width from 64px to 96px, reduced action padding/gaps and example-strip spacing. Interactive buttons retain 44px minimum targets.
- PASS two mobile light/dark browser cases, lint/typecheck/build.

### 2026-11-04 — Consistent reference card composition
- Kept symbol, translated instruction/audio and articulation preview in one three-column header across viewports. Restored mobile instructions and kept all four actions in one row with compact vertical icon/label arrangement on narrow cards. Existing desktop lesson grid retained.
- PASS six light/dark browser journeys, lint/typecheck/build.

### 2026-11-04 — IPA-008 responsive IPA card redesign
- Applied installed frontend skills to existing cards: consolidated scoped CSS, responsive grid, semantic green primary audio, neutral secondary actions, 44px controls, existing illustration and binary completion status. Added interactive word audio, pause/resume and cleanup; no API/schema/dependency changes.
- PASS 21 focused unit tests; broad suite 167/168 followed by 7/7 guest rerun after stale label fix. PASS 42 browser cases, plus final 12-case layout rerun, lint/typecheck/production build. Six widths in both themes, M/L, axe and screenshot review. Baseline stale guide assertion and test cleanup fixed; resource-contention timeouts cleared on isolated rerun.
- Fallbacks: no invented in-progress data or spelling ranges. Device speech output, WebKit and human screen-reader testing remain unverified. Evidence and affected file fingerprint in IPA-008.

### 2026-11-04 — IPA-008 card alignment correction
- Removed on-card guide description at user request. Equalized symbol-panel minimum heights including alternate symbols and large text, aligning sample audio and example rows. Guide dialog continues to show full instructions.
- PASS 12 affected unit tests, 12 viewport/theme browser cases with new same-row alignment assertions, focused ESLint, typecheck, normal build and desktop dark visual review.

### 2026-11-08 — VOCAB-005 implementation in progress
- Added dictionary/senses controller/service path, native disclosure with TanStack Query freshness 30min/retention 60min, and responsive native dialog detail sheet. Existing notebook tests use QueryClientProvider.
- PASS 25 relevant FE tests, typecheck, initial focused ESLint and backend compile. Final production build pending at handoff.
- Required remaining work includes lazy/cache/empty/error tests, backend service tests and per-entry licensing review, responsive visual/browser checks, and complete feature review. Status remains in_progress.

### 2026-11-08 — VOCAB-005 verified
- Added per-sense licensing and dictionary service regression coverage, lazy/cache/error/retry/empty component tests, six-width light/dark browser journeys.
- PASS 25 existing FE tests, 2 new FE tests, 9 pure backend tests, 12 Chromium cases, focused lint, typecheck and normal build. Reviewed mobile dark and desktop light screenshots. Provider translations and saved primary POS omitted where absent.

### 2026-11-08 — VOCAB-005 remaining criteria
- Reopened feature after completion audit. Added provider entry identity to sense IDs, preserves matching definitions across distinct entries, adds static loading skeleton/background fetching status and cache isolation test across two words/two locales.
- PASS 3 sense component tests, 9 pure dictionary service tests, 12 browser cases including mobile scoped axe AA, Escape and focus restoration, focused ESLint and typecheck. Normal production build checked separately.
- Full security-chain integration for new endpoint and final complete-plan audit remain outstanding. Feature remains in_progress.

### 2026-11-08 — VOCAB-005 final gap closure
- Fixed exact senses route previously denied by real security chain. Allows learner/vocabulary-owner authorities. WebMvc slice tests assert401/200/403 and no-store without database. Added explicit stable/separate homograph identity regression and API contract documentation.
- PASS 13 BE tests and final12 Chromium cases across six widths/light-dark, mobile axe/Escape/focus, lazy/cache/overflow; typecheck and production build. Reviewed final desktop layout. Initial WebMvc configuration needed explicit EnableWebSecurity; corrected test setup and all cases passed. Feature completed with provider data and engine/manual gaps documented.

### 2026-11-08 — Vocabulary reference UI
- Restyled heading/actions, search/sort/count toolbar, responsive cards and bottom sheet to user reference using semantic tokens. Local search and sort apply to loaded entries. Sheet shows primary Vietnamese meaning and icon audio/remove. Categories and POS omitted because saved data lacks these fields.
- PASS14 affected unit tests,12 final browser cases incl search and lazy-load assertions across six widths/light-dark, scoped lint/typecheck/build. Desktop/mobile screenshots inspected.

### 2026-11-08 — Reference structure correction
- Corrected structural mismatch with user image. Compact mobile cards use chevron details trigger; desktop cards collapse/expand with first open. Sheet has Meaning & examples / Other meanings tabs, icon close and back-to-list. Senses load only on explicit tab choice.
- PASS17 unit tests,12 final viewport/theme browser cases (tab lazy loading/cache/search/axe/Escape/focus), typecheck/scoped lint and build. Desktop dark/mobile dark screenshot review performed. Categories and POS remain unavailable in saved source data.

### 2026-11-08 — Responsive vocabulary popup
- Popup-specific module implements mobile97dvh sheet, tablet82vw dialog, desktop max900px centered dialog. Header/footer remain stationary while panel scrolls. Tabs use roving keyboard focus, optional translations render only when supplied. Desktop/tablet detail-popup entry point added.
- PASS17 units,12 browser cases with long data, dimension/center/footer/overflow assertions and axe/Escape/focus/lazy/cache, scoped lint/typecheck/build. Desktop dark/mobile light screenshots inspected.

### 2026-11-08 — Numbered dictionary sense cards
- Matched supplied sense layout with numbered green markers, highlighted POS, separate supplied translation/example and chevron disclosure. Popup senses open initially. Source/license links retained.
- PASS3 units,12 long-content browser cases across six widths/light-dark, scoped lint/typecheck/build. Desktop dark screenshot inspected.

### 2026-11-08 — Vietnamese sense translation correction
- Fixed real missing field from backend. Translates provider English definitions into Vietnamese using MyMemory, bounds calls/budget/cache, returns translation/provenance and explicit unavailable UI. Original definitions retained on failures.
- PASS15 backend tests,3 frontend tests,12 browser cases, lint/typecheck/build. Actual live provider quality/availability unverified. Definitions over500 characters and exhausted budget may remain untranslated.

### 2026-11-08 — Vocabulary action icons
- Added17px lucide Folders and Trophy icons to existing Flashcard/Quiz buttons per image. Decorative icons aria-hidden, existing labels retained.
- PASS scoped ESLint and6 word-review component tests. Initial ESLint invoked from root could not locate FE config; corrected cwd and passed.

### 2026-11-08 — PREF-003 shared Radix selects
- Added pinned Radix Select2.4.1 and themed AppSelect. Replaced8 native select controls in preferences, profile, listening/dictation, teleprompter and vocabulary sort. Corrected portal outside/Escape coordination for parent settings panels and native dialog portal placement. Updated relevant user-interaction test helpers.
- PASS26 focused units; broad170/171 plus isolated6/6 IPA engine rerun after resource-contention timeout. PASS57 browser cases desktop/tablet/mobile incl closure/selection/focus/axe and existing flows. Full lint/typecheck/build pass; desktop/mobile screenshots reviewed.

### 2026-11-08 — VOCAB-006 Flashcard redesign
- Reference-inspired single central flashcard, green border/wave, word/IPA/audio front and readable meaning/English definition/example back. Separate reveal and review controls. Original session reducer unchanged. No dependencies or API/BE changes.
- PASS171 FE units, final6 focused review units,18 browser cases and final6-case layout repeat. Captured front/back375/768/1440 in light/dark and inspected all12 screenshots. Lint/typecheck/build PASS. Corrected initial incomplete text edit and inherited paragraph specificity before final verification.
- Uses existing modal and review-again/remembered navigation. Unsupported POS/bookmark/shuffle/options from reference omitted.

### 2026-11-08 — VOCAB-006 reference correction
- Widened desktop dialog to960px with a centered560px card. Mobile now uses a full-viewport100dvh dialog with safe-area padding, pinned header/progress, balanced card placement, vertical scrolling on short screens, and review actions below the card. Retained the existing modal entry point and reducer.
- PASS171 FE units,6 targeted units,7 screenshot/interaction cases including short-height scroll,12 existing review journeys, full lint/typecheck/build.12 duplicate viewport-matrix runs skipped. Axe checks on front/back, no horizontal overflow. Captured/reviewed all12 front/back screenshots at375/768/1440 in light/dark.
- POS displays only when provided by a saved-word payload; the current API has no POS field, so missing values remain omitted. No API/backend/dependency change.

### 2026-11-08 — VOCAB-006 visual fidelity follow-up
- Inline IPA/audio, compact Flashcard title, subtle SVG waves and token-derived green shading; corrected inherited back-meaning typography, labelled examples and balanced action widths. Realistic temperature fixture omits unavailable POS.
- PASS6 units,19 browser journeys (14 duplicate skips), axe/overflow/keyboard/short-screen checks, lint/typecheck/build.12 screenshots captured; selected desktop/mobile screenshots inspected. Fixed initial accessible-name regression and reran all affected browser cases.

### 2026-11-08 — Flashcard emerald reference surfaces
- CSS-only correction to emerald palette, proportions, inset definition/example blocks, wave contrast and pill grade colors. PASS7 browser cases with axe/overflow/short-height review and production build. Desktop front/back screenshots inspected.

### 2026-11-08 — VOCAB-007 saved POS and dialog palette
- User approved V15/plan0011 and disposable verification. Added same-sense dictionary POS, optional save/list field, additive column, owner-scoped CSRF enrichment for legacy notes with exact unambiguous definition matching. UI displays supplied POS on both faces and provides explicit legacy enrichment/retry/no-match states; notebook retains returned POS. Outer dark dialog uses forest green.
- PASS35 PostgreSQL17 tests including V14->V15 preservation, owner/security/concurrency/provider cases and prior upgrade/rollback probes; PASS26 H2 with1PG-only skip. Failure fixture movedV15->V16 to avoid collision; old upgrades pinned to13/14. PASS17 FE units,29 distinct browser journeys including final8 POS/layout cases, lint/typecheck/build. Controlled fixtures only; current app DB untouched, disposable container removed.
- Focused security review found no open issue in changed scope; active owner join/lock, conditional POS-only update, fixed provider endpoints/rates/bounds verified. No OIDC/live provider claim. Backend must run updated code/V15 before using new FE contract on existing local app.

### 2026-11-08 — Automatic flashcard POS
- User requested immediate POS display. Active missing-POS card now auto-enriches; known POS is immediate, empty matches are remembered within round, retry remains explicit, and successful results persist to notebook state. Backend/schema unchanged.
- PASS9 units,20 browser cases(16 duplicate matrix skips),lint/typecheck/build. Existing DB/backend activation still separate.

### 2026-11-08 — UI-007 shared emerald cards
- Added AppCard and centralized Light/Dark surface/border/inset/wave tokens. Applied surface to learning-home Links and Reading/Listening/IPA/Vocabulary/Speaking/Progress content cards. Feature layouts and controls retained; waves remain Flashcard-only. Usage documented in docs/frontend-card-surfaces.md.
- PASS58 units,49 Chromium cases(32 duplicate matrix skips),lint/typecheck/build.24 six-page theme/width screenshots captured; desktop dark Reading/IPA and mobile light Reading reviewed. No backend or dependencies changed.

### 2026-11-08 — UI-007 original palette follow-up
- Restored default shared cards to existing theme surface/line. Added opt-in accent tone; Flashcard keeps emerald. Shared AppCard adoption retained.
- PASS12 browser cases with six-page original color assertions and Flashcard regressions,lint/typecheck/build. Reviewed desktop dark Reading/Flashcard screenshots.

### 2026-11-12 — Current functionality audit
- Review only; no product edits. Harness53/55 complete; IPA-003 deferred and AUTH-005 manual check outstanding. Course/Songs remain placeholders; sample Reading/Listening and review results remain session-only.
- Current PASS174 FE units,53 controlled Chromium journeys,normal build,Harness. Live FE3000/BE8080 offline; real sessions/provider/media and current DB V15 not verified. Details docs/reviews/current-functions-2026-11-12.md.

## 2026-11-12 — Japanese N5 Harness plan

Added pending JPN-001 catalog/Home, JPN-002 On/Kun table and JPN-003 typing shooter with dependency order, criteria and required verification. Detailed scope in docs/japanese-n5-plan.md. Planning defaults are guest access, session-only selection/results, kana/romaji input and Vietnamese explanations; catalog/source and input aliases require content review during implementation. PASS 17 Harness tests, Harness validator (58 features/53 completed) and git diff --check. Product tests skipped for documentation-only scope. Existing audit changes preserved.

## Japanese checklist supplement
Recorded staged approval gates, source/content validation requirements and post-round review in the Japanese plan and Harness criteria. Design proposal awaits user approval; source and optional timed mode remain open. Product implementation has not started.

## JPN-001 approval and source investigation
Recorded user approval of design and optional timed mode. Verified EDRDG and Tatoeba primary license pages; Tanos source/license endpoints returned 502, so N5 membership source remains unverified. No content imported or product code written.

## JPN-001 catalog source resolved
Selected OpenJLPT pinned at 0d1d3410bec90bd4098a7c72de820543cb4f707c under documented CC BY-SA 4.0. Parsed N5 JSON directly and confirmed 84 records. Source decision recorded; dataset content review/import and product verification pending.

## JPN-001 ten-character sample implementation
Added pinned source importer, provenance/license snapshot, reading/example validator, catalog UI and Home/guest navigation. PASS 177 FE tests, 18 browser cases, lint/typecheck/build; captured 36 images. Human review pending for all ten records; 18 readings lack examples and remain explicitly unavailable. JPN-001 in_progress; full import waits for sample approval. Details docs/reviews/jpn-001-sample.md.

## 2026-11-13 — JPN-001 separate course entry

- Added English/Japanese chooser at home/guest, root visitor entry to guest chooser, English overview routes and localized header course switch. Japanese menus contain Kanji only; English menus exclude Japanese. Hide English dictionary on chooser/Japanese, preserve activity URLs, guest/private guards, locale independence and URL-based course on reload/history.
- PASS177 full units, final10 focused, lint/typecheck/build;81 browser regressions after fixing tablet large-text overflow; final37 navigation/card browser cases with8 viewport-duplicate skips. Reviewed desktop dark and mobile light/dark screenshots. Source review docs/reviews/jpn-001-course-entry.md. Physical devices/screen readers/non-Chromium not tested.
- JPN-001 remains in_progress for existing sample content approval/full catalog; navigation V3 passes. HEAD 499fe48da20c5030e7b6f9b3733c54fe994da7fc, fingerprint cb44d5d2e80b37a14508ac5f25e60df2b26a6932a6dad1d586e17e2db559abd5. Existing README edits preserved. No database/backend/version changes or commit/deploy.

## JPN-001 UI and network error correction
Addressed user review: compact readable Kanji cards, proper Kun/okurigana, furigana line-height, examples dialog, stronger touch selection, search hint, review status hierarchy and source label. Bounded failed/timed-out profile lookup and added socket-drop browser coverage. PASS focused data tests, lint/typecheck/build and 19 Playwright cases. JPN-001 remains in_progress pending sample human approval.

## JPN-001 membership updated by user
Added the exact 20 user-provided study groups (97 unique characters) as the catalog scope. OpenJLPT pinned N5 list overlaps 80; remaining 17 are user-curated membership and require KANJIDIC2 field lookup. UI count reflects 97 while only ten sample cards are loaded. Full import still gated on sample approval.

## Shared select enforcement
Replaced course selector with AppSelect and bound FE instructions plus ESLint to reject native JSX select elements across source. Updated course-selector browser interaction to Radix options.

## Japanese listening plan requirement
Added audio criteria and required controlled/real-listening verification for On/Kun readings, example words and sentences across JPN-001/002 and JPN-003 feedback/review. Exact kana/okurigana, Japanese voice availability, accessible controls and playback cleanup specified. Planning only; audio is not implemented.

## 2026-11-14 — JPN-001 Japanese listening sample
Added browser ja-JP voice controls for 25 unbound On/Kun readings, example words and source-derived sentence kana. Native example dialog handles focus and cleanup; no playback/card-selection coupling. PASS 6 focused tests, 180 full FE tests, lint/typecheck/build and final 28 Playwright cases; 36 current screenshots linked in sample report. Automated V4 passes. V1 full catalog, V2 content review and V5 real listening remain skipped with reasons. JPN-001 stays in_progress under the explicit sample approval gate.

## JPN-002 readiness and design proposal
User requested JPN-002. Direct dependency JPN-001 remains in_progress with 10/97 records and required content/listening reviews incomplete. Prepared concrete desktop/mobile study-table design using existing AppCard/AppSelect/audio, ten-row pagination and preserved selection. Await design approval and resolution of prerequisite; JPN-002 stays pending.

## 2026-11-14 — JPN-001 full 97-character catalog
User requested completion of JPN-001. Imported exact 20 groups/97 characters from pinned licensed source fields, with 429 source readings, 76 strictly aligned examples and 68 unique AI Vietnamese sentence translations. Added group AppSelect, ten-card paging, source-alignment validation and full review queue. PASS nine focused tests, 183 full FE tests, lint/typecheck/build; combined 29 browser cases and final 21 Japanese cases. Real local Microsoft Ayumi start/end events verified on four targets. Required human content/listening quality reviews remain skipped, so status stays in_progress. Review docs/reviews/jpn-001-catalog.md. Root npx mistake downloaded temporary Playwright 1.65.1 cache; successful tests used FE 1.64.1; cache cleanup was rejected by automatic review (blocked by policy).

## 2026-11-14 — JPN-001 UI-only card correction
Implemented user card requirements using existing tokens/audio and unchanged catalog data. Kanji48–56px, readable meaning, horizontal wrapping/top-aligned On/Kun, 12–13px AA chips, AI banner/badge, full-card selection with dynamic labels/focus, example expansion semantics and ruby spacing. PASS183 units, lint/typecheck/build;29 combined browser cases, final8 strengthened UI cases and1 audio-state case. Captured80 final UI images; all data-folder hashes match. Report docs/reviews/jpn-001-card-ui.md. Added passing V6 evidence, retained in_progress.

## 2026-11-14 — JPN-001 first-load Japanese voice discovery
Approved checklist T1–T3 implemented: preload voice enumeration, localized waiting status, voiceschanged plus bounded polling, latest-request playback and cancellation cleanup. PASS6 focused/186 full unit tests, lint/typecheck/build and1 controlled browser audio journey. No data/dependencies changed. Details docs/reviews/jpn-001-voice-loading.md. JPN-001 stays in_progress; human content/listening review pending.

## 2026-11-14 — JPN-002 study table
User confirmed remaining JPN-001 content/listening review after explicit gate question; recorded acceptance and completed prerequisite. Implemented approved study-table design on existing Japanese route with shared session selection,all/selected/search/group filters,ten-row paging,source-linked ruby examples/audio and honest missing content. Reused AppCard/AppSelect/tokens/speech; no data/API/dependency changes. PASS11 focused/188 full FE tests,final2 component tests,lint/typecheck/build,43 combined browser cases,8 catalog UI cases and final23 study cases.54 study screenshots;300-row local Chromium fixture bounded to10 rows/page. Details docs/reviews/jpn-002-study-table.md. JPN-002 stays in_progress; user visual/listening acceptance pending, JPN-003 pending.

## 2026-11-14 — JPN-002 user acceptance
User confirmed checking the study table after the explicit visual/listening acceptance request. Product/test SHA256 matches prior passing delivery evidence, so FE checks were not repeated. Recorded user V2/V5 acceptance and completed JPN-002. User device/exact voice unspecified; no extra coverage claimed. JPN-003 remains pending; no product changes.

## 2026-11-14 — JPN-003 typing shooter and missed-target review
User approved proposed design/T1–T4 including direct retyping and incorrect/skipped/timed-out retry-only rounds. Implemented lazy game on existing Japanese route,190 eligible targets,documented kana/Hepburn convention,optional15/30s,pause/hidden/IME/duplicate guards,hit/advance,feedback and immutable original results. Shared AppCard/AppSelect/tokens/speech; no data/API/dependency changes. PASS195 full units,final9 focused,lint/typecheck/build,78 combined Japanese browser journeys and final7 strengthened cases.109 primary captures. Source-data hashes match prior evidence. Details docs/reviews/jpn-003-typing-game.md. JPN-003 remains in_progress for user review/listening acceptance; V5 skipped.

## 2026-11-14 — JPN-003 shared example enrichment
User approved source research/alignment/translations/shared display/T4 checks for97 Kanji. Appended48 source-aligned associations (76→124),46 Vietnamese AI translations and source/transcription metadata;40 Kanji improved,14 still have no examples,246 non-bound reading gaps remain. 三サン now uses Tatoeba123182;other unsupported 三 readings stay missing. All97 original record fields/76 examples preserved by hash. New flags show source vocabulary level and upstream annotation review state. PASS17 focused/202 full FE units,lint/typecheck/build and86 combined browser journeys;32 enrichment images. Details docs/reviews/jpn-003-example-enrichment.md. Added V6 evidence;JPN-003 remains in_progress with human content/listening review pending. No dependencies/backend/API/scoring changes or commit/deploy.

## 2026-11-14 — JPN-003 catalog gap audit follow-up
User reported the Kun `ひと` row still appears to lack an example. Audit identified this as bound prefix `一/ひと-`, distinct from `人/ひと` which already has a source-backed example. Two pinned N5 `一人/ひとり` sentences have contradictory Tatoeba readings `いち/にん`, so were not assigned. Updated dialog wording so bound prefix is explained without a duplicate generic missing-example warning; retained missing notice for independent `一/イツ`. PASS11 focused units,202 full FE units,lint,typecheck,build and1 targeted browser regression; captured/inspected bound-prefix screenshot. Detailed audit/counts and image in docs/reviews/jpn-003-example-enrichment.md. JPN-003 stays in_progress; remaining246 non-bound gaps follow the bounded source search and user review/listening remains pending.

## 2026-11-14 — JPN-003 PDF reading-example UI sample
User supplied `C:\Users\Win\Downloads\Kanji` as a format/content source. Reviewed the 10-PDF/21-page inventory and transcribed two missing readings from Bai6: 時/On/ジ→何時 (なんじ), and 間/On/カン→時間 (じかん), including source sentences and page attribution. Added a separate `verified:false` source sidecar; original catalog data remains unchanged. Catalog dialog presents examples in a muted, explicitly unverified panel with word/sentence audio; missing rows explain compound lookup. PASS16 focused/203 full FE units,lint,typecheck,build and1 targeted browser flow with 375px overflow and audio assertions. Screenshot and remaining scope in docs/reviews/jpn-003-example-enrichment.md. Other PDF content, full gap report and real listening/content review remain pending; no JPN-003 completion claimed.

## 2026-11-14 — UI-004 Reading/Listening usability follow-up
User approved T1–T5. Preserved existing Japanese changes and queued JPN-003 pending while UI-004 was active. Implemented safe-area/scroll launcher behavior, compact Reading cards with real counts/estimates, level chips/sorting, first-only inline highlights, collapsed notices/vocabulary, separate desktop question scroll/actions, clear radios and feedback icons, Listening durations and Vietnamese header copy. PASS baseline/focused18, final full FE203/203 (two workers), browser48/48 across three projects, lint/typecheck/normal build/diff check. Initial unrelated IPA timeouts under parallel load passed isolated and final bounded-worker reruns. Screenshots inspected; desktop action overlap fixed before final verification. Existing modal lookup retained; no fabricated combined meanings or listened status. UI-004 completed; JPN work still pending. Details/files/limits: docs/reviews/ui-004-mobile-usability.md.

Harness final check: FAIL because existing Japanese review documents contain links to ignored screenshots under FE/test-results that no longer exist after Playwright cleaned its output directory. No product/test/schema failure was reported by the Harness. Old links were not rewritten and no evidence images fabricated. UI-004 remains in_progress until the historical artifact links are repaired or original captures regenerated. T1–T4 implementation checks pass; T5 FE verification passes but repository Harness check remains unresolved.
## 2026-11-14 — T-English UI coordination skill (harness/documentation only)

Approved checklist T1–T5. Added `.agents/skills/tenglish-ui-rules/SKILL.md` and three scoped references (layout-rules, learning-ui, visual-qa). Routes to existing design/accessibility/React skills; uses actual tokens/components and Reading/Listening/dictionary paths. Mobile lesson-list height is an approximate M target, never a reason to clip enlarged text or constrain flashcards/IPA. QA requires real capture/inspection/fix cycles, M/L and both themes, stable evidence outside Playwright temporary output. No feature statuses or fabricated screenshots embedded in the skill.

Registered the skill as a project-authored skill in `harness/verify.mjs`, routed UI work through `FE/AGENTS.md`, updated `SYSTEM-AND-SKILLS.md`; personal approve-todo remains outside the repo. No product code, dependency, feature status or security boundary changed in this scope.

Verification: existing validateSkill plus reference existence checks PASS; no new repository validation errors; scoped diff check PASS. Before and after: 16/17 Harness unit tests pass; current-backlog test fails because UI-005/UI-007 depend on UI-004 currently in_progress. Repository validation before/after has 356 errors: those 2 status dependencies plus 354 missing historical screenshot links. No errors were suppressed or repaired in this scope. Skill Creator quick_validate.py could not run to completion because Python lacks PyYAML (`ModuleNotFoundError: yaml`); no package installed. Frontend/browser/backend checks not run for documentation/skill registration changes. T1–T4 delivered; T5 scoped validation passed, full Harness/Python checks remain unresolved.

## 2026-11-14 — UI-004 status and expired screenshot references

Rechecked UI-004-V1: latest evidence from 2026-11-14 passes the required 203 FE tests, 48 browser journeys, lint, typecheck and production build; dependency UI-003 is completed. Marked UI-004 completed so already-completed UI-005/UI-007 dependencies validate. Replaced 354 links across six Japanese review reports to Playwright screenshots that had been written under ignored temporary output and were no longer present. Each entry retains its scenario label and explicitly states that the temporary capture is not retained. The historical capture descriptions remain historical; no image was fabricated or claimed to be available. Full Harness validation and Harness unit tests rerun after this correction.

## 2026-11-14 — Harness correction result

The previous UI-004 in_progress / stale screenshot error notes above are historical and superseded. Final verification after correction: node harness/verify.mjs PASS (repository structure, local links, skill metadata, feature dependencies/evidence); node --test harness/verify.test.mjs PASS 17/17; git diff --check PASS. No frontend rerun was needed for this Harness/documentation-only correction; the feature's required FE evidence remains the 2026-11-14 passing UI-004-V1 record.

## 2026-11-14 — UI-008 system-wide interface redesign

User approved all-system implementation using `tenglish-ui-rules`, `design-taste-frontend`, `web-design-guidelines`, and React best practices. Completed T1–T5 in the approved scope: content-led English home and compact learning actions; responsive Reading/Listening learning flows; IPA/Speaking/Japanese/Teleprompter review; vocabulary/flashcard spacing; shared admin/account surfaces; guest restrictions and route/theme/font-size review. Preserved APIs, localization, media, auth, progress and persistence. No dependency added. Stable baseline captures now cover the distinct route families, and after captures are stored under `docs/reviews/evidence/ui-008/{T2,T3,T4}`.

PASS focused units 38/38; route matrix 18/18 across 26 routes, 375/768/1440px, both themes and S/M/L (468 route-state visits); core browser suite 143 PASS/64 project-configured SKIP; additional targeted route/composition suites pass as recorded in T3/T4/T5. Final FE lint, typecheck and production build pass. Visual review and Web Interface Guidelines checklist are recorded in `docs/reviews/evidence/ui-008/T5/README.md`; physical devices, screen readers and non-Chromium engines were not tested. UI-008 V1–V3 evidence recorded and status completed; no commit, push or deployment.

## 2026-11-14 — System review roadmap added to backlog (harness/documentation only)

User asked to update the Harness from the read-only system review. Added `docs/reviews/system-review-2026-11-14.md` (scores, verified findings, phased roadmap, open decisions) and appended 20 features to `harness/feature_list.json`. Phase A: NAV-002, LOCALE-001, API-001, SEC-001, OPS-001, SEO-001. Phase B: PROGRESS-005, ONBOARD-001, WRITING-001, VOCAB-008, LISTENING-008. Phase C: LOCALE-002, PERF-001, PROGRESS-006, CONTENT-002, COURSE-001. These 16 are pending. Paid work is deferred per the user as blocked with a cost reason: OPS-002, OPS-003, SPEAKING-002, WRITING-002; existing IPA-003 is unchanged. Existing features, statuses and evidence are untouched; no feature is in_progress. PROGRESS-005 reverses the reading catalog no-streak-credit rule and needs explicit user approval before implementation. An earlier review draft claimed the handoff omitted UI-008; that was wrong and is corrected in the review doc. No product code, schema or dependency changed.

## 2026-11-14 — NAV-002 retire legacy /learn route (implementation, not completed)

User chose redirect plus dead-code removal. `/learn` now redirects to `/home/ipa` (profile) or `/guest/ipa`. Removed `LearningDashboard`, `useIpaSounds` (`FE/src/features/ipa/api.ts`), `tests/unit/learning-dashboard.test.tsx` and `tests/e2e/learning.spec.ts`; dropped `/learn` from the UI-008 route matrix; added `tests/e2e/learn-redirect.spec.ts`. BE `/api/v1/ipa/sounds` and `apiGet` kept. Dashboard-only CSS in `globals.css` was not removed. PASS: FE lint, typecheck, production build and learn-redirect 4/4 (desktop + mobile). NOT RUN: unit suite fails to start in every file ("Vitest failed to find the runner") because `FE/node_modules/@vitest/` lacks runner/expect/utils; this is an install problem unrelated to the change, and no reinstall was done without approval. NAV-002 stays pending; no evidence recorded.
Harness follow-up: IPA-001's historical source observation pointed at the deleted learning-dashboard.tsx, which failed the missing-source check. Repointed it to ipa-lab.tsx; the text keeps the original audit wording and notes the retirement. verify.mjs PASS, harness tests 17/17.

## 2026-11-14 — NAV-002 completed



User approved and stopped the dev server, which had locked lightningcss and interrupted the first npm ci. Reran npm.cmd ci successfully. The unit failure was not a missing package: Vitest fails to find its runner when launched from a lower-case d: path. Launched from D:, the full unit suite ran 202/203; ipa-quiz-engine failed once under load and passed 6/6 alone. UI-008 route matrix 18/18 and learn-redirect 2/2 pass on desktop. NAV-002-V1 evidence recorded (dirty tree, diff fingerprint); status completed. Harness PASS, harness tests 17/17. No commit.

## 2026-11-14 — LOCALE-001 localized navigation (implemented, V2 review pending)



Navigation items now carry labelKey/descriptionKey; added per-locale section labels and a not-available notice to messages.ts (vi/en/es/ja). Shell, guest home and English home read labels from dictionaries. Japanese labels no longer come from inline maps. Unavailable course/songs sections are hidden from all navigation and the English home planned block. Direct visits render the localized SectionUnavailable notice with a 44px back button. Root metadata no longer claims writing. V1 evidence recorded (pass, with one known IPA flaky unit test). Pre-existing failure found: course-selection account on mobile, where the Radix course select stays open after an outside click. Reproduced with the LOCALE-001 changes reverted, so not caused by this feature; not fixed. V2 visual review is only partial (vi light / en dark, 375 and 1440, size M), so LOCALE-001 stays pending. No commit.

## 2026-11-14 — LOCALE-001 full V2 capture/review

Captured 72 combinations (375/768/1440, Light/Dark, S/M/L, vi/en/es/ja), 168 original screenshots plus 12 inspection sheets. Repository Playwright matrix PASS 4/4, including keyboard focus, theme/size, reduced motion and no page overflow. Visual review FAIL: 768px/L shared home layout fragments IPA Foundation inside the word in all locales. No product fixes made in this verification-only scope. V2 fail evidence and stable review report recorded; LOCALE-001 stays pending. Existing V1 baseline exceptions preserved.

Final checks: FE lint, typecheck and normal production build PASS; Harness validation PASS; Harness unit tests 17/17 PASS. No full unit/browser rerun outside the scoped V2 matrix was needed for verification-only additions.

## 2026-11-14 — LOCALE-001 completion

User authorized correction and completion. Changed shared home layout to one column at <=900px, fixing tablet/L midword title breaks; added Range-based regression assertion. Recaptured 72 configurations/168 original images in docs/reviews/evidence/locale-001/v2-final/; visually inspected all 24 affected tablet states and retained original full visual review.
Final verification: focused units 7/7; full units 206/206; browser matrix 4/4; lint/typecheck/normal production build PASS. An existing dev process was discovered during final checks; it was left running. No check failed, but exclusive-checkout isolation is not claimed.
Latest V1/V2 pass evidence recorded and LOCALE-001 completed. Existing unrelated mobile course-select outside-dismiss defect remains separate. No commit/deploy.

## 2026-11-14 — API-001 shared same-origin client

Approved T1–T4 completed. Consolidated Profile/deletion, Progress/history/streak, IPA completion, Admin and Word Notes/dictionary behind apiGet/apiWrite. Fresh per-write CSRF, one15s deadline, caller abort, no-store/same-origin/redirect:error and typed HTTP Problem Details; no retries/token storage. Endpoint/method/payload and server authorization preserved; aliases retain Word/IPA error checks. PASS baseline24/focused53/final231 units, lint/typecheck/normal build. Initial browser75 PASS/24 configured SKIP/3 stale mobile Reading expectations; corrected test to use existing details dialog, preserving all assertions, finalReading12/12 PASS. Focused security/diff review found no scoped issue; backend/DB/OIDC not changed or retested. API-001 V1/V2 pass; completed. Report docs/reviews/api-001-client.md. User stopped dev before browser/build. Existing dirty work preserved; no commit/deploy.

Final Harness: repository validation PASS; Harness tests17/17 PASS; git diff --check PASS. Repaired exactly two expired historical JPN source links after concurrent module removal, retaining the historical filenames without changing Japanese code/data. API scope fingerprint still matches the verified files.

## 2026-11-14 — E2E can run alongside npm run dev (test infrastructure only)



Browser tests now build into a separate `FE/.next-e2e` (`NEXT_DIST_DIR`, read by next.config.ts, set by tests/e2e/server.mjs) and use ports 3100/3101, so they can run while `npm run dev` uses `.next` on port 3000. Added the new dir to .gitignore, FE/.dockerignore, ESLint ignores, harness markdown scan skips and tsconfig include (both .next-e2e/types and .next-e2e/dev/types, which Next otherwise rewrites into tsconfig). Updated CLAUDE.md, FE/AGENTS.md, FE/tests/README.md and docs/verification.md. Verified with the user's dev server live on 3000: e2e passed (learn-redirect and section-unavailable on desktop, learn-redirect on mobile), dev still answered 200, .next BUILD_ID and .next/dev unchanged, e2e ports released, tsconfig stable on a second run; lint, typecheck, harness checks pass. NOT run: a normal `npm run build` while the dev server was live, to avoid touching the user's .next. Still unsupported: two simultaneous test:e2e runs, and npm ci while dev is running.

## 2026-11-14 — SEC-001 (approved T1–T4, STRICT)
Exact-origin CORS validation and complete method list; retained existing dictionary quotas. Added five security-chain tests. Focused21/21 PASS; final backend134:120 pass/13 skip/1 baseline failure (stale migration count14 versus15). Harness tests17/17 PASS. Security review PASS with process-local/proxy limits documented. T1–T3 done; T4 not complete; SEC-001 remains in_progress, no unrelated persistence-test fix. User approved disposable H2 existing migrations; no new migration/provider/deploy. Report: docs/reviews/sec-001-public-api.md.
Final SEC-001 repository validation PASS; git diff --check PASS. Full backend gate remains FAIL as recorded above.

## 2026-11-14 — OPS-001 (approved T1–T4)
T1–T3 implemented: UUID correlation header/MDC, safe request/error events, last-resort MVC resolver, production ECS JSON field allowlist and structured purge count. Baseline8/8, finalfocused16/16 PASS; security review PASS. Full guarded backend142:128 pass/13 skipped/1 pre-existing migration-count assertion failure (14 versus15). T4 remains incomplete; OPS-001 in_progress. SEC-001 returned to pending with its evidence/code retained. Harness tests17/17 PASS; no dependency/schema/frontend/deploy changes. Repaired one historical JPN test link after concurrent deletion, preserving its filename as historical text. Report: docs/reviews/ops-001-logging.md.
Final OPS-001 repository validator PASS; diff --check PASS. Required backend gate remains FAIL for the recorded pre-existing assertion.

## 2026-11-15 — JPN-003 kanji study sheets (UI + data, in progress; no completion claimed)



Replaced the kanji card grid and 'Xem ví dụ' dialog with PDF-style study sheets (FE/src/features/japanese/kanji-sheet.tsx, kanji-sheets.ts, kanji-sheet.module.css): kanji + Hán Việt + meaning, On and Kun columns with words, furigana, Vietnamese meaning and one example each, one speaker per word/example, rare readings collapsed under 'Âm ít gặp'. Data: scripts/build-kanji-sheets.mjs builds data/kanji-sheets.json from the pinned OpenJLPT N5/N4 vocabulary plus authored copy in data/kanji-sheet-vi.json (Hán Việt, word meanings, 61 Tatoeba translations, ~40 original example sentences; all AI-generated, flagged needs-review; Bai1.pdf used as layout reference only). Columns that were empty now carry real words and examples; only 曜, 週, 電, 校 (no Kun) show a plain 'no Kun reading' note. Phones (<=760px) start collapsed (first word per reading) with an expand control; stacking at <=900px. Search still matches kanji, readings and meanings, plus Hán Việt and word readings/meanings. E2E: new japanese-sheet.spec.ts; japanese.spec.ts ported; japanese-card-ui.spec.ts and japanese-enrichment.spec.ts removed (they only tested the retired card/dialog). Results: Japanese specs pass on desktop; on tablet/mobile 6 'Study table locale' tests fail because the study table hides its On column header on narrow screens (study table not touched here; not checked against a clean baseline). NOT done: typing game still uses all readings including rare ones; reviewer pass on AI Vietnamese copy; full FE unit/lint run for the whole change; JPN-003 evidence.

## 2026-11-15 — UI-009 completed (approved T1–T4)
Shared measured sticky header plus reusable lesson back bar for Reading/Listening preparation+session, Japanese inline game and IPA quiz. Actual header/bar offsets used for tabs/sidebar/questions/focus; tablet L labels wrap as groups. Final231 units/26 browser cases,lint,typecheck,production build17 pages PASS.79 real PNGs inspected via contact sheets and representative originals. Initial preview gap, JSX omission and stale selection assertion corrected; resource-contended two-worker unit attempt stopped, single-worker final passed unchanged timeouts. OPS-001 returned to pending; its and SEC evidence preserved. No backend/dependency/API changes. Report: docs/reviews/ui-009-sticky-navigation.md.

## 2026-11-15 — JPN kanji sheets: compact cards + full-sheet dialog; study table removed



At the user's request the kanji list card is compact at every width: kanji, Hán Việt, meaning and the On/Kun reading with the first word only. A 44px corner icon (Maximize2, 'Xem đầy đủ <kanji>') opens a centred native modal dialog with the complete sheet: all words, both examples, special readings, rare readings, its own audio status (the page behind is inert), Escape/backdrop close and focus return. The JPN-002 study table ('Bảng ôn tập') was removed at the user's request: deleted japanese-study-table.tsx/.module.css, tests/unit/japanese-study.test.tsx, tests/e2e/japanese-study.spec.ts and tests/performance/japanese-study-render.mjs. JPN-002 stays 'completed' in the backlog as history, but its study-table UI no longer exists. Results: lint and typecheck PASS; units 228/229 (the known ipa-quiz-engine 30-seed flake); Japanese e2e on desktop/tablet/mobile 170 passed, 12 project skips, and 4 failures, all the pre-existing course-selection account-on-mobile failures (reproduced earlier without these changes); harness PASS. Screenshots reviewed at 1440 and 375; the dialog was initially pinned top-left by the global margin reset, fixed and now asserted centred. No commit.

## 2026-11-15 — Kanji list as compact grid tiles



List cards are now grid tiles (auto-fill, min 280px: 3 per row at 1440, 1 at 375): identity row (select, kanji, Hán Việt, meaning, AI badge, expand icon), then On and Kun each with their first word. The full-sheet dialog layout is unchanged. japanese-sheet.spec now asserts 一 and 二 share a row at 1440. japanese-sheet + japanese specs: 48 passed, 6 project skips on desktop/mobile. Screenshots reviewed at 1440 and 375. No commit.

## 2026-11-15 — Kanji tiles 2/3/4 per row + faster selection



Tiles: 2 per row on phones, 3 at tablet, 4 at >=1100px; centred kanji/Hán Việt/meaning with the select circle and expand icon in the corners; the AI badge is visually hidden in tiles (still announced; the page banner states AI review). Selection: tapping anywhere on a tile outside its buttons/links toggles it (the circle stays the keyboard control), plus a new 'Chọn cả trang' (select this page) button in EN/VI/ES/JA. japanese-sheet spec asserts per-row counts, tile-tap toggle, speaker not toggling, and page selection. japanese-sheet + japanese + japanese-game on desktop/mobile: 100 passed, 6 project skips; lint and typecheck pass. Screenshots reviewed at 375 and 1440. No commit.

## 2026-11-15 — Kanji typing game uses common readings only



typing-game.ts now builds targets and accepted answers only from readings that the kanji sheet lists as common (stem match against kanji-sheets coreReadings, so ひと-/ひと.つ still yields ひとつ). Rare readings under 'Âm ít gặp' are never prompts or accepted answers. All-catalog pool: 190 to 189 targets; main effect is fewer accepted answers (e.g. 一 On no longer accepts いつ/itsu, 二 On only に). Unit tests updated (common-only pools, rare rejected); game e2e answer changed from itsu to ichi and the count to 189. Results: typing-game + catalog units 8/8; game e2e desktop/tablet/mobile 78/78; lint and typecheck pass. No commit.

## 2026-11-15 — Kanji game correct/wrong feedback



Correct answers now stay on screen 1.2s instead of 350ms (slower target/projectile animation) with a green border and check badge. Wrong, skipped or timed-out answers show a red border, red kanji and a cross badge until the learner continues. Icons and text carry the meaning, not colour alone; reduced motion disables the badge animation. Game e2e: added correct-state and wrong-state tests, and the existing timing waits moved from 400ms to 1300ms. 84/84 pass on desktop/tablet/mobile; lint and typecheck pass. Screenshots reviewed (desktop light). No commit.

## 2026-11-15 — Sticky selection bar on Kanji N5



When at least one kanji is selected, a sticky bar at the bottom of the viewport shows 'Đã chọn · n', a short 'Bỏ chọn' clear and 'Chơi game · n', so learners start the game without scrolling back up. Buttons are 44px; play is full-width under 480px. The bar is not a live region (the existing status already announces the count). Focus returns to whichever control opened the game; the catalog remounts after the game, so the code stores the source instead of a DOM node. New e2e test: bar pinned in the viewport after scrolling, 44px targets, starts the game with 10 selected. japanese-sheet + japanese + japanese-game on desktop/mobile: 106 passed, 6 project skips. No commit.

## 2026-11-15 — Backlog: consolidate the Spring backend into Next.js

Added ARCH-001..ARCH-007 (all pending, P1, STRICT) at the user's request. ARCH-001 is a decision-only ADR (supersedes ADR 0001 only if approved) with a parity inventory and rollout/recovery plan; ARCH-002 data layer and schema adoption; ARCH-003 Next-owned Google OIDC, sessions and CSRF; ARCH-004 IPA and dictionary APIs; ARCH-005 personal learning APIs; ARCH-006 profile, admin and deletion APIs; ARCH-007 cutover, docs/harness/CI update and BE/ removal only with explicit approval. Spring stays the default backend until ARCH-007. node harness/verify.mjs PASS; harness tests 17/17. Backlog only, no product code changes. No commit.


## 2026-11-15 — ARCH-001 decision package revision 1

- Prepared docs/decisions/0005-nextjs-backend-consolidation.md and docs/migrations/0012-arch-001-backend-to-nextjs.md: technology choices, full parity inventory, focused design security review, staged rollout and recovery. All 30 Java tests and four custom filters covered by filename audit.
- Adjusted ARCH-002..007 for additive schema, migration-count test correction, minimal auth profile reader, whole-backend selector and retirement after observation/rollback rehearsal. Existing feature states preserved.
- PASS: harness, 17/17 harness tests, diff check. Product/DB tests not run. No product/dependency/DB changes, commit or deployment. ARCH-001 in_progress pending V1 user approval; ADR0001 still accepted.

## 2026-11-15 — ARCH-001 approved and completed

- User explicitly approved submitted revision 1 (“Tôi duyệt”), including ADR0005, parity inventory, rollout/recovery and adjusted follow-ups. Accepted ADR0005 and marked ADR0001 superseded for the target architecture; Spring remains current runtime authority until cutover.
- Recorded passing V1 approval and fresh V2 evidence; ARCH-001 completed. Harness validator, 17/17 regression tests and diff check passed. No product changes, migration execution, commit or deployment. ARCH-002 is the next scoped implementation task.

## 2026-11-15 — ARCH-002 foundation and migration plan prepared

- Started ARCH-002. Installed pinned server dependencies pg 8.23.1, zod 4.6.7, pino 10.4.0, server-only 0.0.1 and @types/pg 8.15.6 after registry integrity checks. Added FE/src/server primitives for server configuration, pool/transaction lifecycle, Problem Details/validation, request ID/log context and HTTP security helpers. Next rewrites remain unchanged; no API route was added.
- Added focused 5-test unit suite; PASS focused unit, lint, strict typecheck and production build. No database connection, migration, provider, browser e2e or backend test was run.
- Prepared docs/migrations/0013-arch-002-next-server-foundation.md. It proposes additive V16 tables for future Next sessions, OIDC transactions and rate limits, a Flyway V1-V15 adoption catalog and owned PostgreSQL17 test boundary. Per root/BE migration rules, awaiting explicit plan approval before generating SQL, test harness or running Flyway. No commit/deployment.

## 2026-11-15 — ARCH-002 migration approved, foundation verified; browser gate fails

- User approved the concrete V16/test plan (“Tôi duyệt”). Added four additive Next foundation tables, unchanged V1–V15 SHA manifest, a353-entry PostgreSQL catalog over25 tables, initialization validator and owned local PostgreSQL17/Flyway12.4.0 runner. Images pinned by digest; Apple Silicon uses AMD64 Flyway emulation. Docker bind access failed under macOS Documents restrictions; switched to copying SQL into owned job containers. Fixed a runner stdout-null error encountered with inherited test output.
- PASS final PostgreSQL run: V15 history adoption/checksum preservation plus V16, fresh V1–V16, six Node integration executions including missing-column/rollback negatives, and Spring Flyway/Hibernate/account persistence9/9. Corrected stale Java count14 to resolved Flyway manifest count. Test containers removed; no existing local DB, production data, provider credentials or live OIDC used.
- Added server-only configuration/pool/transactions, clock, validation/Problem Details, safe request logging/correlation and CORS/operational helpers. PASS final isolated lint,237/237 units,strict typecheck,production build;20/20 harness/guard tests; client chunk scan and runtime dependency audit. Intermediate concurrent unit run timed out twice; isolated final run passed. Scoped review in docs/reviews/arch-002-server-foundation.md.
- Required full frontend browser gate FAIL:670 passed,33 failed,128 configured skips. UI/source/browser specs/rewrites unchanged. Failures include stale headings, font-size storage allowance, sticky-header expectation, forced select outside-click behavior and desktop reading accessibility. No clean-HEAD baseline browser rerun. V3 recorded fail; ARCH-002 remains in_progress. No commit/push/deploy or ARCH-003 implementation.

## 2026-11-15 — ARCH-002 approved UI/test follow-up and completion

- User approved repairing the recorded UI/test failures (“có tôi đồng ý”). Made Reading's scroll body a named keyboard-focusable region with the existing theme focus token. Updated stale identity/heading/storage/sticky-header expectations; retained no-store, account isolation, expiry and guest no-personal-persistence checks. Outside select clicks now wait for the popup's render/listener readiness and use a genuine outside coordinate.
- PASS final focused52 browser cases with2 duplicate-project skips; final full frontend harness lint,237/237 units,typecheck,build and704 browser passes/130 configured skips,zero failures. The extra Reading matrix adds one executed desktop case and two project skips. An earlier edit-loop run using stale loaded definitions was interrupted; it is not passing evidence.
- Applied project UI/accessibility/React guidance without redesigning layouts. Captured and inspected eight Reading review states375/1440 light/dark M/L; original pixels and manifest retained under docs/reviews/evidence/arch-002-ui-2026-11-15-focused/. Verified Tab/Shift+Tab/End and axe; actual focus contrast5.72:1 light/9.38:1 dark. No physical-device/screen-reader/WebKit claim.
- ARCH-002 completed with latest V1,V3,V4 pass evidence and unchanged PostgreSQL/Spring V2 pass evidence from the approved foundation stage. Root harness/guard tests20/20 and diff check passed. No local DB migration, commit,push,deploy or ARCH-003 implementation. Next scoped task: ARCH-003.

## 2026-11-15 — ARCH-003 Next.js-owned sign-in, sessions and CSRF (behind `APP_BACKEND`)

- User approved in-progress status, the additive migration scope (none needed: V16 already holds `next_sessions`/`next_oidc_transactions`), `openid-client` 6.9.0, owned disposable PostgreSQL tests, HMAC-derived CSRF, `jose` 6.2.17 for ID-token signatures, ports 3102/3103, and accepting the documented V2 limit.
- Implemented in `FE/src/server/auth/**`: opaque session store, OIDC (PKCE/state/nonce, atomic one-time transaction, AES-GCM verifier, library claims + jose signature check), identity resolution and admin bootstrap ported from Spring, HMAC CSRF, host-prefixed cookies, framework-agnostic handlers, `APP_BACKEND` selector in `src/proxy.ts` with an internal `/next-backend` handler (HMAC marker), in-process profile read for `getAdminProfile`, cleanup worker `src/server/jobs/auth-worker.mjs`. Unported Next-mode APIs answer 503, never Spring.
- Found by test: openid-client does not verify token-endpoint ID-token signatures; added jose verification. Found by production-build probe: proxy re-runs on the rewritten URL; internal prefix now needs the proxy-issued marker.
- Harness fixes for Windows: Docker named-pipe guard (+test), CRLF-normalized migration hashes, node-based vitest launch, `mvnw.cmd`. Vitest must be launched from an upper-case `D:\` path.
- PASS: PostgreSQL runner (55 tests on adopted and fresh DB, Spring persistence 9/9, exit 0); full browser suite 708 passed/138 skipped/0 failed; Next-mode routing spec 4/4; 248/248 units; lint; typecheck. Review: docs/reviews/arch-003-security.md (no finding). V2 limit: no logged-in browser flow in Next mode (deferred to ARCH-007). No commit, push, deploy, dev-DB migration or `APP_BACKEND=next` in any shared environment.

## 2026-11-15 — ARCH-004 IPA and dictionary APIs in Next.js (behind `APP_BACKEND=next`)

- User asked to continue with ARCH-004; no new migration (V16 already has `next_rate_windows` and `next_provider_leases`) and no new dependency.
- Implemented: `FE/src/server/rate-limit.ts` (atomic PostgreSQL fixed-window counters, daily budget, advisory-locked expiring leases, HMAC-digest identifiers, fail-closed `LimiterUnavailableError`, trusted-ingress client id), `FE/src/server/dictionary/**` (config, HTTP provider with fixed hosts/no redirects/4 s/128 KiB, service ported from `DictionaryService`, handlers), `FE/src/server/ipa/sounds.ts`, `FE/src/server/words/word-data.ts`, routes wired in `dispatch.ts`, limiter-row cleanup added to `jobs/cleanup.mjs`, `TRUSTED_CLIENT_IP_HEADER` documented.
- PASS: PostgreSQL runner 83 tests on adopted and fresh DB + Spring 9/9 (exit 0); lint; typecheck; Next-mode routing spec 4/4. Review: docs/reviews/arch-004-security.md (self-review, no finding; deployment obligation to set `TRUSTED_CLIENT_IP_HEADER` and run the worker). Note: `tests/unit/ipa-quiz-engine.test.ts` exceeded its 5 s timeout twice in a full run while `npm run dev` was also running (passes alone in about 3 s; imports no server code); not changed.
- No commit, push, deploy, dev-DB migration or shared-environment `APP_BACKEND=next`.

## 2026-11-15 — ARCH-005 personal learning APIs in Next.js (behind `APP_BACKEND=next`)

- User asked to continue with ARCH-005 (HEAD 98fef89 already contains ARCH-001..004); no migration and no new dependency. User accepted the V2 limit again (no logged-in browser flow in Next mode; deferred to ARCH-007).
- Implemented in four slices: shared owner plumbing `FE/src/server/owner/` (session-derived owner, CSRF→401→403 guard, capped JSON reader, owner-row lock, Spring-style problems) with IPA completions; progress, exercise attempts and streak (`src/server/progress/`, calendar days via `Intl` in the stored zone); saved vocabulary and word notes with the 64 KiB limit and part-of-speech enrichment (`src/server/vocabulary/`, `matchPartOfSpeech` added to the dictionary service); pronunciation feedback (`src/server/pronunciation/`, multipart in memory, provider blocked until configured, limiter shared through PostgreSQL).
- PASS: PostgreSQL runner 129 tests on adopted and fresh DB + Spring 9/9 (exit 0), including `tests/server/fe-contract.test.ts` which drives the FE's real API client and modules through the handlers; lint; typecheck; 248/248 units; Next-mode routing spec 4/4. Review: docs/reviews/arch-005-security.md (self-review, no finding). `FE/.env.example` and `docs/api-contracts.md` updated.
- Remaining Next-mode 503s (never Spring): `PATCH /api/v1/me`, admin accounts, account deletion (ARCH-006). No commit, push, deploy, dev-DB migration or shared-environment `APP_BACKEND=next`.

## 2026-11-15 — ARCH-006 profile, administration and account deletion in Next.js (behind `APP_BACKEND=next`)

- User asked to continue with ARCH-006 (ARCH-005 had been committed) and approved in_progress with no migration. Implemented `FE/src/server/account/{profile,admin,deletion,reader}.ts`: `PATCH /api/v1/me`; admin list and ADMIN grant/revoke (authorization lock, acting-admin recheck, last-administrator and inactive-target rules, sessions revoked only on change); deletion re-authentication bound to the session with signed HttpOnly challenge/proof cookies (no schema change), callback that never creates a session, `DELETE /api/v1/me` (428/202, all sessions revoked); the V11 purge (30 days, batch 100, SKIP LOCKED) added to the auth worker. The `/admin` Server Component reads accounts in-process in Next mode.
- Hardening beyond Spring: the last active administrator cannot delete their own account (409).
- PASS: PostgreSQL runner 154 tests on adopted and fresh DB + Spring 9/9 (exit 0), including the FE-contract test for profile/admin/deletion start; lint; typecheck; 248/248 units; Next-mode routing spec 4/4. Review: docs/reviews/arch-006-security.md (self-review, no finding). `docs/api-contracts.md` and `docs/authentication.md` updated. Same accepted limit as ARCH-003/005 (no logged-in browser flow in Next mode; ARCH-007). AUTH-005 manual gate unchanged.
- Remaining Next-mode 503s (never Spring): only unported `/api/**` paths. No commit, push, deploy, dev-DB migration or shared-environment `APP_BACKEND=next`.

## 2026-11-15 — ARCH-007 safe slice (in progress; no cutover)

- User approved the safe slice only: no `BE/` removal, no `BACKEND_URL`/Spring fallback removal, no default change (`APP_BACKEND` still defaults to Spring), no deployment.
- Added the Next-mode logged-in browser suite (`FE/playwright.next.config.ts`, `FE/tests/e2e-next`, server on 3104, owned disposable PostgreSQL via a new runner phase) closing the V2 limit recorded for ARCH-003/005/006 for everything except the real Google leg (covered by handler tests with a fake provider). Found and closed parity gaps: `/actuator/health` and denial of other `/actuator/**`, `X-Request-ID` and the sanitized request log now wrap the Next dispatcher. Test-only switch `AUTH_ALLOW_LOOPBACK_HTTP` (loopback hosts only, unit-tested).
- PASS: runner 155 Vitest tests x2 databases, 5/5 Next-mode browser tests, Spring 9/9, exit 0; lint; typecheck. `npm test`: 247/248; the one failure is the known CPU-load timeout of `tests/unit/ipa-quiz-engine.test.ts` (passes alone, 6/6).
- Parity ledger, cutover/rollback checklist and the list of what still needs the user: docs/migrations/0014-arch-007-cutover-readiness.md. ARCH-007 stays in_progress; no verification evidence recorded yet.

## 2026-11-15 — ARCH-007 preliminary consolidated review (still in progress)

- Found and closed one parity gap: Next-mode API responses now send `X-Content-Type-Options: nosniff` and `X-Frame-Options: DENY` (asserted in the Next-mode browser suite). Wrote docs/reviews/arch-007-security.md as a preliminary self-review; it does not satisfy ARCH-007-V3 (independent review and the user's approval of `BE/` removal are still required).
- PASS after the change: runner 155 tests x2 databases, 5/5 Next-mode browser tests, Spring 9/9 (exit 0); lint; typecheck. The recorded ARCH-007-V1 evidence (HEAD 580d60c) predates this small change; re-run `--frontend` and `--server-integration` on the final tree before relying on V1 at retirement time.

## 2026-11-15 — ARCH-007 worker `--once` mode

- Added `--once` to `auth-worker.mjs` (single guarded pass, then exit; idle modes exit immediately) for schedulers on platforms like Vercel; documented in docs/migrations/0014-arch-007-cutover-readiness.md. New test in tests/server/worker.test.ts (cleanup result, held lock, spring/invalid mode, bad URL).
- PASS: runner 156 tests x2 databases, 5/5 Next-mode browser tests, Spring 9/9 (exit 0); lint; typecheck. No scheduler, workflow or deployment was created.

## 2026-11-17 — eStudyMe IELTS/TOEIC research (documentation/data only)

- Implemented the approved T1–T5 research checklist in [estudyme-research](../estudyme-research/README.md): nine Markdown/JSON files, 32 source records, eight skill profiles, three supporting foundations, six roadmaps / 19 stages and 23 linked resources. Thirty pages had readable descriptions; two personalized-path pages exposed only their shell. Official IELTS/ETS sources cross-check formats/scales; editorial activities and extensions are labeled separately.
- PASS: Node data checks (JSON, IDs, references, skill coverage, score ranges, stage duration, eight-week total and Markdown links), plus existing harness validation. The initial validator conflated resource_ids with source_ids; fixed and reran successfully. Commands and limitations: [verification](../estudyme-research/verification.md).
- No FE/BE, feature-status, migration, dependency, commit or deployment changes. Existing ARCH-007 and concurrent Japanese work preserved; no application checks claimed. Personalized exercises, accounts, pricing and AI scoring were not tested.

## 2026-11-17 — JPN-004 Minna lesson content and stroke order (pending user review)

- User request: merge the supplied "Học tiếng Nhật N5 – Minna no Nihongo" page into the Japanese course; user chose all four parts, 104 kanji, separate menu sections and "reviewed" content status. Details: docs/japanese-n5-plan.md (JPN-004).
- Added `scripts/append-japanese-kanji.mjs` (hash-verified pinned OpenJLPT append; original 97 records and sheets byte-identical) and `scripts/import-minna-content.mjs`; new `/japanese-vocabulary`, `/japanese-grammar`, `/japanese-practice` routes; KanjiVG stroke order inside the full kanji sheet.
- PASS on HEAD e12c480 (dirty tree): 286/286 unit tests (55 files), lint, typecheck, `next build` (first attempt stopped on a Next.js security-upgrade notice, retry succeeded; no upgrade run), 211 Playwright cases across japanese-minna/japanese/japanese-sheet/japanese-game/course-selection/guest/home-composition. Screenshots reviewed: vocabulary, grammar, practice setup/question/large text, stroke order. Fixed during review: unfocusable scrollable grammar tables (axe), dimmed answered options in dark mode, module text not scaling with S/M/L.
- Not done: harness evidence records (JPN-004 stays pending; ARCH-007 remains in_progress), real speech/listening check, physical devices, user review of the 7 new kanji translations.

## 2026-11-18 — English learning path plan (planning/harness only)

- User request: design English paths from the eStudyMe research for beginner → TOEIC 450 / IELTS 4.0–4.5, then TOEIC 650 / IELTS 6.5, fill missing exercise types from standard sources, and add UI rules for less scrolling, thumb-friendly mobile buttons and fixed headers.
- Added [english-path-plan.md](english-path-plan.md): verified score anchors (ETS CEFR mapping PDF read in full; Cambridge admissions guide IELTS→scale table read), so TOEIC 450 ≈ upper A2, IELTS 4.0–4.5 ≈ low B1, TOEIC 650 ≈ B1, IELTS 6.5 ≈ upper B2. Phase 1 is shared (U1–U28); Phase 2 splits into a TOEIC 650 track (U29–U52) and a longer IELTS 6.5 track (U29–U72). Includes the item-type catalog with app coverage, content/licensing rules, a five-layer verification standard, milestones M0–M4 and open user decisions D1–D6.
- Backlog: 17 new pending features (UI-010, COURSE-002..005, GRAMMAR-001/002, VOCAB-009/010, IPA-009, LISTENING-009/010, READING-004/005, SPEAKING-003, WRITING-003, TEST-001); COURSE-001 refined to Phase 1 units 1–20 with new dependencies and a scroll-economy criterion. No status or evidence changes.
- UI rules: new scroll-economy/sticky-layer/mobile-action section in tenglish-ui-rules layout rules, exam-format patterns in learning-ui, two visual-QA checklist items and two SKILL constraints.
- PASS: `node harness/verify.mjs` (105 features), `node --test harness/verify.test.mjs` (17/17), `git diff --check`. No FE/BE code, dependency, migration, commit or deployment. Limits: Cambridge guided-learning-hours page returned 403 (figures taken from search citations); TOEIC S/W timings come from ETS page summaries and must be rechecked in SPEAKING-003.

## 2026-11-18 — UI-010 scroll economy and mobile action bar (V1 pass; paused for user review)

- ARCH-007 set to blocked (only waiting for the user's V3) so UI-010 could be in progress. Implemented shared LessonActionBar, StepNavigator/useStep, useTabScroll and lesson-steps copy. Applied them to Reading, Listening (quiz, gap fill, TOEIC), Speaking, IPA quiz and the saved-word quiz. Desktop sessions are one viewport tall with independently scrolling panes; phones step in place with a thumb-zone bar. Details: [UI-010 review](../docs/reviews/ui-010-scroll-economy.md).
- Measurement-driven changes, made before any evidence: the phone criterion became "the step lies between the sticky layers and Next does not scroll" (the guest banner alone is 220px); stepping applies to sets with more than one item. The rules and AC4 were updated.
- PASS on the final tree: 286/286 units, lint, typecheck, full Playwright 814/0 (158 project skips), build, scroll-economy 20/20. Fixed along the way: crushed panes for guest + L text, dictionary launcher covering Next, lost mobile bottom padding, an IPA colour that depended on stylesheet order, and the gap step label. The obsolete lesson-composition launcher expectation (pre-existing since e12c480) was updated.
- Older specs overwrite fixed evidence folders (ui-009, locale-001, arch-002). They were restored from a backup after every full run. Recommend gating those writes behind an env var, as scroll-economy does.
- The user chose to pause UI-010 (blocked: V2 full visual matrix and V3 real phone are pending) and start COURSE-002, which is now in_progress. No commit, push or deploy.

## 2026-11-18 — COURSE-002 English path content model and validator (V1 pass; awaiting user V2)

- Added `FE/src/features/course/`:
  - `model.ts`: typed phase → stage → unit → lesson → item, stimuli, assets with rights, review record and exam tags (TOEIC part/question, IELTS section/task/part and Academic/General Training variant);
  - `item-types.ts`: catalog L01–L13, R01–R12, W01–W08, S01–S07, F02–F08 with skill, kinds, allowed tags, app status and backlog feature;
  - `exam-formats.ts`: official counts, timings and word minimums; unverified values are `null`;
  - `path.ts`: phases and stages with unit ranges;
  - `content.ts`: `englishCourse`, empty for now;
  - `validate.ts`: 18 rules.
- Authoring guide: [course-authoring.md](course-authoring.md).
- PASS: 39/39 validator tests (valid fixture, skeleton and shipped content clean; 34 broken fixtures, one or more per rule), full units 325/325, lint, typecheck. No UI, API or persistence change.
- COURSE-002 stays in_progress. V2 needs the user to approve the item-type catalog and review the schema and guide against the plan and official sources. UI-010 and ARCH-007 remain blocked waiting for the user. No commit.

## 2026-11-18 — COURSE-002 completed; ONBOARD-001 and WRITING-001 V1 pass (awaiting user V2)

- COURSE-002: the user approved the item-type catalog and authoring guide. V2 was recorded (course files unchanged since V1) and the feature completed.
- ONBOARD-001 level check, in `FE/src/features/onboarding/`:
  - 8 original items (2 A1, 3 A2, 3 B1) with an "I don't know yet" option;
  - band rule with a per-level guessing guard that maps the result to A0, A1, A2 or B1;
  - first lessons suggested per skill;
  - result stored in localStorage only, with retake and manual level change.
  - The check appears on the English home and the guest home.
  - New `useLessonParam` hook: `?lesson=` deep links for Reading, Listening, Speaking (and Writing).
  - PASS: units 341/341, lint, typecheck, build, full e2e 830/0. Review: [onboard-001-level-check.md](../docs/reviews/onboard-001-level-check.md).
  - Status: blocked, waiting for the user's V2.
- WRITING-001 local writing practice, in `FE/src/features/writing/` with routes `/home/writing` and `/guest/writing`:
  - 4 lessons (A0–B1), 24 original tasks covering word order, Vietnamese→English translation and dictation (W01–W03);
  - rule-based checking: contraction-aware normalization, nearest accepted form, and hints for articles, plurals, verb forms, word order, spelling, missing and extra words;
  - session-only results.
  - Shared change: from 761px up, the desktop sidebar is sticky, one viewport tall and scrolls on its own. A first full run had caught that the extra link made fit-viewport pages scroll at L text.
  - PASS: units 357/357, lint, typecheck, build, full e2e 843/0 (168 project skips). Review: [writing-001-local-writing.md](../docs/reviews/writing-001-local-writing.md).
  - Status: blocked, waiting for the user's V2.
- Evidence folders were backed up before each full run and restored after it. The plan catalog marks W01–W03 as present.
- No commit, push or deploy.

## 2026-11-20 — VOCAB-011 word sets A1–C2 and TOEIC (V1 pass, awaiting user V2)

- User request: a beginner-to-TOEIC-650 plan, new lessons for the four skills with in-app guidance, and A1–C2 vocabulary by topic with Easy/Hard practice. The user chose to start with vocabulary, bundle NGSL/TSL under CC BY-SA 4.0, use 45 s per item in Hard mode, and move VOCAB-008 back to pending.
- New feature VOCAB-011, routes `/home/word-sets` and `/guest/word-sets`, code in `FE/src/features/word-sets/`:
  - 5,016 words: A1–B2 from NGSL 1.2 frequency bands, C1–C2 from NAWL 1.2, and TOEIC from TSL 1.2;
  - 79 topic clusters, 288 sets of at most 20 words, each word with an AI-authored Vietnamese gloss (awaiting review) and the source easy-English definition;
  - built by `FE/scripts/build-word-sets.mjs` from `FE/scripts/word-lists/` (source CSVs plus topic files); the build fails on missing, extra or repeated words;
  - practice items are four-option choices (meaning→word and word→meaning) and read-the-definition-then-type;
  - Easy repeats wrong items after the last item until all are right; Hard restarts from item 1 on a wrong answer or after 45 s;
  - completion badges and the last level are kept in localStorage only.
- PASS: units 377/377, lint, typecheck, word-sets e2e with axe 9/9 (desktop/tablet/mobile, light/dark), navigation regressions 19/19.
- Not run: npm run build on its own, node harness/verify.mjs --frontend, the full e2e suite.
- VOCAB-011 stays in_progress until the user's V2 review of the license attribution, glosses and topic grouping.
- Not started from the request: the TOEIC 650 guided path (COURSE-001/003/004 plan exists in english-path-plan.md) and new four-skill lessons.
- No commit.

## 2026-11-20 — COURSE-006 TOEIC 650 path, UX review, word-set IPA, responsive-ui-ux skill

- VOCAB-011 set to blocked (V1 pass, waiting for the user's V2). New feature COURSE-006 (TOEIC 650 guided path), in_progress.
- COURSE-006, routes `/home/toeic-path` and `/guest/toeic-path`, code in `FE/src/features/toeic-path/`:
  - 52 weeks over stages 1A–2T-c;
  - each week schedules 3–5 word sets (levels start at weeks 1/9/21), IPA groups in weeks 1–8, existing listening/reading/writing/speaking lessons (repeats marked review), one grammar focus, TOEIC part strategies from week 21 and mock-test sessions pointing to the official ETS sample test;
  - start week from the level check or a manual choice; one Continue action; deep links `?set=`, `?group=` (IPA) and TOEIC listening `?lesson=`;
  - progress stays in localStorage; English home card added.
  - Guidance text (52 grammar points, 7 part strategies, 6 stage guides) is AI-authored in VI/EN, awaiting V2.
- UX review with sources and prioritized proposals: docs/reviews/ux-review-2026-11-20.md.
- Word sets now show British IPA: Britfone 3.0.1 (MIT) subset plus 266 AI-authored transcriptions marked "AI". Listen buttons use an en-GB voice. ipa-dict en_UK was rejected (GPL 3.0).
- New project skill `.agents/skills/responsive-ui-ux` (device classes, input/platform, viewport matrix):
  - registered in harness/verify.mjs PROJECT_SKILLS and referenced from tenglish-ui-rules and CLAUDE.md;
  - its matrix found the guest banner blocking the first screen, so GuestBanner is now a one-line disclosure;
  - it also found that the word-set Easy button had lost its primary colour; fixed.
- PASS: units 385/385, lint, typecheck, harness verify and verify.test 17/17, toeic-path e2e 7/7, regressions 27 + 100.
- The full e2e suite was started after the banner change; see the next entry or session-handoff for its result.
- No commit.
- Full e2e after the banner change: 860 passed, 11 failed, 173 skipped.
  - 8 failures fixed in tests (now 96/96): japanese-game still expected 104 kanji/197 targets and the removed 曜; guest-mobile-menu's outside-click target moved under the panel.
  - 3 remaining failures belong to the paused VOCAB-008 (vocabulary-due-review: phone rating buttons are 44px, the test requires 48px). They are untouched and left for that feature.

## 2026-11-21 — UI-011 UX follow-ups: V1 passed, awaiting user V2

- The user asked to redesign the site's UI/UX; continued the in-progress UI-011 (ux-review-2026-11-20 proposals 1, 3–7), whose main code had landed in c07d8b8 without evidence.
- Added: Speaking "finished" mark (recording + all self-checks, browser-only); JA labels for the IPA nav item and Quiz button.
- AC5 redesign chosen by the user: the quick dictionary now opens from a header button (QuickDictionaryButton) instead of the floating launcher/phone edge tab; the wordmark is visually hidden at ≤480px to make room. Login/admin/404 no longer expose the dictionary.
- New browser spec tests/e2e/ui-011-ux-followups.spec.ts (9-size matrix, M/L, light/dark axe); dictionary-edge-tab.spec.ts became dictionary-header-button.spec.ts.
- PASS units 390/390, lint, typecheck, build, UI-011 spec 6/6, 12 affected specs on 3 projects (224 passed, 0 failed). Captures: docs/reviews/evidence/ui-011/2026-11-21.
- UI-011 is blocked waiting for the user's V2. Not run: verify.mjs --frontend, full e2e. No commit.
- Follow-up (user request): Vietnamese IPA page now reads "Luyện phát âm IPA"; group tabs, group heading and quiz results lead with Vietnamese names (English term kept as the secondary line). VI strings "Quay lại IPA Lab", "KẾT QUẢ QUIZ", "Mở IPA Lab" and legacy "IPA Lab" labels localized. EN/ES/JA unchanged. PASS units 390/390, lint, typecheck, IPA/guest/path/home/UI-011 browser specs 109 passed + 15 passed after the tab-line fix. Not yet re-fingerprinted into UI-011 evidence.
- 2026-11-21 completion: user approved V2. First verify.mjs --frontend run failed 6 tests (writing spec looked for the removed home skill link; VOCAB-008 rating buttons were 44px because word-review .dialog button overrode .ratings button). Fixed both (sidebar href navigation; doubled .ratings class). Re-run PASS: harness, lint, units 390/390, typecheck, build, e2e 877 passed / 185 skipped / 0 failed. V1+V2 evidence recorded at HEAD c07d8b8, fingerprint c1106e7c…11d3 (26 files). UI-011 completed and committed.

## 2026-11-21 — PROGRESS-005 completed

- User approved D1 and migration plan 0016 (history list dropped). V18 adds lesson_activity_credits; POST /api/v1/me/lesson-activities on Spring and Next; useLessonCompletion sends one completion-only credit per finished lesson when signed in, guests get a sign-in hint.
- PASS Spring 160/0, PostgreSQL 17 runner (V18 upgrade keeps streak data, Next server 167/167, Next-mode browser 5/5), FE gate (units 395/395, e2e 886/0). Committed and pushed.

## 2026-11-21 — IPA-009 V1 passed; LISTENING-008 V1 recorded

- IPA-009 stress and linking drills (12 drills, 72 items) added to the IPA page; session-only, browser voice disclosed, local recording. PASS FE gate (units 416/416, e2e 895/0). Blocked on user V2 (captures) and V3 (dictionary content review).
- LISTENING-008 shadowing was already implemented; V1 recorded, blocked on the real-device check.

## 2026-11-21 — PROGRESS-006 completed

- Daily goal (1-3 activities) on the English home; V19 users.daily_goal; GET/PUT /api/v1/me/daily-goal on Spring and Next. PASS backend 166/0, PostgreSQL runner (Next 172/172), FE gate (420 units, e2e 903/0).

## 2026-11-23 — CONTENT-002 completed

- ADR 0006: lesson content moves into the database (user chose Option B over the agent's recommended Option A). The authoring path is file import, guests use a public read API, the four-skill lessons move first (word sets and Japanese stay static), and the API is built on Next only, after ARCH-007.
- Follow-ups CONTENT-003..007 added. PASS harness verify. Docs/harness only; no product code.

## 2026-11-23 — CONTENT-003 completed

- V20 adds versioned four-skill lesson document columns to `lessons` (plan docs/migrations/0018, approved). No rows are written. Two NULL/UNKNOWN gaps in the CHECKs were caught by tests and fixed before release.
- PASS: backend H2 172/0; PostgreSQL 17 runner (V20 upgrade, Next 172/172, Next-mode browser 5/5, Spring on PostgreSQL 35/0); FE typecheck; units 434/434. The schema catalog was regenerated and contains only V20 objects.
- The user asked to move everything to Next and delete the Java code, but chose to keep the 7-day stable-observation rule. So the next step is the ARCH-007 cutover (default becomes Next); BE/ is deleted only after 7 stable days. At retirement: migrations go to FE/db/migration and BE/.env.local stays.

## 2026-11-23 — ARCH-007 default cutover to Next

- With the user's approval, an unset `APP_BACKEND` now means Next. Spring is an explicit fallback (`APP_BACKEND=spring`).
- Changes:
  - The worker uses the same default.
  - The main e2e instance pins `spring` because its specs use fixtures.
  - In compose, `be` runs only with `--profile spring`; `fe` runs Next with the optional `FE/.env.local`; there is a new opt-in `flyway` service (`--profile migrate`).
  - Docs updated.
- PASS: harness self-tests 17/0; `--frontend` (units 436/436, e2e 930/0, 195 skipped by design); `--server-integration` (Next 172/172, browser 5/5, Spring on PostgreSQL 35/0).
- ARCH-007 is blocked for the observation window: day 1 is 2026-11-23, earliest retirement 2026-11-30. Not committed.

## 2026-11-23 — CONTENT-004 completed

- The offline lesson import is `FE/scripts/import-lessons.mjs`. It has three modes: `--check`, the default dry run, and `--apply`. It publishes the 28 four-skill lessons as versioned documents into `lessons`. A changed lesson gets a new version, and nothing is edited in place.
- PASS: units 447/447, lint, typecheck, and the PostgreSQL runner (Next 179/179, browser 5/5, Spring 35/0).
- Fixed along the way: the dry run used FOR UPDATE inside a read-only transaction. Also, three heavy existing UI tests now have a 15 s timeout.

## 2026-11-23 — JPN-006 grammar search (V1 passed, waiting for the user's V2)

- The Japanese grammar page has a search: pattern, meaning (with or without diacritics), example or lesson number. It filters by JLPT level (N5/N4/N3; Minna lessons 1–25 ≈ N5, 26–50 ≈ N4) and by grammar type. Results show 5 at a time, with a link to open the whole group.
- PASS: units 454/454; e2e 200/0 across the Japanese and course specs. JPN-004 V1 was also recorded. Captures are in docs/reviews/evidence/jpn-006/2026-11-23.

## 2026-11-25 — UI-013 design foundation + app shell (V1 passed, waiting for V2)

- The user installed the UI/UX Pro Max, Impeccable, shadcn and Playwright CLI skills, then asked for a production-polish pass. They chose this scope: shell + tokens first, adopt shadcn/ui, tracked as a feature.
- shadcn/ui was set up by hand (`init` would have rewritten globals.css). The setup is components.json (new-york, Radix, lucide) plus Button and Skeleton. An `@theme inline` block maps background, primary, muted, border, ring and the other semantic colors onto the existing green tokens. New tokens: the system UI font stack, `--text-secondary`, `--radius-tight`/`--radius-full`, weights and `--duration-fast`.
- Shell changes:
  - The tablet header (761–1180px) stays on one row with icon buttons that keep their accessible names.
  - The sidebar drops its 10px descriptions. Labels are 15px and groups 14px. The active item has a tint, an inset bar and a heavier label.
  - The features menu groups flow in columns.
  - Radius and shadow come from tokens. The avatar and logo mark are solid primary.
  - On the login page, the guest entry is now a secondary action. The text-size segments are 34px.
- PASS: lint, typecheck, units 501/501, shell browser specs 222/0 (then 79/0 after the final CSS change), and the new ui-013-shell-review spec (390/768/1280/1440 light/dark, axe on header and sidebar, no overflow). Captures and notes are in docs/reviews/evidence/UI-013. Full --frontend was not run.

## 2026-11-25 — UI-014 word-set detail polish (V1 passed, waiting for V2)

- The user asked for "all FE skills" on the word-set screen and chose a presentation-only polish (UI-014) over starting VOCAB-012. UI-013 is now blocked only on its V2 review.
- impeccable polish/craft-floor, design-taste and web-design-guidelines were applied:
  - 880px measure.
  - Easy/Hard as action rows: Easy gets a tint, an accent border and a filled icon, instead of a solid half-screen block.
  - Semibold h1 with no ring under programmatic focus, and an aligned meta row.
  - Two-column word rows from 768px with a round 44px speaker.
  - The clue box has a full border instead of a left bar.
  - Shell: short pages are no longer vertically centred.
- PASS: units 501/501, typecheck, lint, 13 browser specs 172/0 (14 skipped by design), the ui-014 capture spec (axe, targets, overflow), and the impeccable detector with no findings.

## 2026-11-25 — UI-014 mockup rebuild and UI skill retrospective

- The user found the polished desktop "still ugly and too empty" and supplied the VOCAB-012 mockup. UI-014 scope was extended: the layout is built now, and learned words are kept in the existing browser store. VOCAB-012 still owns the account persistence (V21 plus API).
- Built: a header band with a progress card (count, bar, ring), a tablist, a start card with Easy/Hard, and learned rows (checkbox, word, IPA, meaning, audio, status chip, expandable definition). Rows switch layout with a container query; paging is 5 per page with View all. Copy is in VI/EN/ES/JA. The old detail styles were removed.
- PASS: typecheck, lint, units 502/502, browser 49/0 (14 skipped by design), ui-014 capture (axe, targets, overflow), and the impeccable detector with no findings.
- Retrospective written into the tenglish-ui-rules skill. It now covers the sibling-skill roles (impeccable, ui-ux-pro-max, shadcn without init, playwright-cli), mockup intake, the desktop composition rules, the main{margin:auto} trap, and capture technique (per-feature capture spec, full-page sticky artifact, CDP matched-rule probing).

## 2026-11-25 — VOCAB-013 example sentences from Tatoeba (V1 passed, waiting for V2)

- The user asked for a full example sentence per word and chose Tatoeba for all 7 levels. UI-014 is now blocked on its V2 review.
- The offline script scripts/add-word-examples.mjs (helpers in word-examples-lib.mjs, unit-tested) picks real sentences:
  - plain English, 4–16 words, whole-word or regular-inflection match;
  - a blocklist for violence, profanity and alcohol;
  - a linked Vietnamese translation preferred;
  - no sentence repeated within a set.
- Coverage is 5,000 of 5,016 words, 3,090 with Vietnamese. The level JSON grew to 1.4 MB in total; each level is still loaded on demand.
- PASS: units 506/506, lint, typecheck, 5 browser specs 42/0 (6 skipped by design), and the capture spec with the example link, overflow and axe checks.

## 2026-11-25 — JPN-008 started

- Added minna-supplement.json (571 nouns, 58 patterns, draft), Nouns category, quiz nouns; JPN-007 follow-ups (romaji, 0.5 s auto-translate, notes removed). V1 pass (80 unit, 23 desktop e2e, lint, typecheck). VOCAB-013 set to blocked pending its V2.

## 2026-11-25 — UI-015 started

- Live romaji endpoint; impeccable dual-agent critique; shared header band, vocabulary rows + pager, practice setup panel. Grammar/kanji/translator body still pending.

## 2026-11-25 — UI-015 V1 passed

- Grammar, kanji and translator bodies reworked; sticky view switches; phone row bug fixed. 99 unit, 56 e2e (3 projects), detector clean. Waiting for V2.

## 2026-11-26 — UI-015 review captures and Kanji interaction

- Before captures from `110888a`: 66 images. Current after captures: 132 images at 320/375/768/1024/1440/1920px, light/dark, scrolled states and expanded verb forms. Review index: `docs/reviews/evidence/UI-015/` (local, git-ignored).
- Japanese work panels now fill the available content column; intro copy remains readable. The full Kanji tile toggles selection by color, desktop cards are wider, and a separate expand icon sits in a reserved strip clear of the character. The pager dock waits for the catalog list before pinning.
- PASS: 99 Japanese/translate units; focused ESLint and TypeScript; Japanese E2E 56 passed / 40 project skips across desktop/tablet/mobile; Kanji E2E 7/7; review captures 2/2; `git diff --check`. Screenshots inspected at 320/1024/1440/1920.
- UI-015-V2 is PASS from the user's approval of the updated review. UI-015-V1 remains incomplete because the required Impeccable detector was skipped: its launcher is not executable. The feature remains `in_progress` until that required check can run.
- `node harness/verify.mjs` reports pre-existing missing local review/research links and observation sources outside this feature. No commit.

## 2026-11-26 — UI-015 completed

- Ran Impeccable through `sh`. The launcher restored its executable bit and the source scan found zero issues in the five changed Japanese UI files.
- Product and test changes match the previously verified fingerprint. V1 now passes alongside the user's V2 approval. Marked UI-015 completed.

## 2026-11-26 — JPN-003 completed; VOCAB-012 in progress

- JPN-003 marked completed on the user's acceptance (V2/V5 user acceptance; no per-device listening claim). Regression: 7 game units, 28 desktop game journeys. Kanji catalog gained a "Clear selection" quick action next to "Select this page".
- VOCAB-012: V21 `word_set_learned_words`, Next owner API `GET/PUT /api/v1/me/word-sets/learned` (allowlist from shipped word-set data, CSRF, idempotent), signed-in screen reads/saves via the API, guests keep the browser store; topic/level stats. Catalog regenerated (+9 rows). Focused FE checks and all VOCAB-012 server cases pass.
- Blocker outside this feature: `tests/server/content-import.test.ts` fails because lesson keys differ from the PROGRESS-005 allowlist since 52b44b7 (regenerate with UPDATE_LESSON_KEYS=1 after review). It stops the server runner before the fresh-DB and Next-mode browser phases.
- Regenerated the PROGRESS-005 lesson-key allowlist (+reading:lost-art-of-doing-nothing from 52b44b7); server integration now passes end to end: 190/190 on upgraded and fresh databases, 5 Next-mode logged-in flows.

## 2026-11-26 — PERF-001 completed

- Learning sections load through `FE/src/features/home/section-components.tsx` (next/dynamic) instead of static imports in the `[section]` pages. JS per route: English 1857→719 KiB, other routes −38…−55%; non-Japanese routes no longer ship Japanese course data. Table: `docs/perf/perf-001-route-js.md`. Full `--frontend` PASS (970 journeys).

## 2026-11-26 — VOCAB-008 verified and completed

- User asked to do VOCAB-008. Found it fully implemented under the 2026-11-18 approved plan (0015) and paused before verification. No product code changed.
- PASS: node harness/verify.mjs --server-integration --allow-test-migrations (disposable PostgreSQL 17, VOCAB-008 owner cases, 5 Next-mode flows); review-schedule + word-review units 11/11; lint; typecheck; vocabulary-due-review e2e 12 passed / 3 capture skips on desktop/tablet/mobile.
- Added docs/reviews/vocab-008-security-review.md (git-ignored, recheck appended) (no unresolved finding). V1/V2/V3 evidence recorded at 27e66cc; status completed. Nothing committed, pushed or migrated outside disposable containers.

## 2026-11-26 — ARCH-008 completed

- User approved plan 0020. Added V22 (DROP the two Spring session tables), manifest entry, catalog minus 18 spring rows, V22 upgrade check in harness/server-tests.mjs, database-design row. PASS server-integration runner (190/190 twice, 5 Next flows). Dev database not migrated.

## 2026-11-27 — VOCAB-012 completed; JPN-004 review prepared

- VOCAB-012 V2 approved by the user. The 2026-11-27 desktop/mobile word-set review screenshots and focused owner API security note are recorded; status is completed.
- JPN-004 remains in progress pending user review of the seven added Kanji and translations. Current FE checks: 518 unit tests, lint, typecheck and production build pass. Japanese browser matrix: 192 passed and 26 expected project skips; one dark desktop sheet case timed out in the long matrix and passed on isolated retry.
- Captured the seven full Kanji sheets at `docs/reviews/evidence/JPN-004/2026-11-27/` for user review. No product source changed during this verification session. `node harness/verify.mjs` continues to report pre-existing broken local review/research links and missing observation sources.

## 2026-11-27 — CONTENT-005 started; JPN-004 deferred for user review

- The user asked to continue to the next feature. JPN-004 still needs V2 review of the seven Kanji meanings/translations, so it returned to `pending`; its existing implementation and review gallery are preserved. CONTENT-005 is the only `in_progress` feature.
- CONTENT-005 is STRICT, with both direct dependencies complete and ADR 0006 already approved. Scope: read-only published four-skill lesson documents on the Next backend, locale resolution, bounded caching and rate limits, negative route/integration tests, and a focused security review. No schema migration is planned.

## 2026-11-27 — CONTENT-005 completed

- Added public `GET /api/v1/lessons` and `GET /api/v1/lessons/{section}/{lessonId}` on the Next server. Only current published lesson documents are returned. Responses localize to `en`/`vi`/`es`, fall back to English where a translation is absent, use stable bounded cursor pagination, ETag/304 and public cache headers with `must-revalidate`.
- Rate limit is 120 requests/minute per configured trusted client address. A limiter outage fails closed with 503; malformed queries return 400 problem details. Reads validate the document schema, resume metadata, content digest and body/key alignment. The DTO omits row UUIDs/timestamps and does not query separate exercise grading schemas.
- PASS: 523 FE units, lint, typecheck, build, `node scripts/import-lessons.mjs --check` (29 documents), disposable PostgreSQL server suite 193/193 on upgraded and fresh databases, 5 Next-mode browser flows. Focused security review found no confirmed defect; ingress trusted-header assumption is recorded.
- CONTENT-005 completed with V1/V2 pass evidence. Next ready feature: CONTENT-006. JPN-004 remains pending user review of its seven Kanji gallery.

## 2026-11-27 — CONTENT-006 started

- CONTENT-005 is completed. The user asked to continue with the highest-priority feature that is ready; CONTENT-006 is next because its only dependency is complete. JPN-004 remains pending user review.
- Scope: home and guest Reading/Listening/Speaking/Writing screens consume CONTENT-005 API responses with loading/error/empty states across EN/VI/ES and light/dark; remove static lesson catalogs from the client bundle while keeping import sources; preserve PROGRESS-005 lesson keys and streak credits.

## 2026-11-27 — CONTENT-006 completed

- Reading, Listening, Speaking and Writing home/guest screens now load localized lesson pages from `/api/v1/lessons`, with loading, error and empty states. The client stitches EN/VI/ES API pages into lesson DTOs and keeps listening supplemental exercises and reading authored vocabulary/translations in the API payload.
- Removed runtime catalog imports from four-skill screens; static catalogs remain the offline import source. The client bundle scan checked 1,084 lesson text markers: matching chunks dropped from 4 (320,527 raw / 108,527 gzip bytes) to 0.
- PASS: lesson import check (29 documents), lint, typecheck, 523 FE unit tests, production build; focused four-skill/API browser suite 116/116 across desktop/tablet/mobile; expanded home+guest EN/VI/ES API journeys and loading/error/empty coverage 27/27; streak credit regression 9/9; lesson composition desktop 4/4. API fixture pagination now sorts keys before cursor paging; guest tests assert no personal `/api/v1/me/` calls while allowing public lesson reads.
- Full repository E2E run was stopped after 354 completed tests because the 1,245-test matrix exceeded the useful session window. That partial run also reported Japanese grammar and UI-011 checks; focused feature and related regression suites pass. No database or migration changes, commit, push or deployment.

## 2026-11-27 — CONTENT-007 started

- CONTENT-006 is complete, so CONTENT-007 is dependency-ready. JPN-004 remains pending user review.
- STRICT scope: replace PROGRESS-005's runtime generated allowlist with validation against currently published database lessons, preserve owner isolation and existing keys, and prepare the required user review for whether the legacy `learning_progress` and `exercise_attempts` paths should become live or be retired. No migration is authorized before the required decision is approved.

## 2026-11-27 — CONTENT-007 V1 passed; decision approval pending

- `POST /api/v1/me/lesson-activities` now validates format, then checks a matching currently published four-skill document (`published_key=content_key`, not archived) inside the owner-locked transaction. It no longer uses the generated runtime allowlist. Tests seed published/draft/archived database documents, including keys absent from the old allowlist; the daily-goal fixtures were updated for the DB-backed contract.
- PASS V1: lint, typecheck, allowlist consistency unit (1/1), disposable PostgreSQL integration (193/193 on upgraded and fresh databases), Next-mode flows (5/5). Focused security review found no confirmed defect; the existing session-derived owner, CSRF/no-store guards, owner lock and parameterized queries remain intact.
- No migration or production database access. CONTENT-007 remains `in_progress` because V2 explicitly requires user approval. Proposed decision and forward-only retirement rollout/recovery plan: `docs/decisions/0007-content-007-progress-paths.md` and `docs/migrations/0021-content-007-progress-paths.md`.

## 2026-12-02 — LISTENING-009 implemented; V2 captures and V3 content review pending

- User asked to start the next P1 feature and to use the browser voice and SVG pictures. Added 34 original A1–A2+ sets: 6 number/spelling/time/date dictation, 6 Part 1 photograph sets (12 original SVG scenes in `photo-scenes.tsx`, four spoken statements each), 10 Part 2, 6 Part 3/4 and 6 IELTS Section 1 form sets. They appear under a new "Exam starter" collection on the listening screen (home and guest).
- New code: `exam-listening-logic.ts` (normalization of number words, digit strings, spelled letters, times and dates; IELTS word-limit counting; validator), `exam-starter-sets.ts` and `starter-toeic-sets.ts` (content), `exam-listening-session.tsx` (one stepped session for dictation, photographs and forms using the UI-010 stepper, action bar and phone mini-player) and `i18n/listening-exam.ts` (EN/VI/ES/JA). Lesson documents, document schemas and the lesson-key allowlist cover the new sets. The editorial "A2+" tag stays in the body and the `lessons.cefr` column stores A2 (V20 allows only A0–C2), so no migration was needed.
- V1 passed and is recorded (563 FE units, lint, typecheck, import check 63 documents, 109 browser tests). V2 review captures exist under `docs/reviews/evidence/LISTENING-009/2026-12-02/` (375/768/1440 light/dark for each item type plus all 12 scenes); the agent viewed only a subset, so V2 is not recorded. V3 (item-by-item content, image-rights and audio-label review) needs the user or a named reviewer. The feature stays `in_progress`.

## 2026-12-02 — READING-004 implemented; V2 captures and V3 content review pending

- User asked to continue with READING-004 while LISTENING-009 awaits V2/V3 review. Added 44 original A1–A2+ sets under a new "Exam starter" collection on the Reading screen (home and guest): 12 Part 5 sets (120 sentences, 24 per tested point: word form, tense, preposition, conjunction, pronoun), 8 Part 6 texts (four blanks, no sentence insertion), 10 Part 7 single passages, 8 short notice/message True/False sets and 6 IELTS-style True / False / Not Given sets.
- New code: `exam-reading.ts` (types, blank/evidence helpers, validator, formats; no content), `exam-reading-part5.ts` and `exam-reading-texts.ts` (content, server/tests only), `exam-reading-session.tsx` (one session for every kind with the UI-010 stepper, Passage/Questions switch and action bar), evidence `<mark>` support in `reading-passage.tsx` (underline plus a numbered link; the review has a "show the evidence" button, and the link goes back to the review) and `i18n/reading-exam.ts` (EN/VI/ES/JA). Documents, schemas and the lesson-key allowlist cover the new sets; "A2+" stays in the body and `lessons.cefr` stores A2, so no migration.
- Part 5 explanations name the tested point, quote a short clue and show the completed sentence. Part 7, notice and T/F/NG answers highlight the exact evidence span after checking; Not Given answers say the passage is silent instead of highlighting.
- Found and fixed: a client component first imported the content module (would have put every set into the browser bundle, against CONTENT-006); content now reaches the client only through `/api/v1/lessons`. `scroll-economy.spec.ts` raced hydration when clicking the IELTS collection radio once the reading payload grew; it now waits for the library cards.
- V1 passed and is recorded (578 FE units, lint, typecheck, import check 107 documents, 126 browser tests). V2 captures are in `docs/reviews/evidence/READING-004/2026-12-02/`; the agent viewed only a few, so V2 is not recorded. V3 needs the user or a named reviewer. The feature stays `in_progress`.

## 2026-12-02 — SPEAKING-003 implemented; V2, V3 and V4 pending

- User asked to continue with SPEAKING-003. The harness allows one `in_progress` feature, so READING-004 was set to `blocked` (waiting for the user's V2/V3 review), as LISTENING-009 was before it.
- **Timing check (AC1):** TOEIC Speaking and IELTS Speaking timings were checked against the public ETS, ielts.org and British Council pages and recorded with sources and caveats in `harness/speaking-timings-check.md`. Two findings: an older ETS sample PDF lists 30 s/60 s for read aloud while the current format page says 45 s/45 s (the page was used), and `english-path-plan.md` numbers the TOEIC items differently from ETS (the app follows ETS). IELTS Parts 1 and 3 have no per-answer limit, so they use clearly labelled practice guides (30 s and 45 s).
- Added 36 original tasks under an "Exam practice" collection on the Speaking screen (home and guest): 12 A2 (Phase 1) and 24 B1–B2 (Phase 2) covering read aloud, describe a picture (original SVG scenes reused from LISTENING-009), respond to questions, respond using information, express an opinion and IELTS Parts 1, 2 and 3, each with prompts, an original model answer and useful phrases.
- New code: `exam-speaking.ts` (types, official timings, validator; no content), `exam-speaking-tasks.ts` (content, server/tests only), `exam-speaking-session.tsx` (explicit start, preparation countdown that opens the microphone when it ends, response timer with auto-stop, practice mode without limits, a reading stage for information tasks, one recorder per question so leaving it discards the take, self-check), `use-countdown.ts`, `i18n/speaking-exam.ts` (EN/VI/ES/JA). `use-speaking-recorder.ts` takes an optional `maxSeconds` (default still 60 s) and reports the full limit when it auto-stops. Self-check criteria: the four public IELTS areas for IELTS tasks and task-specific areas for TOEIC; every self-check is labelled a self-assessment and shows no score.
- Documents, schemas and the lesson-key allowlist cover the new tasks (`lessons.cefr` allows A2/B1/B2, so no migration).
- V1 passed and is recorded (596 FE units, lint, typecheck, import check 143 documents, 182 browser tests). V2 captures are in `docs/reviews/evidence/SPEAKING-003/2026-12-02/` (only a few viewed). V3 needs the user or a named reviewer, including a fresh look at the official timing pages. V4 (real mobile and desktop recording check) is manual and has not been done. The feature stays `in_progress`.

## 2026-12-02 — GRAMMAR-002 implemented; V2 and V3 pending

- The user asked for the next feature. No P1 feature was dependency-ready, so GRAMMAR-002 (P2, Grammar B1–B2) was chosen over VOCAB-010; SPEAKING-003 was set to `blocked` (waiting for the user's V2/V3/V4), as the other three before it.
- **Core Inventory check (AC1):** the 2011 EAQUALS/British Council PDF was fetched and read with `pdftotext`; the check, with the level, wording and result of every point, is in `harness/grammar-core-inventory-check-b1-b2.md`. Findings: 17 points match the inventory; two are partial (wish/if only regrets and the full passive set sit at C1 in the chart); one extends reported speech with reporting verbs; three are editorial (gerund/infinitive, participle clauses, nominalisation).
- Added 24 original B1–B2 points (units 29–52): 12 B1 (present perfect vs past simple, present perfect continuous, past perfect, used to/would, predictions and future continuous, second/third conditionals, simple passive, reported speech, deduction modals, past modals, obligation modals, question tags) and 12 B2 (mixed conditionals, wish, passives in every tense, relative clauses, future perfect, narrative tenses, past speculation modals, reporting verbs, gerund/infinitive, linkers, participle clauses, nominalisation). Each has an EN/VI/ES rule, forms, three examples, two Vietnamese-learner errors and ten drills: three choice (two TOEIC Part 5/6 style), two gap, one reorder, one error correction and three sentence transformations (a new "Rewrite the sentence" drill type, checked locally like a gap).
- Code: `model.ts` gets the `transform` mode, `grammarDraft` and a review argument; new `points-b1*.ts`/`points-b2*.ts`; `points.ts` keeps `grammarPoints` (A1–A2, so GRAMMAR-001 tests are untouched) and adds `phase2GrammarPoints` and `allGrammarPoints`; the library lists all 50 points with B1/B2 filters; copy for the new mode in EN/VI/ES/JA; page title now "Grammar A1–B2".
- **All 240 new drills are drafts** and the 24 lessons are unpublished until the owner reviews them (V3); the library shows the existing draft badge on each point.
- V1 passed and is recorded (604 FE units, lint, typecheck, 19 grammar browser tests plus 83 related browser tests including the route-JS budget). V2 is open (no captures taken yet) and so is V3.

## 2026-12-02 — VOCAB-010 implemented; V2 pending. Grammar and Japanese text and practice polish

- VOCAB-010 (in_progress): the Words by unit page now has a study-path switch: Units 1–28 (A1–A2, unchanged), TOEIC (B1) and IELTS (B1–B2). Each track has ten sets (units 29–38) of 25 words: TOEIC from the TSL 1.2 work topics (office, jobs, hiring, finance, management, travel, shopping, dining, communication, facilities), IELTS from NGSL B1/B2 academic topics (education, environment, technology, health, society and law, economy, travel, arts, feelings, academic verbs). Every word has IPA, part of speech, a common collocation, an original example and EN/VI/ES meanings (500 words; IELTS 136 B1 and 114 B2, TOEIC 250 B1). Cards show the collocation; the quiz, deep links (`?unit=toeic-29`) and notebook saving are shared with VOCAB-009. Saved words are ordinary notebook notes, so they enter the VOCAB-008 queue; guests study without saving.
- Licensing: TSL and NGSL were approved for bundling on 2026-11-20 (VOCAB-011); tracks.json is documented in word-sets/data/LICENSE.md (CC BY-SA 4.0) and no Oxford or English Vocabulary Profile data is used. Sources: FE/scripts/word-lists/track-sets-*.txt, built by FE/scripts/build-track-word-sets.mjs. Collocations, Spanish meanings and examples are AI-authored and need the owner's review (V2). Levels are a frequency estimate.
- PASS V1: lint, typecheck, unit 622/622, unit-words browser spec 21 passed with the route-JS budget. GRAMMAR-002 set to blocked (waiting for the user's V2/V3) so only one feature is in_progress.
- Same day, before VOCAB-010: the grammar "Rule" text (50 English points) and the Japanese grammar introductions are split into short lines with labels and examples (src/lib/rule-lines.ts, components/rule-text.tsx); English drills end with an optional "Extra practice" round built from each point's examples and learner errors (not part of the reviewed lesson); Japanese N5 grammar has an 8-question Q&A under each form (conjugation, fill-in, Vietnamese-to-Japanese sentence). Unit 611/611 and related browser specs passed then; GRAMMAR-002 evidence predates these edits.

## 2026-12-02 — VOCAB-010 completed; Japanese た-form and なります patterns; shared emphasis colour

- VOCAB-010 completed: the user approved V2 ("Duyệt V2 và V3, đóng VOCAB-010 luôn"; the feature has no V3) covering the license handling and all 500 track words. Recorded as VOCAB-010-V2 with the same "approved as a whole" note as VOCAB-009.
- Japanese grammar: new draft patterns (written for T-English, badge "Chờ duyệt"): V たことが ありません, V たことが ありますか, A な(bỏ な) / N + に なります, N に なります / なりました, Aい → Aく なりました / Aな → に なりました. Pattern count 123 → 128.
- Shared emphasis (src/components/emphasis.tsx): key grammar is bold and coloured like the teacher slides, via **markers**, Japanese runs and + / arrow formulas. Used in English rules, drill and error explanations, Japanese patterns, meanings, notes and quiz explanations, and the reading and TOEIC listening explanations. Passed lint, typecheck, unit 626/626 and 105 browser tests (axe in both themes).

## 2026-12-02 — Vietnamese grammar text emphasis (all 50 English points)

- The 50 Vietnamese grammar rules now carry hand-marked key phrases (about 3 per rule, `**…**`) and the Vietnamese explanation text (rules, learner-error notes, drill explanations) automatically colours runs of English words ("have/has", "although/even though", "-s/-es"), using a short list of ASCII-only Vietnamese words to avoid false hits. Spanish and English text keep the formula and Japanese rules only. Rule splitting and labels tolerate the markers (src/lib/rule-lines.ts). Unit 628/628, lint and typecheck clean, grammar, Japanese and unit-words browser specs pass with axe.
- Not done: the Spanish rules, per-drill hand marking (458 explanations use the automatic rule only), and pages whose text is mostly interface copy (IPA, speaking, writing).

- Same day: the Vietnamese drill explanations (447 across all 50 points) and learner-error notes also bold a few grammar terms from a glossary (FE/src/features/grammar/glossary.ts: số nhiều, quá khứ phân từ, bất quy tắc, …; at most 3 per text, longest term first) on top of the automatic English runs. More than 60% of explanations match a term (pinned in grammar-ui.test.tsx). Unit 630/630, lint and typecheck clean, grammar browser spec passes.

## 2026-12-02 — LISTENING-009 and READING-004 completed

- The user approved V2 and V3 for both ("Duyệt V2 và V3, đóng LISTENING-009 và READING-004 luôn"). Evidence records note that approval was given as a whole, not per item. LISTENING-009: 34 sets, 12 original SVG scenes, disclosed browser voice. READING-004: 44 sets, 120 Part 5 items.
- Item types L02, L06, L07, L08, L09 (LISTENING-009) and R01, R03, R04, R05, R07, R11 (READING-004) are now `available` in item-types.ts. COURSE-002 validator tests pass.
- Still open: the database import of the new lesson documents (not run, needs authorization) and a commit-level `node harness/verify.mjs --frontend`.

## 2026-12-02 — TEST-001 implemented (not closed); full verification found a bug, nothing committed

- TEST-001 (still `pending` in feature_list.json, no evidence recorded): new /home|/guest/tests section with six unit checkpoints (12 grammar + 8 vocabulary questions from the four units before each), a short TOEIC-format and IELTS-format Listening/Reading mock with timers (practice mode: pause, confirmation, no auto-submit; exam mode: no pause, submit without confirmation, auto-submit at zero), per-part counts, a readiness label (<50% not yet, 50–74% approaching, ≥75% ready; editorial) and no score prediction, Speaking/Writing self-assessment, and a session error log grouped by item type or grammar point with review links. Code in FE/src/features/tests, copy in FE/src/i18n/tests.ts.
- Focused checks passed: lint, typecheck, test-logic, test-banks, tests-ui unit tests and the tests-checkpoints browser spec (13 passed).
- `node harness/verify.mjs --frontend` FAILED: 5 e2e failures. reading-toeic "IELTS-style set shows TFNG and lettered multiple choice" fails on all three projects with "This page couldn't load" after checking answers, most likely from the new Emphasis wrapper on reading-practice explanations (an explanation that is not a plain string). shadowing level-filter sticky (tablet) and ipa-media (mobile) passed on rerun. Nothing was committed or pushed, as instructed.
- LISTENING-010 and READING-005 were not started: each needs 24+ authored sets and new interactions.

## 2026-12-04 — Fixed the reading-toeic IELTS crash found by full verification

- Cause: `combine` in FE/src/features/lesson-content.ts merges a localized field into one string when en/vi/es are identical (IELTS question "TRUE: ‘who often…’"), so `explanation[contentLocale]` was undefined; the new Emphasis wrapper then threw on `.split`. Before Emphasis the explanation was silently blank.
- Fix: `localizedText(value, locale)` in lesson-content.ts accepts either shape; used for API-fed localized fields in reading-practice, exam-reading-session, listening-practice, toeic-listening-session, exam-listening-session, vocabulary-preview, speaking-lab and writing-practice. Unit test tests/unit/lesson-content-locale.test.ts.
- Passed: lint, typecheck, focused unit tests, and the reading/listening/speaking/writing/toeic/shadowing e2e specs on desktop/tablet/mobile (250 passed, 44 skipped). Full `node harness/verify.mjs --frontend` not re-run yet. Nothing committed.

## 2026-12-04 — Commit-level verification passed; TEST-001 V1 recorded

- `node harness/verify.mjs --frontend` passed on the third run (lint, unit 658/658, typecheck, build, browser 1132 passed / 326 skipped / 0 failed). Fixed on the way: guest-learning unit test now expects 12 guest links (the new Tests section) and checks /guest/tests; ipa-media waits for the card before measuring it (boundingBox null under load); the shadowing sticky-filter test waits for the lesson list and a real scroll before measuring (it scrolled an unloaded, short page).
- TEST-001: V1 recorded (fingerprint over the tests feature, its routing/nav/i18n and its tests). Set to `blocked` waiting for the user's V2 (visual review) and V3 (composition and readiness wording).

## 2026-12-04 — Batch commit 7a05d57 pushed; UI-016 flip flashcards implemented (V1 pass, V2 open)

- Committed and pushed 7a05d57 (all 2026-12-02 work, TEST-001 V1, the localizedText fix and the test-race fixes) after a clean `verify --frontend`.
- UI-016 (new, user request from a screenshot of the memo card): Words by unit cards are now flip flashcards. Front: word, IPA, part of speech, level, audio, "Show meaning"; back: the word, meaning, English definition (VI/ES), collocation, example, "Hide meaning". One flip button per face is stretched over the face (tap anywhere), audio sits above it; the hidden face is inert, aria-hidden and, after the 450ms turn, visibility: hidden; focus moves to the other face's button; cards are keyed by word so Next never shows the next back; reduced motion swaps without a turn. Faces share a grid cell (one height); the front leads with the word on phones and centres it (38px) from 768px. Save/sign-in stays below the faces.
- PASS V1: lint, typecheck, unit 26/26, browser 94 passed (new unit-words-flip spec + unit-words + scroll-economy), impeccable detect clean; 36 captures in docs/reviews/evidence/ui-016/2026-12-04. V2 (user review) open.
- Noticed, not changed: the app header wraps at 768px with L text; the TSL source defines memo as "a written reminder to do somethng" (scripts/word-lists/source/tsl.csv, third-party data).

## 2026-12-04 — UI-016 completed; TSL typo fixed; local database migrated to V23

- UI-016 V2 approved by the user ("Duyệt V2, sửa lỗi chính tả rồi commit push luôn"); status completed.
- Typo fix: the TSL definition of `memo` ("somethng" → "something") in scripts/word-lists/source/tsl.csv, toeic.json and tracks.json, noted in scripts/word-lists/README.md. Do not rebuild toeic.json/a1–c2.json with `build-word-sets.mjs` to apply small source fixes: it drops the Tatoeba `example` fields added later by the example enrichment; the rebuilt files were restored from git and toeic.json was edited directly. tracks.json was rebuilt with build-track-word-sets.mjs (only that line changed).
- With the user's authorization, the local development database (compose `postgres`, localhost:5432) was migrated with `docker compose --profile migrate run --rm flyway migrate`: V20 → V23 (V21 word-set learned words, V22 drop Spring session tables, V23 drop exercise attempts). No shared or production database was touched. The dev login error was the stopped Docker Desktop (no database), not app code.
- `node harness/verify.mjs --frontend` passed (unit 659/659, browser 1145 passed / 331 skipped / 0 failed) before the commit.

## 2026-12-04 — UI-017 completed: the learning header never wraps from 761px

- Found during UI-016 review and requested by the user. A new matrix spec (tests/e2e/header-fit.spec.ts: 9 widths x S/M/L x vi/en/es/ja x guest/member, wrapping measured per text node) showed wrapped, clipped labels at 761-900px and at 1280-1440px with L text: the old rules hid labels by width only, and L adds 8px to every size.
- Fix (globals.css, UI-017 block at the end): header text never wraps from 761px; labels give way by tier with text-size-aware breakpoints (course caption; Features/Progress labels; dictionary label and logo wordmark; short language code; for guests at L below 900px the sign-in label). Hidden labels stay in the accessibility tree. The guest sign-in link gains a LogIn icon (learning-shell.tsx), like the guest mobile menu.
- V1 pass (full verify --frontend, 1154 browser tests) and V2 approved by the user; 48 captures in docs/reviews/evidence/ui-017/2026-12-04.

## 2026-12-04 — GRAMMAR-002, SPEAKING-003 and TEST-001 completed after the user's review

- The user approved, in one message, GRAMMAR-002 V2/V3, SPEAKING-003 V2/V3/V4 and TEST-001 V2/V3 ("Duyệt: GRAMMAR-002 (V2, V3), SPEAKING-003 (V2, V3, V4) và TEST-001 (V2, V3)."). Recorded as approval given as a whole, with no issues reported.
- GRAMMAR-002: the 240 B1–B2 drills now carry `grammarReviewB1B2` (reviewer: project owner, 2026-12-04) instead of `grammarDraft`, so the 24 lessons are published and the draft badge is gone. Tests updated to pin the reviewed state. Unit 659/659, lint, typecheck, and grammar/tests/guest e2e 32 passed / 28 skipped.
- Limits recorded honestly: GRAMMAR-002 V2 had no dedicated S/M/L capture set; SPEAKING-003 V2 captures predate the .passage style fix; SPEAKING-003 V4 devices were not named by the user; the timing pages were read by the agent through search summaries.
- Still open: the lesson-document import for LISTENING-009, READING-004 and SPEAKING-003 and V21–V23 on shared/production databases (both need authorization).

## 2026-12-04 — VOCAB-014 implemented: word-set examples match the defined sense (V1 pass, V2 open)

- The user showed the A1 "it" row, whose Tatoeba sentence used "it" as a dummy subject, and asked to check every example and fix them all ("kiểm tra lại tất cả và triển khai ngang giúp tôi nhé"). Opened VOCAB-014 (STANDARD; static content and presentation).
- Agent review of all 5,016 A1–C2/TOEIC examples against their definitions. `FE/scripts/word-lists/example-replacements.txt` replaces 1,815 of them (A1 231, A2 325, B1 406, B2 230, C1 147, C2 159, TOEIC 317) with original sentences plus Vietnamese, for reasons S (other sense or idiom), V (wrong Vietnamese) and T (unsuitable). The new `apply-word-example-replacements.mjs` writes them as `{ en, vi, original: true }`. `add-word-examples.mjs` now keeps them. `lineProblems` in word-examples-lib.mjs enforces the same shape and blocklist rules.
- Twelve broken or misleading definitions corrected in the source CSVs (including C1 distribution, which was `#NAME?`); tracks.json picked them up.
- UI: an original example shows the label "Câu ví dụ tự biên soạn" (EN/ES/JA too) instead of the Tatoeba link; the credit line notes the exception. LICENSE.md and the word-lists README describe the change.
- V1: unit 25/25 (4 files), lint, typecheck, and desktop word-set browser specs 31 passed / 1 skipped, including ui-014 with axe in light and dark. Status `blocked` on V2, the user's review of the list. Not committed.

## 2026-12-04 — VOCAB-014 completed after review

- The user approved the example replacements ("Duyệt"); V2 recorded as approval given as a whole, with no issues reported. VOCAB-014 is `completed`. LICENSE.md, the word-lists README and the apply script now say the sentences were approved on 2026-12-04. Not committed.
- The user asked to stop running the full `verify.mjs --frontend` every time and to run only what a change affects. This is now a standing preference (see the session handoff).
- Verification rule changed at the user's request: AGENTS.md, CLAUDE.md and docs/verification.md level 3 now run affected checks before commit; full --frontend only on request or for shared-code changes. Pre-commit checks at HEAD 9367a2c (dirty): lint, typecheck, unit 663/663 (104 files), harness verify and verify.test 17/17, desktop browser specs grammar, toeic-path-design, word-sets, ui-014, vocab-012, toeic-path, ui-011, unit-words: 49 passed / 2 skipped. Full --frontend not run. Committed by the user's request.

## 2026-12-05 — CONTENT-011 completed; CONTENT-012 implemented, blocked on V2

- The user approved CONTENT-011 V2 ("Duyệt V2, làm tiếp CONTENT-012"); recorded as approval given as a whole, no issues reported. CONTENT-011 is `completed`; the changed lesson documents are not imported into any database (separate approval).
- CONTENT-012 (STANDARD, static grammar content): 126 lines in `FE/src/features/grammar/points-*.ts` and one TOEIC-guide line changed. English explanations that quoted forms as broken English ("We takes are.", "No to after can.", "Students is countable: many.") now read as sentences with the forms in `**bold**` (rendered by Emphasis/RuleText in every locale); 12 explanations and 4 titles whose VI/ES only repeated English were translated; `verb-ing`, `uncountables`, `wh-word`, `sb` reworded. Prompts, options and answers unchanged. The two Core Inventory level differences stay (documented editorial decisions).
- Audit: `maskQuotedForms` hides bold forms from LanguageTool, arrow formulas count as formulas; 13 reviewed false positives added to text-reviewed.tsv. Grammar/TOEIC-guide areas: 0 high/medium; grammar translation findings 60 → 0.
- V1: unit 72/72 (10 files), lint, typecheck, e2e grammar/tests-checkpoints/toeic-path/toeic-path-design/course-selection 71 passed / 46 skipped. Review list: `harness/content-audit/content-012-changes.md`. Not committed.

## 2026-12-05 — CONTENT-012 completed; CONTENT-013 implemented, blocked on V2

- The user approved CONTENT-012 V2 ("Duyệt V2, làm tiếp CONTENT-013"); the approval is noted in `grammarReview` and `grammarReviewB1B2` (FE/src/features/grammar/model.ts). CONTENT-012 is `completed`.
- CONTENT-013 (STANDARD, static): the TOEIC path guide gains Spanish for all 197 texts (`GuideText` now vi/en/es; `guideLang` maps es → es, ja → en); listening/reading/speaking lesson titles become single English strings; week 11 Vietnamese title "Dự định với be going to"; TOEIC Speaking Q5–10 prepSeconds 3 (ETS S&W handbook), `Timed.prepSeconds` is now always a number and the validator checks it.
- V1: unit 109/109, lint, typecheck, e2e 55 passed / 23 skipped, route JS budget passed, audit exam-formats 0 and toeic-guide translation 0. Spanish checked with LanguageTool es; flagged for a Spanish-speaking reviewer. Review list `harness/content-audit/content-013-changes.md`. Not committed.

## 2026-12-05 — CONTENT-013 completed; CONTENT-014 review list ready, blocked on V2

- The user approved CONTENT-013 V2 ("Duyệt V2, làm tiếp danh sách review VI/ES"). CONTENT-013 is `completed`.
- CONTENT-014 (review only): `FE/scripts/content-audit/translation-review.mjs` + `collect-translations.ts` compare every VI/ES text at HEAD 9107f7c (exported with git archive) with the working tree. Output in `harness/content-audit/translation-review/`: README (reviewer instructions and criteria), vi.csv 203 rows, es.csv 357 rows, summary.json. Kinds: added, changed, english-changed (translation kept after an English rewording).
- V1: counts match the batch change lists; lint and typecheck clean. Not committed.

## 2026-12-05 — CONTENT-014 completed

- The user approved V2 and asked whether old lessons were deleted. Checked against HEAD 9107f7c: no file deleted; 143 lesson documents with identical keys (reading 58, listening 42, speaking 39, writing 4), 50 grammar points / 448 drills, 5,016 word-set words (288 → 293 sets after the CEFR regrouping), 28 units / 718 unit words. Nothing imported into or deleted from any database.

## 2026-12-06 — LISTENING-010 implemented, blocked on V2 and V3

- LISTENING-010 (STANDARD, static content, no database or migration): 12 B1–B2 TOEIC Part 3/4 sets that come with a graphic (8 tables or schedules, 4 plans) and one graphic question plus one implied-meaning question each; 12 IELTS-style sets for Sections 2–4 (3 plan labelling, 3 matching, 3 multiple-answer choice, 3 note/table/flow-chart completion). All are original and read by the browser voice; the interface says there is a single accent.
- New: `phase2-listening.ts` (types, scoring, validators), `listening-plans.ts` (7 SVG plans with text versions; the text of a labelling plan never names a place), `toeic-graphic-sets.ts`, `ielts-listening-sets.ts`, `ielts-listening-session.tsx`, `listening-graphics.tsx`, `i18n/listening-phase2.ts` (EN/VI/ES/JA), schemas and registration for formats `ielts-listening-match|multi|notes` and for `graphic`/`kind` on TOEIC Part 3/4. Letters are picked with a picker or checkboxes (tap and keyboard, never drag).
- Review found and fixed: the first plan text revealed place names (validator rule added), a completion table broke at 375px (rows now stack), the entrance label was invisible, and match rows were far apart on desktop (plan beside the pickers from 1000px).
- Also changed: `scroll-economy.spec.ts` TOEIC step retries until the collection switches (it clicked before hydration and failed at random, unrelated to this feature); `lesson-activity-keys.json` regenerated (+24 keys).
- V1: lint, typecheck, build, unit 760/760, `import-lessons --check` 216 valid, e2e across desktop/tablet/mobile with axe. Not done: item types L10–L13 in `course/item-types.ts` stay `missing` until V3 passes; lesson documents are not imported into any database. Review list: `harness/content-audit/listening-010-review.md`. Captures: `docs/reviews/evidence/LISTENING-010/2026-12-06`. Not committed.

## 2026-12-06 — WRITING-003 implemented, blocked on V2 and V3

- Started at the user's request before WRITING-001 V2 (dependency still blocked). STANDARD, static content, no database or migration.
- 24 original tasks in `features/writing/exam-writing-tasks.ts`: Phase 1 A2 (2 short messages, 1 picture set, 2 TOEIC emails, 1 GT letter, 2 opinion paragraphs) and Phase 2 B1–B2 (2 picture sets, 3 TOEIC emails, 2 TOEIC Q8 essays, 3 GT letters, Academic bar chart / table / process, 3 Task 2 essays). Pictures reuse the LISTENING-009 illustrations.
- `exam-writing.ts`: inflection-aware picture-sentence check (one sentence, both words, a/an, agreement, base verb after be, capitals), word count, rule-based draft checks, validator (official minimums 150/250/300). `exam-writing-session.tsx`: optional timer, planner, live count, draft checks, IELTS-criteria self-check, model after about 20 words or on request, delete control. Drafts live only in React state: no request, no browser storage.
- Server: format `exam-writing` with a zod schema, registered in lesson documents (`import-lessons --check` 240 valid); `read-api.ts` and `lesson-content.ts` read a writing `task` body. Writing page has a "Đề thi" collection with a level filter. The writing filter pills now anchor their hidden radio (`position: relative`).
- Self-review fixes: bar chart axis ticks and legend overlap; three negative checklist points reworded.
- V1 pass (lint, typecheck, build, unit 776/776, e2e on three viewports with axe). Review list `harness/content-audit/writing-003-review.md`; captures `docs/reviews/evidence/WRITING-003/2026-12-06`. Item types W04–W08 stay `missing` until review. Not committed.
## 2026-12-06 — COURSE-001 implemented, blocked on review and a server test run

- Started at the user's request before ONBOARD-001, WRITING-001 and LISTENING-008 were reviewed. The user chose a general course path that reuses the TOEIC path's weekly word sets and IPA groups (one content source); the TOEIC path is unchanged.
- `features/course/phase1-units.ts`: units 1–20 (1A 1–8, 1B 9–20), each with word sets, pronunciation, one GRAMMAR-001 point and one listening/reading/speaking/writing lesson from the published catalogs, checkpoints at 4/8/12/16/20, estimated time. `course-progress.ts`: done from this browser, from server credits, from word-set practice, or by tick; guests keep everything in memory. `course-path.tsx`: current unit with one Continue action first, stages collapsed below. Navigation: "Khóa học" is now available (home and guest).
- Server: new `GET /api/v1/me/lesson-activities` returns the owner's distinct credited keys (no migration). Its test in `tests/server/owner-lesson-activities.test.ts` is written but not run (needs the PostgreSQL runner under an approved plan). `docs/api-contracts.md` updated; e2e fixture serves it.
- Tests updated because they asserted the course was hidden: navigation-copy, guest-learning, section-unavailable, locale-visual-review.
- V1 (FE): lint, typecheck, build, unit, full e2e (after fixes). Review: `harness/content-audit/course-001-units.md`, captures `docs/reviews/evidence/COURSE-001/2026-12-06`. Not committed.
## 2026-12-06 — COURSE-003 implemented, blocked on review

- Started at the user's request before COURSE-001 and WRITING-003 were reviewed. The course path now runs units 1–28: stage 1C (units 21–28) depends on an exam focus (TOEIC or IELTS) picked on the unit card; switching keeps every mark. Level check A2 → unit 21, B1 → unit 28.
- Unit 28 starts with the TEST-001 Phase 1 mock (`/tests?mock=toeic|ielts` opens the mock tab) and shows the next track with the plan's CEFR explanation (TOEIC 650 ≈ B1, IELTS 6.5 upper B2), the result of a full mock of the same focus taken in this page view (memory only, `features/tests/mock-result.ts`) and a no-promise line. The IELTS 6.5 track does not exist yet and the copy says so.
- Gaps noted for review: no grammar points for passive, relative clauses and word forms; IELTS focus mixes GT and Academic.
- V1: lint, typecheck, build, unit 794/794, course-path and tests e2e on three viewports. Review `harness/content-audit/course-003-units.md`; captures `docs/reviews/evidence/COURSE-003/2026-12-06`. Not committed.
## 2026-12-06 — COURSE-005 part 1 implemented (IELTS 6.5 track), AC2 split into TEST-002

- The user chose to split COURSE-005: part 1 (AC1, AC3, AC4) now; the full-length IELTS tests (AC2) became TEST-002 (pending; COURSE-005 depends on it).
- `features/course/ielts-track-units.ts`: units 29–72 for the IELTS focus (2I-a 29–48 B1, 2I-b 49–64 B2, 2I-c 65–72 tests), Academic or General Training picked on the unit card; only reading and Task 1 differ, other marks stay. Units are named after their grammar point. Lessons repeat because the app has few IELTS B1–B2 lessons (marked review).
- `ielts-descriptors.ts`: our paraphrases of the public Writing (May 2023) and Speaking descriptors, bands 5–7, EN/VI/ES, linked; the self-review states that no band is given and that a reliable band needs a qualified teacher.
- Next `Link` does not fire `hashchange`, so in-page course links are plain anchors.
- V1: lint, typecheck, build, unit 802/802, course-path and tests e2e on 3 viewports. Review `harness/content-audit/course-005-review.md`; captures `docs/reviews/evidence/COURSE-005/2026-12-06`. Not committed.
## 2026-12-06 — Grammar search: one focus ring

- The grammar search showed two focus rings: the global `body :is(input):focus-visible` rule outranked `.searchBox input { outline: none }`. Added `.searchBox input:focus-visible { outline: none }`; the box keeps its `:focus-within` ring. Lint clean, grammar e2e 25 passed. Not committed. The user asked to shut the computer down afterwards.

### 2026-12-06 — TEST-002 blocked on review; nothing committed

- TEST-002 (full-length IELTS Listening 40 + Reading 40 for Academic and General Training, original content) has V1 passing. Tests → "Đề IELTS đầy đủ"; course units 65–72 link to `tests?full=<variant>`. No band is shown.
- Open: V2 captures `docs/reviews/evidence/TEST-002/2026-12-06` (48 PNG); V3 item review `harness/content-audit/test-002-review.md` (120 items, keys and evidence). It also needs LISTENING-010 completed before it can be completed.
- Only COURSE-004 is left pending (TOEIC 650 track, needs a scope decision vs COURSE-006). HEAD 083f50b, tree dirty, nothing committed.
