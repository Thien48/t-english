# Session handoff

## Review queue

COURSE-007 is completed and committed on wip/COURSE-007 (on top of wip/VOCAB-018): word sets complete path tasks from Easy or Hard, a lesson opened from a path ends with the next path task, and path weeks/units are drawn as maps. No feature is in progress. VOCAB-018 is blocked on its V2 (committed on wip/VOCAB-018, 65d526b). IPA-010 is completed (owner approval recorded 2026-12-14 at 8d37068). An "IPA là gì? Cách học" header button replaces the per-card /iː/ guided-lesson button: it explains IPA, how to read a transcription and how to study on the page (EN/VI/ES/JA), and its start action opens the /iː/ guided lesson (IPA → existing video → read-aloud instructions → scoped quiz). Original Video, Guide, Practice and Quiz card actions remain. The shared video iframe owns its responsive size (checked at 390 and 430 CSS px in Chromium emulation). Lint, typecheck, 45 IPA unit tests and 36 IPA browser tests passed; external video playback and physical phones untested. Global harness verification still fails only on missing historical evidence images.

## 2026-12-14 (JPN-017 N5 pass 1)
- JPN-017 (Minna listening 1-50, user choice 2026-12-14) is in_progress. N5 pass 1 (1-5) and the new japanese-listening section V1 passed; blocked on V2 (content + listen to browser audio): harness/content-audit/jpn-017-n5-pass1-review.md. Next: lessons 6-10 (generator shape: scratchpad listen-n5-pass1.mjs; may be gone). The unit test requires N5 lessons in whole passes of five from 1. Not committed; IPA-003 stays blocked.

## 2026-12-13 (IPA-003, paused and blocked)
- IPA-003 reopened and implemented (see PROGRESS). Next: user approval to run `node harness/verify.mjs --server-integration --allow-test-migrations` and the full `--frontend` suite (shared api-client), STRICT security review, then re-record V1/V2; V3 after the user puts an Azure F0 key in FE/.env.local (decision 0003 steps).

## 2026-12-15 (VOCAB-019 and COURSE-008 completed, committed on main)
- The user approved both on 2026-12-15. No feature is in progress. JPN-017 (50 listening dialogues) is completed and committed on main. VOCAB-018 is completed (six glosses reworded at review); IPA-003 is blocked on its own checks.
- IPA-003 code is still uncommitted in the working tree; keep it and ask before committing.

## 2026-12-15 (CONTENT-017 in progress)
- Waiting for the user: content review (harness/content-audit/content-017-review.md), permission to run `node scripts/import-lessons.mjs --apply` on the local database (lessons are not visible in the app before that). On this Mac the project database (Docker volume t-english_postgres_data, stopped) is at V15 with no lessons: it needs a backup, migrations V16-V24 and an import of all 260 lessons, each with the user's approval; port 5432 is taken by a separate PostgreSQL 18, so start it with DB_PORT=5433. IPA-003 files stay uncommitted.

## 2026-12-17 (JPN-018 Riki N5 course, in progress)
- CONTENT-017 parked as blocked (still waiting for its content review and DB import approval).
- JPN-018: the user's purchased Riki N5 course (lessons 1-25) was collected through Chrome into riki-n5-vocabulary/grammar/reading.json and shown in a new japanese-riki section (lesson chips, Vocabulary/Grammar/Reading switch). V1 passed (unit, lint, typecheck, Riki + navigation e2e). Waiting on V2: user review of the page and of the AI-written example translations and reading answers. Not committed; IPA-003 files stay uncommitted.
