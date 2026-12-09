---
name: verify-feature
description: Verify one T-English feature against its criteria and record current pass, fail, or skipped evidence without silently fixing product code.
---

1. Read root/app instructions, inspect Git status and relevant implementation, then run `node harness/feature-context.mjs <FEATURE-ID>`. Load only documents required by the feature's change type.
2. Select the root task mode. Map each acceptance criterion to required verification and identify stale evidence, missing tooling, and environment prerequisites.
3. Run focused checks first and the required affected-stack verification before readiness decisions. STRICT verification includes applicable negative/security tests and approved disposable migration boundaries. Mock authentication does not prove OIDC protocol behavior.
4. Check changed API/UI behavior and perform available manual/accessibility checks. Unperformed work is skipped, never inferred from source or another check.
5. Record outcome, time, revision/worktree, command or procedure, cwd, scope, summary, and skip reason. Update tracking only; fixes require separate authorization. After capturing review evidence under `docs/reviews/evidence/<FEATURE-ID>/` (gitignored), run `node harness/evidence-manifest.mjs --write` so the tracked manifest records its hashes; never rewrite recorded evidence a review has already seen.
6. Complete only when dependencies and all required latest evidence pass. Run `node harness/verify.mjs` and report pass/fail/skipped results and remaining blockers concisely.
