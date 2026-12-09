# API-001 shared same-origin client

Approved T1–T4. Browser HTTP consolidation only. The implementation is scoped to the existing frontend caller contracts; Spring security, backend routes, data models and migrations are unchanged. Treat the CSRF/personal-data portion as STRICT for review, although the backlog implementation size is STANDARD.

## Client policy

- apiGet uses relative /api/ paths; NEXT_PUBLIC_API_URL no longer selects its origin.
- apiWrite supports POST/PUT/PATCH/DELETE, obtains a fresh CSRF token for each call and sends the returned allowed CSRF header. No token cache or browser storage.
- One 15-second AbortSignal deadline spans CSRF bootstrap, mutation and response consumption. Caller cancellation is combined with that deadline. Network/AbortError/TimeoutError propagate; HTTP errors use ApiError.status and optional ApiError.problem (including detail/extensions). HTTP status is authoritative. Error.message remains generic so callers do not accidentally display private server detail.
- Requests use same-origin credentials, no-store and redirect:error. Paths must remain under /api/ after URL normalization; external/scheme-relative/backslash/fragment/control-character paths are rejected before CSRF is requested. Redirects cannot forward the mutation token elsewhere.
- No retry, automatic sign-in redirect, mutation replay or auth-layer replacement. 204 is handled without JSON parsing; callers that historically ignored successful bodies use response:none.

## Preserved contracts

| Caller | Method and route | Payload |
| --- | --- | --- |
| Profile | PATCH /api/v1/me | preferredLanguage, timezone |
| Deletion reauth | POST /api/v1/me/deletion/reauth | none |
| Account deletion | DELETE /api/v1/me | none; successful body ignored |
| Progress | GET /api/v1/me/progress?page=0&size=50&locale=… | none |
| Completion checkpoint | PUT /api/v1/me/progress/{lessonId} | expectedVersion, percentage:100, resumePosition:null |
| Streak/history | GET /api/v1/me/streak and /api/v1/me/exercise-attempts?page=…&size=10&locale=… | none |
| IPA | GET /api/v1/me/ipa-completions; PUT /api/v1/me/ipa-completions/{key} | completed; existing key/response validation retained |
| Admin accounts | GET /api/v1/admin/accounts?query=…&page=…&size=…; PUT/DELETE /api/v1/admin/accounts/{userId}/roles/ADMIN | none |
| Dictionary | GET /api/v1/dictionary?term=…&locale=… | none |
| Word Notes | GET/POST /api/v1/me/word-notes; DELETE /api/v1/me/word-notes/{id}; POST /api/v1/me/word-notes/{id}/part-of-speech | existing field allowlist, including partOfSpeech; no owner field |

Server-side profile/admin reads deliberately remain server-only and use configured BACKEND_URL; browser helpers cannot replace credential forwarding from server components. WordApiError and IpaCompletionError are compatibility aliases of ApiError, preserving existing instanceof/status handlers. 401 remains a typed status handled at the existing UI boundaries; 403/409 and stale-progress reconciliation remain in the owning caller.

## Focused security/diff review

Reviewed the shared request path, CSRF lifecycle, caller diffs, effect abort guards, payload allowlists and errors. No confirmed security defect found in the scoped change. Same-origin cookies/no-store and no redirects apply centrally; there is no Authorization/owner header, token persistence, secret in NEXT_PUBLIC_*, or new logging. CSRF failures prevent writes; malformed CSRF/header/token values fail closed. Token refresh is per operation and writes share its timeout. Existing user A/B and session-expiry journeys exercise frontend cleanup against controlled fixtures. They do not prove backend authorization or OIDC protocol correctness; neither was changed or retested here. No backend DB/provider was accessed.

## Verification notes

Baseline: 24/24 focused API/Profile/Admin/IPA/Progress tests passed before editing. After migration: 53/53 focused tests passed plus lint/typecheck. New cases cover same-origin writes, CSRF failures/rotation, timeout across both phases, caller abort, malformed errors and unsafe paths; Admin status feedback adds 401/403 coverage.

Initial browser suite: 75 passed, 24 configured duplicate-project skips, 3 mobile Reading Word Notebook tests failed because they still expected inline details hidden by the existing mobile UI. The notebook CSS/component and test were unchanged before this feature. Updated only that regression test to open the existing mobile dialog, retaining meaning/language/audio/axe/save/delete/owner-isolation checks. Final Reading Word Notebook rerun: 12/12 across desktop/tablet/mobile. No product UI fix was made.

Full commands/results are recorded in the Harness evidence after final checks. No screenshots are required to substantiate this nonvisual transport refactor. Existing UI/JavaScript changes in the dirty worktree were preserved. No dependency, commit, push or deploy.

## Final checks and affected files

- Full frontend units: 231/231 PASS (45 files, two workers); lint/typecheck/normal production build PASS. No dev/build process was active before browser verification; user stopped dev.
- Initial browser command: `npx.cmd --no-install playwright test tests/e2e/profile.spec.ts tests/e2e/progress.spec.ts tests/e2e/ipa-completion.spec.ts tests/e2e/admin-accounts.spec.ts tests/e2e/vocabulary-v2.spec.ts tests/e2e/floating-dictionary.spec.ts tests/e2e/reading-words.spec.ts tests/e2e/word-review.spec.ts --reporter=line` — 75 PASS/24 configured SKIP/3 stale-test failures.
- Corrected affected-test rerun: `npx.cmd --no-install playwright test tests/e2e/reading-words.spec.ts --reporter=line` — 12/12 PASS. Product source was unchanged between those runs. All previously failing journeys now pass. The other seven browser specs were not redundantly rerun after the test-only selector change.
- Final stack commands from FE: `npm.cmd test -- --maxWorkers=2`; `npm.cmd run lint`; `npm.cmd run typecheck`; `npm.cmd run build`.
- Fingerprint: `d82d8b2772b3cf0235bf6c82c02fa53570cc13d4fc397b4275bca5f3eff90a50` over sorted relative paths + NUL + raw bytes + NUL:

- `FE/src/features/account/components/profile-form.tsx`
- `FE/src/features/admin/components/admin-accounts.tsx`
- `FE/src/features/ipa/completion-api.ts`
- `FE/src/features/progress/components/exercise-history.tsx`
- `FE/src/features/progress/components/progress-panel.tsx`
- `FE/src/features/vocabulary/word-notes-api.ts`
- `FE/src/lib/api-client.ts`
- `FE/tests/e2e/reading-words.spec.ts`
- `FE/tests/unit/admin-accounts.test.tsx`
- `FE/tests/unit/api-client.test.ts`
- `FE/tests/unit/profile-form.test.tsx`

Tracking/report: harness/feature_list.json, harness/PROGRESS.md, harness/session-handoff.md and this report. Prior unrelated changes preserved.

Final repository verification initially found two historical JPN documentation links to kanji-examples.tsx, removed by concurrent Japanese work. Updated only those two references to retain the historical module name and explicitly disclose it is no longer present; no Japanese product code/data changed. These documentation repairs are in docs/reviews/jpn-001-card-ui.md and docs/reviews/jpn-001-sample.md.

Final Harness: repository validation PASS; Harness tests17/17 PASS; git diff --check PASS. Repaired exactly two expired historical JPN source links after concurrent module removal, retaining the historical filenames without changing Japanese code/data. API scope fingerprint still matches the verified files.
