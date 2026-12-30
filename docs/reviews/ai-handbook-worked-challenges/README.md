# AI handbook: worked challenges (2026-12-30)

## Scope

Thiên reviewed the G4 A02 advanced challenge as 5.5/10: unclear premises, jargon-heavy answer, no causal or ordered reasoning, and no core/advanced distinction. This review addresses the same pattern for every one of the 57 topics (11 modules), not only A02.

- Replaced the short legacy challenge object with a single structured source, worked-challenges.json. 57 original synthetic case descriptions, requests, hints, risks, 174 ordered solution steps, checks and advanced notes. Existing theory, examples, diagrams and source audit dates remain unchanged.
- Shared renderer separates scenario and request, disclosure for hint/answer, risk, ordered core steps, expected verification and conditional advanced material. Source-grounded glossary interactions are available separately from running challenge text.
- Hỏi sâu and Tự kiểm tra retain existing question/answer content; their question prompts are separately labeled and do not interrupt reading with inline popovers. Theory/operation inline glossary and diagram tooltips are unchanged.
- The recovery case explicitly models database state, day 12, incomplete checkpoint, restart, stable business key, validation, transaction, outbox/idempotency limitations and three crash boundaries.
- Updated knowledge-authoring skill with case-based few-shot and separate calibration/final test guidance. Old challenge fields removed to prevent two diverging versions.

## Source review

- PostgreSQL transactions: https://www.postgresql.org/docs/18/tutorial-transactions.html
- AWS transactional outbox: https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html
- scikit-learn classifier calibration: https://scikit-learn.org/stable/modules/calibration.html

Checked these sources on 2026-12-30. Reused existing topic sources for established claims; this is not a comprehensive new source/version audit. All figures in cases are hypothetical, not production measurements. Proposed acceptance tests are learning exercises, not evidence of actual application behavior.

## Verification

- Complete unit suite: 1,161 passed (150 files).
- ESLint and TypeScript passed.
- Handbook focused browser suite: 12 passed across desktop/mobile. All 57 challenges and all 57 Hỏi sâu sections traversed on desktop, mobile representatives across 11 modules including G4 A02. Checks for closed answers, independent hint/answer reveal, ordered steps, validation and no horizontal overflow. Also ran existing recovery, capitalization, and inline tooltip regressions.
- UI/UX Pro Max, educational UX and knowledge-authoring skills applied; Impeccable scoped detector returned no findings.
- Reviewed light/dark renders. Additional browser checks cover the glossary chip hover/tap and actual viewport screenshots.
- No mutation to the user’s WIP checkout or deploy/test server left running. No live model evaluation was run.
