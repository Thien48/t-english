# Current functionality audit — 2026-11-12

Revision: f1b8562701caf9ff103db69a4cedd53df1cd36b8. Repository was clean at audit start. Review only; product code unchanged.

## Current checks

- Harness validation PASS:55 tracked items,53completed; IPA-003 deferred by user, AUTH-005 awaits real Google/browser deletion verification.
- FE cwd: npm.cmd test -- --maxWorkers=2 --testTimeout=15000:174tests/36files PASS.
- FE cwd: npx.cmd playwright test tests/e2e/reading.spec.ts tests/e2e/listening.spec.ts tests/e2e/ipa-course.spec.ts tests/e2e/word-review.spec.ts tests/e2e/word-quiz.spec.ts tests/e2e/floating-dictionary.spec.ts tests/e2e/teleprompter.spec.ts tests/e2e/speaking.spec.ts tests/e2e/guest.spec.ts tests/e2e/flashcard-design.spec.ts --project=desktop --reporter=line:53cases PASS. Flashcard spec additionally covers375/768/1440light/dark via explicit viewports.
- FE cwd: npm.cmd run build PASS; normal artifact restored after fixture browser build.
- GET localhost8080/actuator/health,8080/api/v1/me and3000/login:connection refused. No existing application server was started, no database or migration command executed.

## Inventory and limits

Implemented:44-sound IPA with samples/video/guides/quiz/completion/local recordings; local Reading and Listening with questions/timed audio/dictation/pre-listening vocabulary; guest mode; floating dictionary/inflection pronunciation; account notebook with dictionary senses/flashcards/quizzes/automatic POS; Speaking local recording/self-review; Teleprompter; profile/admin/roles/progress/history/streak APIs and screens; responsive themes/locales/font settings/shared cards.

Course and Songs navigation entries remain unavailable placeholders. Reading/Listening demo results and Flashcard/Quiz review results stay session-local, not automatic progress/streak credits. Pronunciation assessment remains deferred. Account deletion implementation has past automated evidence but its required manual verification remains outstanding.

Account/admin/backend persistence, V15 application on current local DB, live dictionary/translation availability, real Google login/deletion and physical microphone/speaker quality were NOT verified in this audit. Browser tests use controlled API/media fixtures and do not prove those live services.
