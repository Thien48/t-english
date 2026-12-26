Now improve the feature. Decide which findings are real and worth fixing, check each against the code, and implement them end to end with focused tests. Keep the change small and readable, follow AGENTS.md and FE/AGENTS.md, keep all interface languages complete, and update docs/api-contracts.md if documented behaviour changes.

You may edit files under FE/ and docs/api-contracts.md only. Do not edit harness files or commit. You can run these from the FE directory or with the repository root as given: `npx --no-install vitest run <files>`, `npx --no-install tsc --noEmit --incremental false`, `npx --no-install eslint <files>`. PostgreSQL and browser tests are not available to you; update them if your change needs it and say they were not run.

Finish with a short report: what you fixed, what you rejected and why, and which checks passed or failed.
