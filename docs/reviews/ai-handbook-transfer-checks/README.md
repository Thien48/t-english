# AI handbook - progressive disclosure and transfer checks (2026-12-30)

## Scope

Thiên's review of the G4 A02 challenge identified premature completion, a concurrent insert race, ambiguous lesson vs workflow status, and too much revealed content. The shared challenge template now has independent A (basic), B (verification), C (production) disclosures plus a distinct transfer question with its own concealed answer. Hints and all answer sections are closed at entry.

- All 57 topics across 11 modules have one original transfer problem and short answer. Questions change the premise or ask for a calculation/decision, instead of simply copying the original prompt.
- G4 A02 now names lesson content, metadata, a required schedule record, two durable statuses, and same-DB transaction scope. A stable non-null composite key and conflict recovery prevent duplicate lesson records; unique does not grant exclusive worker ownership or exactly-once external effects. The transfer question also asks whether missing metadata permits completion.
- B includes crash before insert, after insert but before completion, after completed, and simultaneous insert. C explains PostgreSQL conflict handling at Read Committed, conditional task advance, outbox and external idempotency. These are illustrative design requirements, not changes to T-English database schema or runtime.
- Knowledge-authoring skill has a new completion/concurrency few-shot, progressive disclosure and transfer-check rubric. Earlier deep-dive answers, diagrams, actual product features and source-audit dates are unchanged.

## Sources checked for changed technical claims

- https://www.postgresql.org/docs/18/ddl-constraints.html (unique and null behavior)
- https://www.postgresql.org/docs/18/sql-insert.html (ON CONFLICT)
- https://www.postgresql.org/docs/18/transaction-iso.html (Read Committed visibility)
- https://www.postgresql.org/docs/18/tutorial-transactions.html (atomic transaction and rollback)
- Prior reviewed AWS transactional outbox source retained in the case.

## Verification

- 1,161 unit tests passed (150 files); targeted updated authoring and challenge tests re-run after spelling out the schedule-record premise (7 passed).
- Lint and TypeScript passed; 12 focused E2E passed. Desktop traversed 57 topics; mobile representatives across all 11 modules including G4 A02 and existing guide regressions. Checked A/B/C remain independently closed/open, transfer question and answer reveal separately, no horizontal overflow, glossary works on hover/tap, and old lesson deep-dive answers remain closed at entry.
- UI/UX Pro Max guidance applied; scoped Impeccable detector returned no findings. Reviewed desktop light and mobile dark screenshot.
- No live DB concurrency test or live model benchmark was run: the G4 lesson describes hypothetical verification criteria. No application runtime or WIP checkout modifications.
