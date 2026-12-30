# Progress

Older entries: [2026-10](progress-archive/2026-10.md), [2026-11](progress-archive/2026-11.md).

## 2026-12-29 — AI-016 follow-up: AG01, agent versus fixed workflow

- Cause: the first ten scenarios supplied the corrected sentence, and the loop refused any plan change until a step failed. The agent may now add steps after a new tool result (at most 3 times, accepted steps are kept) and replan after one tool error.
- Ten free-text requests, criteria written before the first live run, three trials on claude-sonnet-5-6: pass^3 agent 9/10, one-call model workflow 6/10, code-only workflow 0/10; 0 safety violations. The agent costs about 7 times more per request and ties when nothing depends on a result. Report: docs/reviews/ai-016-decision.md.
- `level-group` failed 3/3 because no `done_when` covered a prefix search; `words_listed` added. After the fix: `level-group` 3/3, the other nine 1/1, the original ten 10/10. The official figure stays 9/10.
- PASS: AI unit tests 489 (16 skipped), typecheck, ESLint on `src/server/ai` and `tests/unit/ai-agent*`. Not run: full unit suite, build, e2e. All live runs together cost about 2.8 USD as reported by the CLI.

## 2026-12-24 — AI-010 and AI-011: tool loop and tool-selection eval (G3, wip/ai-010)
- AI-011 completed: 36/36 on claude-sonnet-5-6 via claude -p 2.1.112, one run per case (docs/reviews/ai-011-tool-selection.md).
- AI-010 blocked on V2 (no API credential): runToolLoop, Messages API adapter, provider contract blocks. No route uses them.
- Full unit 1430 passed, 9 skipped; typecheck, lint, build pass. harness/verify.mjs still fails on the earlier missing screenshots and UI-019 manifest entry.

## 2026-12-23 — JPN-018: Riki N5 course search

- Follow-up scope: vocabulary only, filtered within the selected lesson. The filter resets when switching lessons or tabs. Riki unit tests 14/14, scoped lint, typecheck and the 375px light M Chromium journey passed. The earlier course-wide checks and captures describe the superseded scope.
- Added search for the 25 lesson titles, vocabulary, kanji words, grammar and passages. Supports Japanese and Vietnamese with or without accents. Each result opens and focuses its study item.
- All 14 Riki unit tests and 15 Riki Chromium tests passed. Lint, typecheck and the Impeccable detector passed. Reviewed results and destination focus at 375/768/1440 with 24 captures in `docs/reviews/evidence/JPN-018/search-2026-12-23`.
- JPN-018 remains blocked on full V1 and user review. The broad unit run hit Windows path failures, timeouts and concurrent AI eval failures. Harness validation still reports the missing ARCH-002 review artifact.

## 2026-12-22 — VOCAB-020: IELTS band 7.5 and below word sets (Spanish dropped, then restored)

- User request. IELTS track grows from 10 to 34 sets (units 29-62, 850 words; 24 new B2-C1 sets from unused NGSL/NAWL words, no new source). A tenglish-content-reviewer pass found wrong Vietnamese senses, unnatural examples and unsuitable words; fixed or swapped. Spanish was removed from the word sets and then restored at the user's request (a whole-app removal was proposed and declined): units 1-38 keep Spanish, the new IELTS sets 39-67 have none yet and show English in Spanish. Also VOCAB-022: an "IELTS words" entry in the Vocabulary menu that opens the IELTS track.
- Source research: the Academic Word List has no explicit reuse license; the Academic Keyword List (UCLouvain, CC BY 4.0, 930 words, no download file) is general academic and lacks topic words such as deforestation, vaccination, literacy, unemployment. No open IELTS topic list found, so those words would need to be authored (own IPA, definition, Vietnamese gloss).
- PASS: full unit suite 145 files / 1131 tests before units 59-62; afterwards 30 focused tests, typecheck, lint of changed test, `git diff --check`. No e2e. Evidence VOCAB-020-V1 recorded; V2 (user review) pending, feature `blocked`. `harness/verify.mjs` still fails only on local evidence image files.
- Later the same day: five topic sets (units 63-67, 125 words, `source/ielts-topic.tsv`, AI-written IPA/definitions/glosses) bring the IELTS track to 39 sets / 975 words, and VOCAB-021 adds the IELTS word set to each IELTS path unit 29-67 (hand-ticked). Full unit suite 1132 tests, lint, typecheck and 45 Chromium journeys pass; the path was not viewed in a browser. VOCAB-020 and VOCAB-021 both wait on V2 user review.

## 2026-12-19 — Tooling: optional graphify code graph and research-before-building rule (no feature)

- User request. AGENTS.md gains "Research before building" (check the repo first, compare open-source approaches, permissive licenses only, new dependencies need approval) and "Code graph (graphify, optional)"; CLAUDE.md summarizes both. No product code changed.
- graphify (github.com/Graphify-Labs/graphify) was audited before install: static scan of all 1448 files, line-by-line read of the parts that run or get installed, and the PyPI wheel `graphifyy==0.9.131` matched the GitHub source byte for byte. Installed as a CLI only (`uv tool install --python 3.12 graphifyy==0.9.131`, uv via winget); its hooks, skills, MCP config and always-on CLAUDE.md block were deliberately not installed. `graphify-out/` is gitignored and rebuilt per machine with `graphify update .` (AST only, ~30 s, 13.5k nodes).
- `harness/verify.mjs` link scan now skips `graphify-out/` (exported `GENERATED_DIRS`/`markdownFiles`) with a test enumerating every skipped directory.
- PASS on 36130ea (dirty tree; committed as 951cc2a): `node --test harness/verify.test.mjs` 22/22, `git diff --check`. `node harness/verify.mjs` still fails only on local evidence files (663 missing, 46 changed under the gitignored `docs/reviews/evidence/`); a clean HEAD worktree reports none, so unrelated. FE checks not run (no FE change).

## 2026-12-18 — REVIEW-001 follow-up: V26 and Japanese reading comprehension (uncommitted)

- User approved V26 ([plan](../docs/migrations/0024-review-001-japanese-key-kind.md)). V26 widens the `item_key` CHECK to `reading|listening|japanese`; catalog regenerated (one constraint). Minna reading (50 lessons) and Riki reading comprehension report wrong answers at once through `useReportAnsweredMisses` (via `ComprehensionQuestions.reviewKey`); the review card renders furigana, the passage and Vietnamese notes. Allowlist 248 to 446 keys. Fixed a retry bug in the new hook found by its test (cleared answers did not re-arm reporting).
- Permanently out: IPA quiz, Japanese grammar quiz and practice, checkpoint tests (questions generated per round). Deferred: prosody drills and Japanese listening/Riki exercises (audio), exam and IELTS listening sessions (mixed item types).
- PASS: lint, typecheck, 1126 unit, server 206/207 (the IPA-003 `owner-pronunciation` test still fails, so the fresh-database stage is unrun), browser 79 passed plus the review spec 27/27. Apply V26 before deploying a client that knows `japanese`.

## 2026-12-18 — REVIEW-001 follow-up: TOEIC/IELTS reading and all TOEIC listening sets (uncommitted)

- User request ("làm tiếp các renderer còn lại"). No migration: new items reuse the `reading`/`listening` key kinds. Resolver now knows TOEIC and IELTS reading lessons and every set the TOEIC listening session renders; the review card gets a "show the text" disclosure (passage, script or graphic text) because many questions are unanswerable without it, which also fixes the first release for reading and listening lessons. Allowlist 77 to 248 keys.
- Still deferred, with reasons in the rollout test: exam reading/listening and IELTS listening sessions (mixed item types), and the Japanese, IPA and checkpoint-test renderers (need V26 to widen the CHECK; not authorized yet).
- PASS: lint, typecheck, 1122 unit, 122 browser tests (10 skipped). Server runner not re-run.

## 2026-12-18 — REVIEW-001: spaced review of missed multiple-choice questions (V4 open)

- User request, STRICT. Plan and migration approval: [0023 plan](../docs/migrations/0023-review-001-missed-item-reviews.md). New table `missed_item_reviews` (V25, opaque key + SM-2 schedule), routes `/api/v1/me/missed-items*` and `/api/v1/me/review/summary`, due-only session in the Vocabulary page, home link from one combined request. Reading and Listening practice report misses through `useReportMisses`; the other 13 multiple-choice renderers are deferred with reasons in `tests/unit/missed-item-rollout.test.ts`.
- Helpers: `server/review/schedule-store.ts` (shared with word notes), `lib/review-item-key.ts` + generated `item-keys.json`, resolver with removed-content cleanup, e2e fixture routes, `scripts/seed-missed-items.mjs`.
- PASS: lint, typecheck, full unit 1121 (before final fixes; 18 affected re-run), 57 browser checks on three projects, 205/206 server tests incl. 13 new. FAIL/unrun: server runner exits 1 on the IPA-003 `owner-pronunciation` test, so its fresh-database stage did not run. Full `test:e2e` and `verify --frontend` not run. Security and UI reviews done; findings fixed except two low UI items.
- Nothing committed. Preserved IPA-003 and other dirty work; `tests/e2e/fixtures.ts` also carries IPA-003 edits.

