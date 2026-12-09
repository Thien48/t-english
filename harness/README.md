# Harness map

The AI development harness is spread across the repository on purpose: skills sit where agents discover them, specs sit in the backlog the verifier checks, and guardrails are enforced in code and CI. This page maps the usual harness areas to the files that already fill them. It is a map, not a rulebook: [AGENTS.md](../AGENTS.md) stays the binding agreement.

| Area | Purpose | Lives in |
| --- | --- | --- |
| Workflows | How a feature is built, verified, security-reviewed and handed off | [implement-feature](../.agents/skills/implement-feature/SKILL.md), [verify-feature](../.agents/skills/verify-feature/SKILL.md), [security-review](../.agents/skills/security-review/SKILL.md), [session-handoff](../.agents/skills/session-handoff/SKILL.md), [horizontal-rollout](../.agents/skills/horizontal-rollout/SKILL.md) (apply a fix to every place with the same pattern); task modes in [AGENTS.md](../AGENTS.md) |
| Specs | What each feature must do and how that is proven | [feature_list.json](feature_list.json) (acceptance criteria, verification requirements); longer plans in [english-path-plan.md](english-path-plan.md), [course-authoring.md](course-authoring.md), [listening-authoring.md](listening-authoring.md) and [docs/](../docs/) |
| Tasks and checkpoints | Status, evidence and the restart point | [feature_list.json](feature_list.json) (status, evidence), [session-handoff.md](session-handoff.md) (current restart point), [PROGRESS.md](PROGRESS.md) (session log for the current month; older months in [progress-archive/](progress-archive/)); checkpoint commit rule in [AGENTS.md](../AGENTS.md) |
| Review evidence | What a user review approved, by hash | [evidence-manifest.json](evidence-manifest.json) over the gitignored `docs/reviews/evidence/`; content reviews in [content-audit/](content-audit/) |
| Scripts | Validation and context loading | [verify.mjs](verify.mjs) (backlog, evidence, skills, links, migrations, review queue), [feature-context.mjs](feature-context.mjs), [evidence-manifest.mjs](evidence-manifest.mjs), [server-tests.mjs](server-tests.mjs) with [server-test-guard.mjs](server-test-guard.mjs); tests in [verify.test.mjs](verify.test.mjs) |
| Guardrails | Security and safety rules, and their enforcement | [AGENTS.md](../AGENTS.md) security section, [security-guidelines.md](../docs/security-guidelines.md), [decisions/](../docs/decisions/); enforced by the `security-review` skill, server integration tests (User A vs User B, CSRF), ESLint, the CI `secrets` job, and hooks in `.claude/settings.json` and `.codex/hooks.json` |
| Metrics | Whether the process is improving | [metrics.mjs](metrics.mjs) (review wait, completions, first-attempt pass rate, dirty-tree share) |
| Quality gates | Which checks run when | [verification.md](../docs/verification.md) (verification ladder), [ci.yml](../.github/workflows/ci.yml) |
| Domain knowledge | Teaching, content and UI judgment | Learning and UI skills in [.agents/skills/](../.agents/skills/) (mirrored to `.claude/skills/`, checked by `verify.mjs`) |
| AI evaluation | Measuring LLM feature quality | Not yet: the app has no LLM feature. Add `harness/evals/` with the first one (WRITING-002 or SPEAKING-002): golden cases, a rubric, a runner, and a pass-rate evidence record in `feature_list.json`. |

## Common commands

```
node harness/verify.mjs                          # harness checks and review queue
node harness/feature-context.mjs <FEATURE-ID>    # load one feature's context
node harness/evidence-manifest.mjs --write       # record new review evidence
node harness/metrics.mjs                         # delivery metrics
```

Everything else, including frontend and server checks, is in [verification.md](../docs/verification.md).
