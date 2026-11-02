# Current handoff

## Current restart — 2026-11-01

- Branch main, HEAD fc0f9b20ecc46928a7c60bda060f06829e39e73b; dirty VOCAB-004 implementation/tests/docs only. Preserve changes; no commit/push/deploy.
- VOCAB-004 completed: loaded personal notebook 5–N shuffled quiz, four-choice or typed saved meaning, result percentage and wrong-answer review, restart/setup and accessible dialog. Flashcard IPA visible before reveal. Quiz is memory-only, no score/streak/API/schema changes.
- PASS 17 focused units,164 full units, lint/typecheck/normal build,36 Chromium browser cases across three viewports/locales plus light/dark, keyboard, scoped axe, pagination, account reset and failures. VI-light/ES-dark mobile screenshots inspected. Fingerprint ed6400cd602cc8050097e841469304e034090803dcbfd595f47e1f01d84b8d10; evidence in feature_list.json, review in docs/reviews/vocab-004-security.md.
- Local dev3000 restored; `/login` HTTP200, launcher PID40115.
- Physical devices, actual voice services, screen readers and non-Chromium engines not tested. No feature blocker. Backend/database untouched.
- Prior UI handoff's next scope remains profile/settings; it is not yet a tracked feature. AUTH-005 still awaits manual Google/browser verification; IPA-003 remains user-deferred. No further feature started.
