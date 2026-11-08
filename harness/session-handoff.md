# Session handoff

- 2026-11-08. UI-007 shared emerald card surface complete. Branch main, HEAD bc4d5a505a1779e0f89f408ff97fcb46727327a5. Preserve all prior dirty changes.
- New AppCard in FE/src/components/app-card.tsx and shared theme tokens/styles FE/src/app/card-surfaces.css. Used by learning-home, Reading, Listening, IPA, Vocabulary, Speaking, Progress/history content cards; Flashcard uses same fill/border tokens. No behavior/API/backend/dependency change.
- PASS58 units,49 browser cases,32 duplicate matrix skips, lint/typecheck/build.24 screenshots across six pages375/1440 light/dark; selected Reading/IPA visuals reviewed.
- Usage docs/frontend-card-surfaces.md; evidence feature_list.json UI-007. Next user visual review. Prior VOCAB-007 existing DB/backend activation remains unperformed; no migration in this task.