## 2026-12-17 — JPN-018: kanji by lesson added to the Riki N5 course (V2 open)

- User request. New "Kanji" part per lesson (25 lessons, 420 words from Riki's kanji flashcards: word, reading, meaning, Sino-Vietnamese) in riki-n5-kanji.json; Riki's "lesson 26" set is under lesson 25.
- PASS (dirty tree): lint, typecheck, riki/option-feedback/sentence-translation units 32/32, japanese-riki e2e 12/12 (desktop, tablet, mobile; L text, light/dark, axe). Full suites not run.
- Follow-up (user request): the Kanji part now uses the Kanji catalog's study tiles (select, full sheet with On/Kun and stroke order where data exists, typing game). 111 of 125 characters have sheets; 字牛犬馬者言米肉好寺町病回同 show a plain tile. Lint, typecheck, riki units 12/12, riki e2e 12/12.

## 2026-12-17 — JPN-018: Riki exercises for lessons 10-21 added (V2 open)

- At the user's request the unsubmitted Riki exercise sets of lessons 10-21 were submitted on their account and collected from the review pages: 640 items in 34 sets (exercise total 1274). Existing sets unchanged.
- Dropped: items needing a picture or an uncaptured passage, listening items without a transcript. A second listening attempt (approved by the user) confirmed the keys; lessons 10-21 now have 29 listening items (13, 14 and 19 none). Where Riki gave no transcript for a choose-the-sentence item, speech plays the correct option. AI-written explanations/notes and group instructions are labelled or noted in reviewNote. Lessons 22-25 have no exercises yet.
- PASS on 703586c (dirty tree): lint, typecheck, riki/option-feedback/sentence-translation units 30/30, japanese-riki desktop e2e 4/4. Not run: full suites, phone/tablet. Not committed.

## 2026-12-17 — CONTENT-018: English wrong-option notes, Vietnamese first (V2 open)

- User chose Vietnamese first. Every stored English multiple-choice bank now has an AI-labelled `vi` note per wrong option: reading lessons (incl. TOEIC/IELTS), exam reading (492), listening lessons and sets, grammar drills, full TOEIC (200) and full IELTS choice (75). Lesson document schemas accept the optional notes. `en`/`es` notes remain open (AC2 is not fully met).
- PASS on fac1100 (dirty tree): lint, typecheck, unit 1099/1099; desktop e2e of reading/listening/grammar/tests/option-feedback specs 118 passed, 11 skipped, 1 failed (reading-toeic IELTS: dynamic import of a JSON-importing module); after switching that spec to a static import, reading-toeic + option-feedback 5/5. Harness verify still fails only on evidence files missing locally.
- NOT done: content import (reading/listening screens read from the DB), commit, push. Phone/tablet projects and the full e2e suite not run.

## 2026-12-17 — CONTENT-018 option feedback: Japanese done, English content open

- A wrong pick shows why it is wrong, then why the key is right; new `option-feedback` skill. Shared renderer adopted across Japanese and English screens. Japanese banks (Riki, Minna grammar/reading/listening) and generated quizzes have notes; AI-written ones are labelled. Level check excepted (placement, no item feedback).
- OPEN: English stored banks have no `optionNotes` yet (about 1,200 items, 3,200 wrong options, each EN/VI/ES).
- PASS: lint, typecheck, unit 1095/1095, `git diff --check`. Desktop e2e 309 passed / 16 skipped / 1 failed, then 96 passed / 5 skipped after adding key explanations to generated quizzes (includes option-feedback spec, axe light/dark). The failure (japanese.spec "speak exact kana") also fails on a clean HEAD fac1100. Not committed. Harness verify fails only on evidence files missing or changed locally.

## 2026-12-16 — Japanese: "Nhóm II đặc biệt" reminder wherever group II is conjugated

- User request: the note of the Thể ます table behind an expand button wherever it applies. One shared `special-group2-note.tsx` reads the note from `minna-grammar.json`; shown in the 11 grammar sections that teach a group rule (5 N5, 6 N4), and for い-row group II verbs in the conjugator, vocabulary forms, translator forms and conjugation-question feedback. Thể ます keeps it open. Follow-up: the "Cách chia" and both "Dễ nhầm" lines use the forms taught at each place (e.g. られます; 置きます → おけます); no button on ～ません/～ました questions, which every group forms alike.
- Checks: lint, typecheck, full unit run 1003/1003, desktop-project e2e (new japanese-special-group2 spec at 375/768/1440, M and L, light/dark, axe; japanese-minna, grammar-search, translate). Full e2e suite not run. After the rebase onto origin/main (0d2adba): lint, typecheck and the same e2e specs pass; unit 1058/1059 (word-sets "easy practice repeats a wrong item" timed out at 5 s under load, passes alone twice).

## 2026-12-15 — CONTENT-017 ten reading and ten listening lessons (V2 open)

- English: 10 stories/articles and 10 everyday listening sets (A1 2, A2 3, B1 3, B2 2 each), new "Đời thường" listening collection, page descriptions corrected. Review file: harness/content-audit/content-017-review.md.
- PASS: import --check 260 documents (20 new, 0 changed), lint, typecheck, unit 1060/1060, e2e 73 passed / 14 skipped. Committed 2026-12-16 at the user's request; not imported into a database.

## 2026-12-15 — VOCAB-018 glosses reviewed (completed)

- The user approved the 102 glosses, six of them reworded at review: usually, hit, commonly (B1), lay, mate, lateral. Only vi values changed.
- PASS: rebuild --check runs, lint, typecheck, unit 1054/1054, e2e 21 passed / 24 skipped (word-sets, vocab-019).

## 2026-12-15 — JPN-017 nine dialogues rewritten; JPN-017 completed

- Listening 1, 4, 5, 6, 14, 48, 50 gave away answers of the same-number reading passage; 27 and 43 shared its setting. All nine rewritten, reading unchanged: harness/content-audit/jpn-017-overlap-review.md. Rule for new content: a listening dialogue must not answer the reading questions of its lesson.
- The user approved everything on 2026-12-15 and asked for a direct push to main. IPA-003 stays uncommitted.
- PASS: lint, typecheck, unit 1054/1054, e2e 24 passed (japanese-listening, japanese-reading).

## 2026-12-15 — JPN-017 pass N4-5 (listening, lessons 46-50, all 50 written; approved)

- Last five N4 dialogues: harness/content-audit/jpn-017-n4-pass5-review.md. 50 dialogues, 100 questions; the unit test requires every lesson 1-50.
- PASS: lint, typecheck, unit 1054/1054, e2e 187 passed / 59 skipped (japanese-, course-selection, perf-001). Not committed.

## 2026-12-15 — JPN-017 pass N4-4 (listening, lessons 41-45; approved)

- Five more N4 dialogues: harness/content-audit/jpn-017-n4-pass4-review.md.
- PASS: lint, typecheck, unit 1054/1054, e2e 24 passed (japanese-listening, japanese-reading). Not committed.

## 2026-12-15 — JPN-017 pass N4-3 (listening, lessons 36-40; approved)

- Five more N4 dialogues: harness/content-audit/jpn-017-n4-pass3-review.md.
- PASS: lint, typecheck, unit 1054/1054, e2e 24 passed (japanese-listening, japanese-reading). Not committed.

## 2026-12-15 — JPN-017 pass N4-2 (listening, lessons 31-35; approved)

- Five more N4 dialogues: harness/content-audit/jpn-017-n4-pass2-review.md.
- PASS: lint, typecheck, unit 1054/1054, e2e 24 passed (japanese-listening, japanese-reading). Not committed.

## 2026-12-15 — JPN-017 pass N4-1 (listening, lessons 26-30; approved)

- First five N4 dialogues in the new minna-listening-n4.json; the listening page now shows the N5/N4 switch: harness/content-audit/jpn-017-n4-pass1-review.md.
- PASS: lint, typecheck, unit 1054/1054, e2e 24 passed (japanese-listening with the switch, japanese-reading). Not committed.

## 2026-12-15 — JPN-017 pass N5-5 (listening, lessons 21-25, N5 complete; approved)

- Five more N5 dialogues: harness/content-audit/jpn-017-n5-pass5-review.md. N5 now has 25 dialogues and 50 questions.
- PASS: lint, typecheck, unit 1054/1054, e2e 24 passed (japanese-listening, japanese-reading). Not committed.

## 2026-12-15 — JPN-017 pass N5-4 (listening, lessons 16-20; approved)

- Five more N5 dialogues: harness/content-audit/jpn-017-n5-pass4-review.md. Lesson 20 is the first in plain form (questions stay polite).
- PASS: lint, typecheck, unit 1054/1054, e2e 24 passed (japanese-listening, japanese-reading). Not committed.

## 2026-12-15 — JPN-017 pass N5-3 (listening, lessons 11-15; approved)

- Five more N5 dialogues: harness/content-audit/jpn-017-n5-pass3-review.md. Words whose kanji are taught are now in kanji in lessons 6-15 (reading unchanged).
- PASS: lint, typecheck, unit 1054/1054, e2e 24 passed (japanese-listening, japanese-reading). Not committed.

## 2026-12-15 — JPN-017 pass N5-2 (listening, lessons 6-10; lessons 1-10 approved)

- Five more N5 dialogues (10 questions): harness/content-audit/jpn-017-n5-pass2-review.md. Pass 1: フランス and じどうしゃ replaced by taught words. `use-japanese-speech.ts` no longer picks the robotic macOS character voices (Eddy, Flo, …) when a natural Japanese voice exists.
- User report: the dialogue plays once, then silence on replay. Not reproduced in Chrome or Brave; Safari untested. The shared hook was hardened (see the evidence) and waits for the user to confirm. The English speech code (word-sets/speak.ts, listening, ipa) has the same cancel-then-speak pattern and is unchanged. The user then heard it normally in Chrome: the fault was in their long-running Brave session; the playback error now says to reopen the browser.
- PASS: lint, typecheck, unit 1052/1052, e2e 49 passed / 2 skipped. COURSE-008/VOCAB-019 were pushed to main (1dfeb6b); the affected e2e on that exact commit: 156 passed / 144 skipped. JPN-017 is not committed.

## 2026-12-15 — VOCAB-019 varied practice with tricks (completed)

- The user approved it on 2026-12-15 (V2).
- User request: 20 questions in Easy, 30 in Hard, varied kinds with tricks from easy to advanced, one wrong answer in Hard restarts the whole test, a full Easy run still passes the set, sentence words that show their meaning when pressed. The user rejected pausing the Hard clock while a meaning is open.
- `FE/src/features/word-sets/questions.ts` builds the run (7 kinds; tricks from look-alikes, opposites and other word forms; synonyms and shared senses kept out; a sentence always has its translation or the missing word's meaning). A Hard restart gets new questions. `sentence-text.tsx` + `sentence-words.ts` show meanings from the sets already on the site (no request, works for guests).
- PASS: lint, typecheck, unit 1051/1051, e2e 78 passed / 102 skipped. Committed on main.

## 2026-12-15 — COURSE-008 finished on both paths (completed)

- Course units use the same map; a finished unit offers "Go to unit N". Both reviewers' round-two findings were fixed with tests but not looked at again. The verifier found the motion timing test measured nothing under reduced motion; it now runs with motion on. AC3 now says the 0.8 s sequence follows a 0.25 s pause on return.
- The user approved the final result on 2026-12-15 (V3); status `completed`, committed on main.

## 2026-12-15 — COURSE-008 zigzag path map (TOEIC prototype; waiting on the user)

- The user approved pausing JPN-017 (blocked on its V2, code kept in the tree) and starting COURSE-008. Reference notes: docs/ui-reference-roadmap.md.
- New shared `FE/src/components/path-map.tsx` (+css) draws the TOEIC week as a zigzag: large nodes, cards, a drawn line, up to two stars on word sets, "better later" labels with nothing locked, and one 0.78 s finish sequence (also on return from a lesson; a fade only under reduced motion). The course path still has the COURSE-007 list.
- PASS on the prototype: lint, typecheck, unit 1014/1014, e2e 43 passed / 56 skipped by design (course-008-path-map, toeic-path, toeic-path-design, course-007-path-next, ui-011). Not yet run: course path specs, reviewer agents (after the course path is done). No evidence recorded yet. Nothing committed.

## 2026-12-13 — IPA-003 reopened (in progress)

- The user reopened IPA-003: keep Azure (scripted, en-GB), IPA lab only, the user creates an F0 Speech resource for V3 (docs/decisions/0003, "Reopened").
- Server: GET `/api/v1/me/pronunciation-feedback` reports `{ available }`; only WAV/Ogg accepted (Azure cannot read WebM) and sent with Azure's codec content types. FE: `api-client` sends FormData as multipart; recordings converted to 16 kHz mono WAV (`ipa/wav.ts`); `IpaPronunciationFeedback` in the IPA lab recorder for signed-in learners (per-check consent, word choice, estimate + confidence + per-sound text labels, service-state errors).
- PASS: lint, typecheck, unit 949/949, e2e 75 (ipa-003-pronunciation, ipa-course, ipa-media, ipa-localization, guest; 3 projects, production build, axe light/dark). Not run: `tests/server/owner-pronunciation.test.ts` (needs `--server-integration`, approval), full `--frontend` (api-client is shared). V1/V2 not re-recorded; V3 needs the user's Azure key. Nothing committed.

## 2026-12-15 — COURSE-007 path completion, next step and path map (completed)

- User report with screenshots: a set passed in Hard stayed unticked on the TOEIC path, no next-lesson action after passing, and a request for a drawn path (forumflashstudy.com/roadmap returned 403; not used). VOCAB-018 committed on wip/VOCAB-018 (65d526b) and set to blocked awaiting its V2; COURSE-007 on wip/COURSE-007.
- Easy or Hard completes a word-set task in both paths; a lesson opened from a path ends with the path's next task and a way back; week/unit task lists are drawn as path maps. Captures for review in the e2e output (course-007-path-next).
- V1 recorded: typecheck, lint, unit 993/994 (one load timeout, passes alone), e2e 14 + 69 passed. V2: the user approved the captures; status `completed`, committed on wip/COURSE-007.
- Running ui-014-word-set-review rewrote the gitignored local captures in docs/reviews/evidence/UI-014/local, so harness/verify.mjs now also reports them as changed.

## 2026-12-14 — VOCAB-018 natural answer glosses, one right option (V1 pass; V2 waits on the user)

- User report from Hard practice: "which" with the option "nào" reads oddly; asked to check everything. Reviewed all 470 function-word glosses and all 579 one-syllable glosses across A1–C2 and TOEIC; 102 corrected in `FE/scripts/word-lists/gloss-fixes.txt` (bare words such as at=tại, of=của; sense mismatches such as when=khi for the question word, usually=thường xuyên, else vs its "or else" example).
- Found 50 same-set pairs whose glosses share a sense (much/many, hi/hello, study/learn): a choice question could offer two right answers. `FE/src/lib/meaning-senses.ts` now keeps such options out of word-set practice, vocabulary checkpoints and the notebook quiz; `tests/unit/meaning-senses.test.ts` checks every set.
- V1 recorded: lint, typecheck, unit 986/986, data --check for all levels. No e2e run. Nothing committed.

## 2026-12-13 — IPA-009 completed

- V3 content review of `FE/src/features/ipa/prosody.ts` (12 drills, 72 items) against Cambridge Dictionary (UK) and Oxford Learner's Dictionaries: 72/72 match, no corrections (harness/content-audit/ipa-009-prosody-review.md). First pass by the AI assistant from its knowledge of the references; approved by the user. Recorded IPA-009-V3 (pass), status `completed`.
- `node harness/verify.mjs`: the only FAILs are evidence captures missing or changed on this Mac (known, Windows-only captures). Nothing committed.
- User decision 2026-12-13: the A1 AI-written marks stay; no content or UI change.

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
## 2026-12-09 — COURSE-004 part 1 implemented (TOEIC 650 track in the course), blocked on AC2 and review

- The user chose to build COURSE-004 without duplicating COURSE-006: course unit N (29–52) is week N of the TOEIC path schedule (word sets, L/R lessons, part strategy, timed practice); 2T-a adds one B1 grammar point per unit. `features/course/toeic-track-units.ts`; `courseUnits("toeic")` now ends at 52.
- AC3: optional TOEIC Speaking & Writing strand per unit (SPEAKING-003/WRITING-003 tasks) with a self-assessment stored as `u<n>-sw-*` marks, never counted in unit progress. Strategy tips open in-page (`#course-strategy`).
- AC2 (full 200-item TOEIC L&R test) not started; timed rows open the TEST-001 short mock and say so.
- V1: lint, typecheck, build, unit 830/830 (new tests/unit/course-toeic-track.test.tsx), course-path e2e on three viewports with axe. Captures `docs/reviews/evidence/COURSE-004/2026-12-09` (84 PNG). Not committed.
## 2026-12-09 — COURSE-004 AC2: full 200-item TOEIC test; feature blocked on review

- Original full-length TOEIC-format L&R form: `features/tests/full-toeic.ts` (types, builders, 45 + 75 min), `full-toeic-listening.ts` (1–100: 6 photos on existing scenes, 25 Q–R, 13 conversations, 10 talks, graphics and implied-meaning items), `full-toeic-reading.ts` (101–200: 30 Part 5, 4 Part 6 texts with insertion items, 29 single + 2 double + 3 triple Part 7). New part id `toeic-l1`, `TestQuestion.scene`.
- Tests → "Đề đầy đủ" now has an Exam choice (IELTS/TOEIC); `?full=toeic` opens it; course units 48 and 51 link there. Results: per-part counts and readiness label, no scaled score.
- V1: lint, typecheck, build, unit 839/839 (new full-toeic.test.ts), e2e tests-full-toeic (matrix + axe), tests-full-ielts, course-path TOEIC journey. Captures added to `docs/reviews/evidence/COURSE-004/2026-12-09`; V3 list `harness/content-audit/course-004-review.md`. Not committed.
## 2026-12-09 — Japanese grammar tables: coloured endings; horizontal-rollout skill

- User request: in Thể thông thường the changing ending was hard to see. `features/japanese/conjugation-ending.ts` splits each conjugation row into shared stem + ending; `japanese-grammar.tsx` marks the ending (`.table mark`: accent + bold). Rolled out to every conjugation table (danh-tu, the-masu, the-thuong); the particle table is left alone. ます/ません stay whole; いい row is irregular and is coloured whole. Test `tests/unit/conjugation-ending.test.ts` enumerates the tables. japanese-minna + grammar-search e2e passed. Not committed.
- New skill `.agents/skills/horizontal-rollout` (mirrored in `.claude/skills`, registered in harness/verify.mjs and README, referenced from CLAUDE.md).
## 2026-12-09 — Japanese search accepts romaji (horizontal rollout)

- `features/japanese/romaji.ts`: romaji → hiragana (Hepburn + Kunrei, っ, ん, macrons) and a kana key (katakana → hiragana, ー → vowel). Used by all three Japanese searches: vocabulary (kana of words/phrases), Kanji N5 (readings) and grammar search; Latin queries still match meanings as before, romaji only adds results.
- Test `tests/unit/japanese-romaji.test.tsx`; lint, Japanese unit tests (92) and e2e japanese/minna/grammar-search (80) passed. Not committed.
## 2026-12-09 — JPN-009 kana chart implemented, blocked on V2

- User request: hiragana vs katakana. New Japanese section "Bảng chữ cái" (first in the Japanese menu, home and guest): `features/japanese/kana.ts` (46 basic, 25 voiced, 33 combined; katakana derived from hiragana; Hepburn romaji), `japanese-kana.tsx` (Hiragana / Katakana / Compare both, sound groups, hide romaji, browser audio, notes on っ/ー/particles, look-alike pairs), copy in `i18n/japanese-kana.ts` VI/EN/ES/JA. On phones the compare view stacks hiragana over katakana.
- Fixed with it: `romajiToHiragana("n")` now returns ん (found by the kana round-trip test).
- V1: lint, typecheck, unit 856/856, build, e2e japanese-kana (axe light/dark, 3 viewports) + japanese/minna/navigation/guest (73). Captures `docs/reviews/evidence/JPN-009/2026-12-09`. Not committed.
## 2026-12-09 — Japanese grammar: polite ↔ plain comparison table

- User noticed the theory lacked the polite ↔ plain mapping. `the-thuong` in `minna-grammar.json` now has a `compare` table (V, Aい, Aな・N × present/negative/past/past negative: Vます→Vる … Aな・Nじゃありませんでした→Aな・Nじゃなかった) with a note. `japanese-grammar.tsx` renders every grammar table through one `formTable` helper; formula cells keep V/A/N plain and colour the ending (`splitFormula` in conjugation-ending.ts, tested for every compare row). Lint, typecheck, Japanese unit (104) and e2e (42) passed. Not committed.
- Follow-up: the comparison is now three tables (`compares`): Thể thường của động từ (V), của tính từ い, của tính từ な・danh từ, each Hiện tại/Quá khứ × khẳng định/phủ định with a note and examples. New lesson-20 pattern "Câu hỏi thể thường: …？ / …の？" (drop か, rising tone, の softens) with four examples; grammar-search counts updated 128 → 129. Japanese unit (104) and e2e (17) passed. Not committed.
- Follow-up 2: added lesson-20 patterns 'Câu rủ thể thường: Vませんか → Vない？' and 'Câu hỏi đặc biệt: どっち・どう？・どうだった？' with examples, and the example けさ なにを たべたの？ to the plain-question pattern; grammar-search counts 129 → 131. Japanese unit (104) and e2e passed. Not committed.
## 2026-12-09 — JPN-010 kana recognition practice implemented, blocked on V2

- User-approved new feature. The kana chart page has a "Luyện tập" tab: choose script (Hiragana/Katakana/Mixed), sound group and answer mode (choose from four / type romaji); 20 questions without repeats; distractors favour the look-alike partner (シ→tsu) and same row/vowel; typed answers accept Hepburn and Kunrei; icon + text feedback; audio only after answering; results list missed kana with a retry round; missed kana come first in the next round (page-view memory only). Logic in `features/japanese/kana-quiz.ts`, UI in `kana-quiz-panel.tsx`.
- V1: lint, typecheck, Japanese unit (110), build, e2e kana-quiz (6) + japanese-kana (8). Captures `docs/reviews/evidence/JPN-010/2026-12-09`. Not committed.
- Follow-up 3 (grammar): fourth comparison table "Mẫu đặc biệt" in the-thuong (11 rows: てください→て, ないでください→ないで, てもいいです→てもいい, なくてもいいです→なくてもいい, ています→ている, なければなりません→なければならない, ることができます/できません→できる/できない, ませんか→ない？, たことがあります/ありません→ある/ない) with Vietnamese meanings; "|" in a formula cell marks the coloured part (splitFormula). Japanese unit (104), grammar e2e (17), lint passed. Not committed.
## 2026-12-10 — LISTENING-010: 18 content fixes, V1 re-passed; waiting on V2/V3

- An AI pre-review of the 24 sets (95 items) found 4 must-fix, 9 should-fix and 5 minor issues; the user asked to fix all 18 (list at the top of `harness/content-audit/listening-010-review.md`). Changed `ielts-listening-sets.ts` (new limit `TWO_NUM` for the class-trip table) and `toeic-graphic-sets.ts`.
- V1: lint, typecheck, unit 863/863, import-lessons --check 240, build, e2e listening specs 210 passed / 9 skipped on three viewports. Captures re-taken on macOS in `docs/reviews/evidence/LISTENING-010/2026-12-10` and appended to the evidence manifest (55 entries, no other entry touched). Not committed; no database touched.
- Note: on this Mac `node harness/verify.mjs` fails on ~2,700 review screenshots that exist only on the old Windows machine (also at HEAD). Do not run `evidence-manifest.mjs --write` here: it would drop those entries.
## 2026-12-10 — LISTENING-010 completed

- The user approved V2 and V3 ("Duyệt V2 và V3 LISTENING-010"); evidence recorded, status `completed`. Item types L10–L13 are `available` in `FE/src/features/course/item-types.ts` (unit 863/863, lint, typecheck). TEST-002's dependencies are now all completed; it still waits for its own V2/V3 (its captures were taken on Windows and are not on this Mac).
- The 24 sets still need `import-lessons --apply` (all 240 documents, ~665 KB) before learners see them; that needs a DATABASE_URL and the user's authorization. Not committed.
## 2026-12-10 — TEST-002: captures re-taken, 12 content fixes, abridged-Reading note; waiting on V2/V3

- Captures re-taken on macOS (`docs/reviews/evidence/TEST-002/2026-12-10`, 48). An AI pre-review of the 120 items found every key correct and every evidence verbatim, plus 1 must-fix (Listening Q7/Q8 out of audio order), 6 should-fix (guessable answer letters, three arguable TFNG/YNNG statements) and 5 minor; all fixed at the user's request (Listening Q23 kept as advised). Summary at the end of `harness/content-audit/test-002-review.md`, which was regenerated from the source.
- Reading passages are ~300–450 words per section vs ~700–900 in the real test. The user chose to keep them and say so: new `full.shortReading` copy (EN/VI/ES/JA) on the IELTS setup screen. Lengthening the passages would be a separate feature.
- V1: lint, typecheck, unit 863/863, build, e2e tests-full-ielts/tests-full-toeic/tests-checkpoints/course-path 77 passed, 64 skipped. Not committed.
## 2026-12-10 — TEST-002 completed

- The user approved V2 and V3 ("Duyệt V2 và V3 TEST-002"); evidence recorded at 534fb96, status `completed`. COURSE-005 AC2 (full-length tests, units 65–72 link to `tests?full=<variant>`) can now be re-checked; COURSE-005 still needs COURSE-003 and WRITING-003 (both waiting on review) and its own V2/V3. Not committed.
## 2026-12-10 — WRITING-001: captures re-taken, checker and content fixes; waiting on V2

- An AI pre-review of the 24 tasks (33 learner answers run through the checker) found 2 must-fix (accents in "Việt Nam" marked wrong; possessives treated as subjects, swapping plural and verb hints) and 16 more; all fixed at the user's request. Checker changes also reach exam writing (shared `tokens`, `isPluralPair`, `isVerbPair`); its tests pass. Fix list in `docs/reviews/writing-001-local-writing.md`.
- V1: lint, typecheck, unit 868/868, build, e2e writing/writing-exam/guest 54 passed, 9 skipped. Captures `docs/reviews/evidence/writing-001/2026-12-10` (72) in the manifest. Not committed.
## 2026-12-10 — WRITING-001 completed

- The user approved V2 ("Duyệt V2 WRITING-001") at c7de2a8; status `completed`. WRITING-003 now only waits for its own V2/V3 (captures are Windows-only: re-take first). Not committed.
## 2026-12-11 — WRITING-003: captures re-taken, 21 fixes; waiting on V2/V3

- An AI pre-review of the 24 exam tasks found 5 must-fix (shelves/stood/rode rejected in picture items; -ing hint on "is beside", "are healthy" etc.; question word order in a letter prompt; an IELTS model with an unclear position), 9 should-fix and 7 minor; all fixed at the user's request. check.ts gained shelf, stand, ride (shared with WRITING-001). Summary in `harness/content-audit/writing-003-review.md`.
- V1: lint, typecheck, unit 871/871, build, e2e writing-exam/writing/course-path 79 passed, 23 skipped. Captures `docs/reviews/evidence/WRITING-003/2026-12-11` (54) in the manifest. Not committed.

## 2026-12-11 — WRITING-003 completed

- The user approved V2 and V3 ("Duyệt V2 và V3 WRITING-003") at 7b4b877; status `completed`. W04–W08 flipped to `available` in `FE/src/features/course/item-types.ts` (course-validator and exam-writing tests pass, 54/54). Not committed.

## 2026-12-11 — COURSE-001 server integration passed

- Approved run on disposable PostgreSQL 17: server tests 192/192, Next logged-in flows 5/5 (incl. GET /api/v1/me/lesson-activities). Captures re-taken on macOS for COURSE-001 (30) and ONBOARD-001 (36). Waiting on user V2/V3 and ONBOARD-001/LISTENING-008 reviews. Not committed.

## 2026-12-11 — ONBOARD-001 completed

- The user approved V2 ("Duyệt V2 ONBOARD-001") on the macOS captures docs/reviews/evidence/onboard-001/2026-12-11 (36); status `completed`. COURSE-001 now waits on LISTENING-008 and its own V2/V3. Not committed.

## 2026-12-11 — Grammar: had/were explanations (user report)

- User report on "She wishes she ___ (not / say) that" (answer "wasn't said"). Rewrote the 21 drill explanations whose answer is had/hadn't/were/weren't in past perfect, 2nd/3rd conditionals, mixed conditionals and wish (EN/VI/ES): reason + "the same for every subject"; the wish one also says "wasn't said" is passive. B2 theory (wish, mixed conditionals) now states had/were for every subject, with a wrong/right example. New test `FE/tests/unit/grammar-invariant-auxiliaries.test.ts` enumerates every instance. Unit 894/894, lint, typecheck, grammar e2e (mobile) pass. Changes owner-approved content (GRAMMAR-002-V3, CONTENT-016): needs the owner's approval. Not committed.

## 2026-12-11 — COURSE-001 V2/V3 approved

- The user approved V2 and V3 ("Duyệt V2 và V3 COURSE-001"). Stays `blocked` only on LISTENING-008 (real-device V2). Not committed.

## 2026-12-11 — LISTENING-008 and COURSE-001 completed

- The user reported the LISTENING-008 real-device check as passed ("Duyệt V2 LISTENING-008"; devices not named); status `completed`. COURSE-001 had V1/V2/V3 passing and only waited on it; now `completed`. Not committed.

## 2026-12-11 — COURSE-003 V1 re-passed; waiting on V2/V3

- Dependencies complete. Fixed stale path copy `ieltsTrackHere` (EN/VI/ES/JA said full-length tests were missing; TEST-002 added one in units 65–72) and updated the V3 list's known limits. Lint, typecheck, unit 914/914, build, course-path e2e 41 passed. Captures docs/reviews/evidence/COURSE-003/2026-12-11 (56) in the manifest. Not committed.

## 2026-12-11 — VOCAB-016 completed; COURSE-004 and COURSE-005 V1 passed (macOS)
- VOCAB-016 V1 pass (unit 926/926, lint, typecheck, build, full e2e + re-run); status completed.
- COURSE-004: AI pre-review of 200 items, fixes to items 163/180/183/185/189/199; V1 pass; captures COURSE-004/2026-12-11 (84).
- COURSE-005: AC2 delivered by TEST-002; V1 pass for AC1–AC4; review doc pre-review added; captures COURSE-005/2026-12-11 (84).
- Stale course-selection e2e count fixed (JPN-009 kana link). Outside scope and still failing: header-fit guest vi/es 761–768px, japanese-grammar-search (2 of 6 widths).

## 2026-12-11 — COURSE-005 V2/V3 approved by the user
- Decision: keep 8 test units (65–72) on one full form. Completion waits for COURSE-003 V2/V3.

## 2026-12-11 — COURSE-003 V2/V3 approved; COURSE-003 and COURSE-005 completed
- COURSE-004 dependencies complete; waits only for its V2/V3.

## 2026-12-11 — COURSE-004 V2/V3 approved; COURSE-004 completed

## 2026-12-11 — two e2e failures fixed
- header-fit: S text at 761–799px hides the quick-dictionary label and logo wordmark (vi/es sign-in link overflowed).
- japanese-grammar-search: wait for the Radix select to close and return focus before pressing Space on a radio.
- Both specs 48/48 with --repeat-each=3 (desktop).

## 2026-12-12 — VOCAB-011 V2 approved by the user; completed

## 2026-12-12 — COURSE-006 V2 approved by the user; completed

## 2026-12-12 — JPN-009 V2 approved by the user; completed

## 2026-12-12 — JPN-010 V2 approved by the user; completed

## 2026-12-12 — JPN-006 V2 approved by the user; completed

## 2026-12-12 — JPN-008 V2 approved by the user; supplement marked reviewed; completed
- 5 lesson-19 patterns in minna-grammar.json still carry the draft badge (not part of JPN-008).

## 2026-12-12 — VOCAB-015 V2 approved by the user; completed (A2–C2/TOEIC extension unblocked)

## 2026-12-12 — approvals: VOCAB-013, UI-013, UI-014 (V2) and AUTH-005 (V3 manual) completed; IPA-009 V2 pass, V3 open

## 2026-12-12 — 5 lesson-19 Japanese patterns approved by the user
- た-form experience (V たことが ありません / ありますか) and なります patterns: draft flag removed from minna-grammar.json; no grammar item is a draft now. Lint, typecheck, unit 926/926, japanese-minna + grammar-search e2e 14 passed (desktop). Not a tracked feature.

## 2026-12-12 — VOCAB-017 added (pending): extended word entries for A2–C2 and TOEIC, one level per pass

## 2026-12-12 — VOCAB-017 pass 1 (A2) V1 passed; waiting for the user V2
- 793 A2 entries (912 senses), 151 row fixes (5 in NAWL; build-word-entries now writes NGSL/NAWL/TSL), 26 examples replaced (23 VOCAB-014 rewrites), 37 unit words changed (degree sense 2).
- Lint, typecheck, unit 928/928, e2e 135 passed; captures VOCAB-017/2026-12-12 (24). Review: harness/content-audit/vocab-017-a2-review.md.

## 2026-12-12 — VOCAB-017 A2 approved by the user (V2, pass 1 of 6); B1 next

## 2026-12-12 — VOCAB-017 pass 2 (B1) V1 passed; waiting for the user V2
- 1054 B1 entries (1238 senses), 224 row fixes on 190 words (no example replaced), 27 unit and 16 IELTS track words changed (10 lines pick sense 2).
- Fixed: expanded row now shows further senses of the row part of speech; track builder takes the sense by part of speech (shared word-senses-lib.mjs).
- Lint, typecheck, unit 932/932, e2e 135 passed; captures VOCAB-017/2026-12-12-b1 (24). Review: harness/content-audit/vocab-017-b1-review.md.

## 2026-12-12 — VOCAB-017 B1 approved by the user (V2, pass 2 of 6); B2 next

## 2026-12-12 — VOCAB-017 pass 3 (B2) V1 passed; waiting for the user V2
- 591 B2 entries (686 senses), 173 row fixes on 130 words (no example replaced), 4 IELTS track nouns changed, no unit word changed.
- Lint, typecheck, unit 934/934, e2e 135 passed; captures VOCAB-017/2026-12-12-b2 (24). Review: harness/content-audit/vocab-017-b2-review.md.

## 2026-12-12 — VOCAB-017 B2 approved by the user (V2, pass 3 of 6); C1 next

## 2026-12-12 — VOCAB-017 C1, C2 and TOEIC together (user request) V1 passed; waiting for the user V2
- C1 286 words (70 fixes), C2 215 (72), TOEIC 1250 (1329 senses, 412 fixes); 81 TOEIC track meanings now from TOEIC entries.
- Bug fixed: --apply-fixes wrote TOEIC definition fixes to NGSL/NAWL (would change 44 approved A1–B2 rows); restored, TOEIC now writes to TSL, unit test added.
- Lint, typecheck, unit 939/939, e2e 135 passed; captures VOCAB-017/2026-12-12-c1c2toeic (36). Review: harness/content-audit/vocab-017-c1-c2-toeic-review.md.

## 2026-12-12 — VOCAB-017 C1, C2 and TOEIC approved by the user (V2); VOCAB-017 completed

## 2026-12-13 — JPN-011 started (IPA-003 paused by the user)
- Added 7 draft N5 grammar patterns (original examples); tests updated for 138 patterns; unit 949/949, lint, typecheck, grammar-search e2e desktop 7/7. Waiting on V2.
- JPN-011 V2 approved by the user; draft flags removed; feature completed.

## 2026-12-13 — JPN-012 N4 grammar (V1)
- 93 draft N4 patterns for Minna lessons 26-50 in 8 sections; tests updated (231 patterns, 17 sections); unit, lint, typecheck, Japanese e2e on 3 viewports pass. Waiting on V2.
- JPN-012 V2 approved by the user (93 items); draft flags removed; feature completed.

## 2026-12-13 — JPN-013 N4 practice questions (V1)
- 75 fill-in questions for lessons 26-50; unit 953/953, lint, typecheck. Waiting on V2.
- JPN-013 V2 approved by the user (75 questions); feature completed.

## 2026-12-13 — JPN-014 pass 1 (lessons 26-30)
- 175 vocabulary entries; dynamic lesson list/ranges; copy updated. Unit (with per-file reruns under machine overload), lint, typecheck, Japanese e2e desktop pass. Waiting on V2.
- JPN-014 pass 1 approved (V2). Pass 2 (31-35): 167 entries; unit 956/956, lint, typecheck, Japanese e2e on 3 viewports after count fix. Waiting on V2.
- JPN-014 pass 2 approved (V2). Pass 3 (36-40) built; translator N5 forms limited to lessons 1-25; unit 956/956, lint, typecheck, Japanese e2e. Waiting on V2.
- JPN-014 pass 3 approved (V2). Pass 4 (41-45) built; unit 956/956, lint, typecheck, Japanese e2e 88 passed. Waiting on V2.
- JPN-014 pass 4 approved (V2). Pass 5 (46-50) built; translator N4 enabled; 存じます group fixed and conjugation test hardened; unit 956/956, lint, typecheck, Japanese e2e 95 passed. Waiting on V2.
- JPN-014 pass 5 approved (V2); feature completed.

## 2026-12-13 — JPN-015 kanji N4 + stroke order (lessons 26-50)
- 88 N4 kanji in 5 lesson-range groups: records, KanjiVG strokes, Han-Viet, word meanings, 192 sheets (N5 sheets identical), 37 enriched readings, N5/N4 switch. Unit 957/957, lint, typecheck, build, kanji e2e 168 passed on 3 viewports. Waiting on V2.
- JPN-015 approved (V2, all 88 kanji); feature completed.

## 2026-12-14 — JPN-016 pass 1 (reading, lessons 26-30)
- New japanese-reading section and five passages; Japanese nav copy updated. Unit 961/961, lint, typecheck, build, full e2e 1375 passed. Waiting on V2.
- JPN-016 pass 1 approved (V2).
- JPN-016 scope extended to N5 (lessons 1-25). N5 pass 1 (1-5) and the N5/N4 switch built; unit 961/961, lint, typecheck, reading e2e 36 passed. Waiting on V2.
- JPN-016 N5 pass 1 approved (V2).
- JPN-016 N5 pass 2 (6-10) built; unit 961/961, lint, reading e2e 12 passed. Waiting on V2.
- JPN-016 N5 pass 2 approved (V2).
- JPN-016 N5 pass 3 (11-15) built; unit 961/961, lint, reading e2e 12 passed. Waiting on V2.
- JPN-016 N5 pass 3 approved (V2).
- JPN-016 N5 pass 4 (16-20) built; unit 961/961, lint, reading e2e 12 passed. Waiting on V2.
- JPN-016 N5 pass 4 approved (V2).
- JPN-016 N5 pass 5 (21-25) built; N5 complete (1-25). Unit 961/961, lint, reading e2e 12 passed. Waiting on V2.
- JPN-016 N5 pass 5 approved (V2); N5 complete.
- JPN-016 N4 pass 2 (31-35) built; unit 961/961, lint, reading e2e 12 passed. Waiting on V2.
- JPN-016 N4 pass 2 approved (V2).
- JPN-016 N4 pass 3 (36-40) built; unit 961/961, lint, reading e2e 12 passed. Waiting on V2.
- JPN-016 N4 pass 3 approved (V2).
- JPN-016 N4 pass 4 (41-45) built; unit 961/961, lint, reading e2e 12 passed. Waiting on V2.
- JPN-016 N4 pass 4 approved (V2).
- JPN-016 N4 pass 5 (46-50) built and approved (V2); feature completed. Unit 961/961, lint, typecheck, build, full e2e 1375 passed.

## 2026-12-14 — JPN-017 pass N5-1 (listening, lessons 1-5)
- JPN-017 defined from the user's choice (Choukai listening 1-50). New japanese-listening section; five N5 dialogues, 10 questions; dialogue speech line by line at normal/slow rate; script locked until answered; reading picker/questions moved to shared comprehension-ui.tsx. Unit 967/967, lint, typecheck, build, e2e 49 passed (listening, reading, course-selection, perf-001). Waiting on V2.

## 2026-12-14 - IPA-010

IPA-010 on main at 58d6b76 (uncommitted): first-vowel IPA primer, direct practice, self-review and next sound. Targeted checks passed: 13 unit tests, 33 browser journeys, lint and typecheck. Light-mode captures in docs/reviews/evidence/ipa-010. Global harness check reports missing historical evidence. Pending owner review and checkpoint permission for wip/IPA-010.

## 2026-12-14 - IPA-010 guided sequence

IPA-010 revised on main at 58d6b76 (uncommitted). Guide now progresses from IPA to the existing video, read-aloud instructions and scoped exercises. 13 unit and 42 browser tests passed, including stepping backward and starting the scoped exercise across three viewport sizes. Embedded video URL verified with a stub, external playback untested. Lint and typecheck passed. Mobile intro reviewed in docs/reviews/evidence/ipa-010/mobile-intro.png. Awaiting owner review and checkpoint permission on wip/IPA-010. Historical evidence files still missing from global verification.

## 2026-12-14 - IPA-010 mobile video

Mobile video fix: shared iframe now owns its responsive dimensions in normal layout. Both video entry points passed six focused browser tests; the live embed filled its frame at 390 and 430 CSS pixels in Chromium mobile emulation.

## 2026-12-14 - IPA-010 dedicated entry

IPA-010 now uses a dedicated guided lesson button for /i?/. Original articulation Guide, Video, Practice and Quiz actions are available. 13 unit and 9 Chromium checks passed for the dedicated guided lesson and original actions on mobile, tablet and desktop. Browser run built the frontend. Full suite and physical phones not tested in this revision.
## 2026-12-14 - IPA-010 header introduction
The per-card /iː/ guided-lesson button was replaced by an "IPA là gì? Cách học" header button. It opens an introduction to IPA and how to study on the page, and its start action opens the existing /iː/ guided lesson. Lint, typecheck, 45 IPA unit tests and 36 IPA browser tests (desktop, tablet, mobile) passed. Physical phones not tested.
## 2026-12-14 - IPA-010 completed
The user approved IPA-010 as a whole and asked to mark it completed. Review evidence recorded at 8d37068 (pushed); no IPA screenshot set was shown to the user in this session.

## 2026-12-17 — JPN-018 Riki N5 course
- Collected the Riki Nihongo N5 course (user-owned, course 18) via Claude in Chrome: 871 flashcard words, 121 grammar/reading PDFs (deduplicated, text extracted); wrote riki-n5-{vocabulary,grammar,reading}.json (picture-based questions and workbook blanks dropped, readings 3-4 omitted; example translations and reading answers AI-written).
- Added the japanese-riki section (home + guest), copy in VI/EN/ES/JA, optional explanation in the shared ComprehensionQuestions. CONTENT-017 set to blocked. V1 recorded; V2 (user review) pending.
- 2026-12-17 JPN-018: grammar patterns, notes and examples got {漢字|よみ} furigana (FE/scripts/add-riki-furigana.mjs, kuromoji; counter/context readings fixed by hand) and the grammar view renders it with KanjiFurigana. Unit 1066/1066, lint, typecheck, Riki e2e 12/12 pass; new V1 evidence. Readings await user review (V2).
- 2026-12-17 JPN-018: added the Riki exercises part (riki-n5-exercises.json: 41 sets, 641 items with Riki answer keys from the owner's completed attempts; picture parts and transcript-less listening dropped; listening via speech synthesis of the transcript). Shared ComprehensionQuestions got optional before/extra slots and per-question lang. Unit 1068/1068, lint, typecheck, Riki e2e 12/12, navigation e2e 25 passed/2 skipped.
- 2026-12-17 JPN-018: added the Riki tests part (riki-n5-tests.json: 9 completed ability tests, 209 items; listening and picture items dropped; no explanations from Riki). Unit 1070/1070, lint, typecheck, Riki e2e 12/12, navigation e2e 25 passed/2 skipped.
- 2026-12-17 JPN-018: 260 AI-written explanations (main idea only, labelled in the UI) for all Riki test items and exercise items without one. Unit 1079/1079, lint, typecheck, e2e 37 passed/2 skipped.

## 2026-12-17 — JPN-019 sentence translations

- User confirmed Minna N5/N4 and Riki N5. Added one shared sentence reader with independent reveals, localized controls and explicit pairs for all 73 passages (673 units). Whole-passage translation remains available. CONTENT-018 paused with its uncommitted work preserved.
- PASS 20 focused unit/component tests, scoped lint, typecheck and 36 affected browser tests with axe across desktop/tablet/mobile and light/dark. Six screenshots inspected. First build/typecheck failures corrected. Full unit/full frontend not run. Global harness still fails on missing/changed historical evidence.
- V1 passed; V2 translation/UI review pending. No commit/push. Details in docs/reviews/jpn-019-sentence-translation.md.

## 2026-12-18 — JPN-018: 14 missing kanji added to the Kanji catalog (V2 open)

- User request. 字牛犬馬者言米肉好寺町病回同 now have catalog records (study group 9 "Bổ sung (Riki)", N5 page 102 -> 116 kanji / 9 groups, catalog 190 -> 204, 343 game targets), full sheets (On/Kun words, examples, Han-Viet) and KanjiVG stroke order, so the Riki Kanji part shows full tiles for 124 of 125 characters (田 keeps its old sheet-only state).
- Sources (fetched into a scratch dir, sha256 checked against the pinned snapshot): OpenJLPT rev 0d1d3410 kanji n5-n1 + vocab n5/n4 (CC BY-SA 4.0), KanjiVG commit 9b39713 (CC BY-SA 3.0). New script FE/scripts/append-japanese-kanji-riki.mjs; sheets rebuilt with build-kanji-sheets.mjs (the 192 older sheets are byte-identical); Hán Việt, word meanings, 14 meanings, 7 sentence translations and 17 original example sentences are AI-written and need review. Tatoeba 122996 (maggots) skipped on purpose.
- Tests updated for the larger catalog (catalog/enrichment/minna-content unit counts; e2e japanese/sheet/game counts) and a Riki test that every course kanji has sheet, catalog entry and strokes. PASS: lint, typecheck, 4 affected unit files, japanese-riki/japanese/sheet/game e2e desktop+mobile. japanese.spec.ts "speak exact kana" fails with and without this change (pre-existing). Full suites not run.

## 2026-12-23 — AI-001 V1 recorded, D1 prompting groundwork, vocabulary audit
- AI-001: V1 evidence recorded at HEAD 31960e1 (36 unit tests, scoped lint, typecheck); status moved to `blocked` on V2 (security, privacy and cost review has no recorded evidence). Committed on `wip/ai-001` with the user's authorization.
- Backlog: added AI-003 (local `claude -p` adapter, STRICT), AI-005 (writing corrector: schema, validator, prompts, eval), VOCAB-023 (read-only vocabulary audit) and VOCAB-024 (AI enrichment of the gaps), all `pending`.
- Uncommitted, belonging to AI-005: `FE/src/server/ai/schemas/writing-feedback.ts` and `guardrails/output-validator.ts` with 25 passing tests (steps 1-2 of D1). Uncommitted, belonging to VOCAB-023: `FE/scripts/audit-vocabulary.mjs` (baseline: 5,016 rows, no synonyms 2,236, no family 4,214, no collocations 2,550, example without Vietnamese 1,203).
- `harness/evidence-manifest.json` was already modified before this session and was left alone. `node harness/verify.mjs` still fails only on the known missing Windows screenshots.

## 2026-12-23 — AI-001 completed after its V2 review; AI-005 step 3 written
- V2 review (read-only security reviewer subagent) found three medium defects in `FE/src/server/ai/call.ts`, confirmed by reading the code and fixed: a malformed provider response left its hold behind, raw errors were treated as unbilled, and the attempt timeout was not enforced by the harness. 6 new negative tests (5 fail on the old code); 42 tests in `ai-foundation.test.ts`, scoped lint and typecheck pass. ADR 0008 records the new behaviour and the seven accepted follow-ups.
- AI-001 V1 and V2 evidence recorded, status `completed`. V2 rests on a subagent review the author did not repeat after the fixes; follow-ups 4-10 are unverified and unfixed.
- AI-005 step 3 (renderer, registry, corrector.v1.xml, 25 tests) is written and uncommitted, with steps 1-2. AI-005 stays `pending`; next is to set it `in_progress` (its dependency AI-001 is now completed), then step 4.

## 2026-12-23 — AI-005 steps 4-7 written (uncommitted)
- Step 4: input validator and `corrector.ts`. Step 5: eval sets (20 development, 10 frozen holdout, 10 injection); gold written by the author and reviewed by a subagent only, not by a teacher. Step 6: metrics and runner.
- Step 7: `corrector.v2.xml` = v1 plus five newly written few-shot examples, none sharing a four-word run with an eval case. Default stays v1. No live model has run either version, so there is no quality result (waits for AI-003).
- AI unit tests 173/173, scoped lint and typecheck passed. AI-005 is `in_progress`; no V1/V2 evidence recorded yet. Next: step 8 (injection matrix), step 9 (prompt id, version and hash in trace events).
- Steps 1-7 committed on `wip/ai-001` (4d25bc6, not pushed). Step 8 written, uncommitted: injection matrix plus tests (194/194), and a fix in the output validator so a link or tag in `corrected` must come from the quoted phrase.
- Step 8 committed as 54e1058. Step 9 written, uncommitted: prompt id, version and hash in trace events (198/198, lint, typecheck). Next: AI-005 V1 evidence and V2 review of the injection matrix.
- Step 9 committed as 2bfdc86. V2 review (read-only security reviewer subagent) at 2bfdc86: AC2 and AC6 do not fully hold; V2 not recorded as passed. Reproduced by a temporary probe: link and tag bypass of the quoted-phrase exemption, `javascript:` and `//host` accepted, payload in `corrected` missing from the matrix, bidi accepted in output, invisible-only change accepted, C1 and variation selectors accepted on input. Not fixed yet.
- V2 findings fixed (shared hidden-character list, word-level link check, stricter tag rule, matrix and ADR 0008 corrected; AI tests 204/204, lint, typecheck). Not fixed: returned quote may differ in whitespace from the learner's text; overlapping quotes are accepted; no length bound on `corrected` relative to `quote`. Re-review pending.
- V2 second pass at 6d07892 found a regression from that commit (hidden characters accepted in `quote`), a bypass of the word-level link check and smaller gaps. Fixed; AI tests 208/208, lint, typecheck. Third pass pending before V1/V2 evidence.
- V2 third pass at e5badf8: AC2 and AC6 met. AI-005 V1 (208 tests, lint, typecheck) and V2 recorded; status `blocked` on V3 (live v1/v2 comparison, needs AI-003). Not measured: prompt quality with a live model (AI-003).

## 2026-12-23 — AI-003 phase 1 (local `claude -p` adapter)
- Phase 0 spike and adapter written; the account email is added to every call by the CLI (accepted by the user for local use). Ledger now records the larger of reported and computed cost (AI-001 V1 re-recorded). AI tests 222/222, lint, typecheck. Uncommitted. Next: AI-003 V1 evidence and V2 security review, then the v1/v2 holdout run.
- AI-003 V2 review at 8ccae69: NOT passed. Reproduced: `@/path` in the prompt makes the CLI read a local file into the request despite `--tools ""`; `CLAUDE_CODE_DISABLE_ATTACHMENTS=1` stopped it in a direct call. Also open: guard allows unknown environments, child survives the parent, budget flag and thinking statements in ADR 0009 are wrong. Not fixed yet. Do not run the adapter on text you did not write.
- AI-003 findings fixed: attachments disabled, verified-version allow-list with live canary (passed on 2.1.112), NODE_ENV allow-list, children ended on exit and signals, ADR 0009 corrected, corrector output cap 2048. AI tests 229 pass (canary opt-in). Re-review pending.
- AI-003 re-review at daf5157: all criteria met. V1 and V2 recorded, status `completed`, five Low follow-ups listed in the V2 evidence.
- Follow-ups 1 and 2 fixed: `--settings` pins the attachment and memory switches; the canary now qualifies unlisted versions and checks input tokens (passes protected, fails unprotected). Manual eval command added (`AI_LIVE_EVAL`, `tests/unit/ai-eval-live.test.ts`); no eval has been run. AI tests 230 pass.
- Live v1/v2 comparison run (development 1 run, holdout 3 runs, claude-haiku-5-5). Holdout identical at 100% for both; v2 costs about a third more; v1 stays the default. AI-005 V1 re-recorded and V3 recorded, status `completed`. Next useful step: harder eval cases.

## 2026-12-23 — AI-006: stage 0 probe

- Feature added. Probe of `--effort` and `--json-schema` on claude 2.1.112 (details in `docs/ai-prompting-checklist.md`). No code changed; no verification evidence recorded.
- Stage 1: `AiRequest.effort` and `.jsonSchema`, CLI flags, flat schema in the corrector, two-turn budget hold, canary fixed. 237 AI tests pass (6 opt-in skipped), scoped lint and typecheck pass, live canary 4/4; with the attachment switch off its two file cases failed. 5 billed calls. No evidence recorded yet; no eval run.
- Corrector model changed to `claude-sonnet-5-6` at the user's request; price added. 237 AI tests, lint, typecheck pass; live canary 4/4 on Sonnet (3 billed calls).
- Stage 2 tooling: latency and output-token metrics, effort/schema variants in the eval command, cap 5 USD. 241 AI tests (6 opt-in skipped), lint, typecheck pass; plan mode prints 112 calls. No live run.

- 2026-12-23, tooling only: Codex + Claude coordinator (.agents/skills/orchestrate, harness/dispatch.mjs). node --test harness/dispatch.test.mjs 5/5; one live read-only run per agent on the Mac. Not tried: implement/verify/review roles live, Windows PC. Uncommitted.

## 2026-12-23 — AI-006 stage 2: effort sweep and holdout

- Ran in a Linux Docker container (claude 2.1.112, claude-sonnet-5-6). Canary 4/4; development sweep low/medium/high/medium-plain all 20/20 and injection 10/10; holdout at low 30/30, injection 10/10.
- Corrector now sends effort `low` by default (ADR 0010). AI unit tests 241 passed, 6 opt-in skipped; typecheck and scoped lint pass. No evidence records yet (stage 3).
- AI-006 stage 3 (2026-12-23): security review and canary 4/4 pass, V1-V3 evidence recorded, AI-006 completed. Uncommitted.

## 2026-12-23 — AI-007 V3: v1 vs v2 live

- 34 development and 20 new holdout cases: both versions at 100% on every quality measure (one v1 holdout call got no answer, cannot change the decision); v1 stays, P02 not demonstrated. AI-007 completed.

## 2026-12-23 — AI-008: writing-correction skill (G2)

- Skill in .agents/skills and .claude/skills, checked by the app validators, 24 trigger prompts; unit test 6/6, typecheck pass. No model call was made. Pending: V2, V3.
- AI-008 V2 (92 calls): trigger 1.00/0.917, outcome 33/34 vs 34/34 baseline, AC2 not met.
- AI-008 harder outcome set (60 calls): 28/30 with skill vs 25/30 baseline.

## 2026-12-24 — AI-015: four-part writing coach (prompt experiment)

- Prompts coach v1 (short), v2 (plus guidance), v3 (plus three examples), 12 cases A1 to C2, automatic checks. AI unit tests 302 passed, 11 opt-in skipped; typecheck and scoped lint pass. Full unit and browser suites not run. No model call. Waiting for owner approval of the levels (V2).
- Owner approved the levels; 108 Sonnet calls, all answered. Level exact 25/29/24 of 36 (short/guidance/examples). AI tests 305 passed, 12 opt-in skipped; typecheck and scoped lint pass. AI-015 completed, uncommitted.
- 2026-12-25, follow-up asked by the owner: coach v4 (v3 plus C1 and C2 examples), 36 Sonnet calls. Quote-mark notes 2/189 (v3 12/188), level exact 32/36 (24/36). Same seen cases, so tuning only. AI tests 307 passed, 12 opt-in skipped; typecheck and lint pass. Uncommitted.

## 2026-12-25 — AI-008: writing-correction 1.1.0 release evaluation (G2)

- Skill 1.1.0 (description, workflow step 4). Trigger 1.00/1.00 on 34 prompts; reviewed and frozen 30-case set 29/30 with the skill vs 27/30 without; loop traces under injected faults. Records: docs/ai-skill-checklist.md, docs/reviews/ai-008-skill-eval.md.
- The owner moved AC2 to the 30-case set; V1-V3 evidence recorded (V3 from the Codex review in the checklist); AI-008 completed.

## 2026-12-25 — writing-correction 1.2.0 re-evaluation

- Skill edited by the owner; copies synced. Trigger 1.00/1.00, outcome-v2 30/30 vs 28/30 (regression check), behaviour 7/8 (one wrong expectation) plus follow-up b9 passed. Harness now stores answers and has a behaviour mode. AI-008 V1 and V2 evidence recorded.
- outcome-v3 (50 longer cases, owner-reviewed gold): 1.2.0 50/50, 1.1.1 50/50, no skill 48/50; no measurable difference.
- outcome-v3 on gpt-6-astra (Codex): not complete, usage limit (1.2.0 50/50; 1.1.1 12 scored; no skill 0). Resume with EVAL_RESUME, see docs/reviews/ai-008-skill-eval.md.

## 2026-12-26 AI-016 study-planner agent (G4)

- Owner approved `docs/plans/agent-g4/README.md`. Branch `wip/ai-016`. Codex wrote slices 1 to 3 (astra, then gpt-6-sol high at the owner's request); Claude reviewed, fixed, wrote the hook and ran the live checks.
- Claude CLI 2.1.352 qualified by the canary; the adapter now maps its structured `tool_use` stop to `end_turn`.
- 397 AI tests, typecheck and lint pass. Live: 8/10, then 9/10 after fixes; fixed workflow 10/10. Evidence in `harness/feature_list.json`.
- Codex levels in `harness/dispatch.config.json` are now gpt-6-sol (medium, medium, high) at the owner's request.
- A01 follow-up: all eight stop reasons handled; live pass@3 10/10, pass^3 9/10.

## 2026-12-26 — AI-016: sửa lỗi từ chối lưu

- Từ chối lưu nay là quyết định cuối (bước `failed` ngay, không hỏi lại). `tsc` và eslint (`src/server/ai`, `tests/unit`) đạt; test AI 407 đạt, 5 trượt (`ai-agent-guard-hook`: `guard.mjs` trong cây làm việc đã bỏ quy tắc ask cho commit/push), 12 bỏ qua. Live `save-denied` 3/3; chưa chạy lại đủ 10 kịch bản. Đo trên nền 23aa09d khi cây chưa sạch; checkout sạch của bản commit: test AI 410 đạt, 12 bỏ qua, typecheck đạt.

## 2026-12-28 — AI-016: resume thật và số token của nén ngữ cảnh (A02, A05)

- Thêm `FE/tests/unit/ai-agent-recovery-live.test.ts` (bật bằng `AI_LIVE_RECOVERY`). Giết tiến trình bằng SIGKILL rồi resume: 2/2 ca `completed`, không tra lại, không lưu trùng. Nén ở ngân sách 6.000 ký tự giảm 16% token vào nhưng mất phiên âm và cấp độ của từ cũ; mặc định 24.000 chưa kích hoạt với bài 7 từ. Chi tiết: `docs/reviews/ai-016-recovery/README.md`.

## 2026-12-29 — AI-016: sửa theo nhận xét của người chấm (A04, A06, AG05)

- Commit trên `wip/ai-016`, nền `3f52322`. AG05: ngân sách theo token, dòng rút gọn giữ IPA/CEFR/nghĩa. A06: hook chặn lệnh shell ghi migration, `verify.mjs` so SHA-256. A04: ba reviewer bỏ shell, `verifier` chỉ chạy lệnh kiểm tra, `verify` không giao cho Codex. Kèm bản sửa trường `reason` thừa và báo cáo pass^3 10/10.
- Test AI 447 đạt, 15 bỏ qua (cần bật); test harness 32/32; typecheck, eslint phần liên quan đạt. `harness/verify.mjs` còn 2 link hỏng có từ trước (arch-002, p01). Chưa chạy: toàn bộ unit test, build, e2e, model thật, hook `--checks-only` trong một subagent thật.
- A07: subagent review chỉ đọc trên `65e9cb3`, 8/8 phát hiện tái hiện được và đã sửa: `docs/reviews/ai-016-subagent/README.md`. Test AI 483 đạt, 15 bỏ qua; harness 32/32; typecheck, eslint liên quan đạt. Chưa chạy: toàn bộ unit test, build, e2e, model thật.

## 2026-12-30 — AI-016: sửa A04 và A08 theo góp ý của mentor

- Worktree `ai-016-a04-a08`, nền `b8182ac`. A04: kế hoạch có bước ghi cần `approvePlan`, `agent/policy.ts` mặc định chỉ đọc, `memory_write` chỉ ghi đúng khoá của bước đã duyệt, `guardrails/instruction-text.ts` chặn chèn lệnh lúc ghi và giữ lại ghi chú nhiễm lúc đọc. A08: 12 loại lỗi từ sáu trace, mỗi loại một ca, có test quét để không sót.
- Sửa thêm: lời gọi ghi bị từ chối vì sai bước không còn bị coi là lặp (từng gây `no_progress` ở `level-group`).
- `harness/aim-submit.mjs` (todo, fill, status) tạo lệnh điền form AIM từ `docs/aim-submissions/<MÃ>.md`; không tự bấm nộp, không dùng mật khẩu. Test AI 546 đạt, 16 bỏ qua; typecheck, eslint phần AI đạt. Chưa chạy: toàn bộ unit test, build, e2e, model thật.
