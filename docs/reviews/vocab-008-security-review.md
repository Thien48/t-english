# VOCAB-008 – Focused security review: spaced review schedule

Date: 2026-11-18. Scope: V17 schema, Spring and Next-server review endpoints, and the frontend review session. Plan: [0015-vocab-008-word-review-schedule.md](../migrations/0015-vocab-008-word-review-schedule.md).

## New personal data

| Data | Where | Retention and visibility |
| --- | --- | --- |
| Review schedule: due date, interval, repetitions, ease, lapses | `word_notes` columns | Same row as the owner's saved word. Deleted with the word, and with the account through the existing `users ON DELETE CASCADE`. |
| `last_reviewed_at` | `word_notes` | Only the latest review time; there is no review history table. |

This data shows only how often a learner reviews their own saved words.
- It is not logged: neither stack adds a log statement that contains it.
- It is not exposed to admin endpoints or counted in analytics.
- It is not sent to the dictionary provider.

## Threats and controls

| Threat | Control | Verified by |
| --- | --- | --- |
| Reading or counting another user's words | Every query filters `user_id = principal` and joins an active user. Another owner's id returns 404, the same as a missing word. | Spring and Next tests: User B gets 0/0 summary, an empty queue and 404 on rating |
| Changing another user's schedule | `UPDATE … WHERE id=? AND user_id=?` after the owner-row lock | Same tests; User A's row unchanged |
| Anonymous access or CSRF | Spring `SecurityConfig` covers `/api/v1/me/word-notes/**`; the Next owner guard covers the same paths. POST needs the CSRF token. | 401 on anonymous GET; 403 on POST without CSRF (both stacks) or with an invalid token (Spring) |
| Client-chosen dates or intervals | Only `{"rating": …}` with an exact enum is accepted; extra fields such as `dueOn` are rejected. The server computes "today" from the profile time zone and the clock. | 400 cases: null, [], {}, unknown, wrong case, number, null and extra-field bodies |
| Double submit, replay or stale tab inflating the schedule | A rating applies only while `review_due_on <= today`. It runs under the owner-row lock, so concurrent ratings are serialized and the rest get 409. | Concurrency tests: 1 × 200 and the rest 409, with repetitions = 1 (both stacks) |
| Large bodies or query abuse | 64 KB body limit (Spring filter extended to the review POST; Next `readJsonBody`). Queue `size` must be an integer from 1 to 50. | 413 and 400 tests |
| Deleted or disabled accounts | `requireActive` and `lockActiveOwner`, as for other note writes | `deleting` account gets 401; deleting the user removes the row (cascade) |
| Problem detail leaks | Fixed titles ("Word not found.", "Word is not due for review."); no SQL or ids in errors | Response assertions |
| Out-of-range values written to the database | CHECK constraints: interval 0–36,500, ease 1300–3000, counts ≥ 0, plus clamping in the rule | V17 catalog; unit table for floors and caps |

## Frontend

- The session renders server data as text only, with no HTML injection.
- An unexpected payload hides the due widgets instead of showing a wrong count.
- 401 shows the existing sign-in prompt. 409 skips the card with a status message.
- Nothing is stored in `localStorage`.
- The home link appears only for signed-in learners who have saved words. Guests make no request.

## Residual risks

- **Time zone changes.** If a learner changes their profile time zone, a word due "today" can become due a day earlier or later. This is accepted, because the streak uses the same rule.
- **Mixed versions during rollout.** An older Spring build ignores the new columns, so reviews do nothing until the new build is live. This is harmless.
- **Local development database.** V17 has not been applied to it, and it will not be without separate authorization and a backup.

## Result

No blocking issue found, provided the PostgreSQL runner and the full frontend checks pass on the final tree. The evidence is recorded in `harness/feature_list.json`.

## Recheck after ARCH-007 — 2026-11-26

Spring is retired, so only the Next-server path applies. Rechecked `FE/src/server/vocabulary/notes.ts` and `review-schedule.ts` at 27e66cc: the schedule columns are read only there (no admin, export or log reader); summary/queue filter the owner and join an active user; rating locks the owner and selects `id AND user_id` (404 otherwise), is not-due 409, takes a strict `{rating}` body under the 64 KB limit, and the queue size is bounded 1–50. The VOCAB-008 owner cases passed on a disposable PostgreSQL 17 container (`node harness/verify.mjs --server-integration --allow-test-migrations`). No new finding.
