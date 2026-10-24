# Current handoff

- Date: 2026-10-24 (Asia/Bangkok). Branch `main`, HEAD `18c0ea702d75bad4f3626e8bd29222c3c46b9b29`; working tree remains dirty with preserved earlier work and scoped IPA changes.
- IPA-001 and IPA-002 are completed. IPA-003 Pronunciation Feedback is implemented under the approved [Azure AI Speech decision](../docs/decisions/0003-ipa-003-pronunciation-feedback.md). V1 policy/security review and V2 automated verification pass.
- The implementation uses scripted `en-GB`, clearly estimated scores, explicit per-assessment consent, server-only credentials, 10-second/5 MB limits, per-user rate/timeout bounds, memory-only discard, and deterministic fake-provider tests. Azure remains disabled unless backend environment configuration enables it.
- Next: configure a non-production Azure Speech key/region, rebuild/restart locally, and have the user perform IPA-003-V3 with a real microphone: consent/locale/accessibility, clear/low-confidence/unavailable states, and comparison against the displayed reference word. Report pass/fail; do not infer it from mocks.
- No live Azure request, schema change, commit, push, or production deployment occurred. The full backend Harness runner is still blocked before Maven by the preserved `.agents/skills/implement-feature/SKILL.md` frontmatter defect; the IPA-specific integration suite passes.
- Local BE/FE images were rebuilt and restarted; both containers are healthy. With Azure disabled, the UI safely demonstrates the explicit-consent and unavailable-service path at `http://localhost:3000/home/ipa`.
