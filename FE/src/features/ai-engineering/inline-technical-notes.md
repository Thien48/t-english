# Inline technical explanations

- First occurrence of each authored conceptual term per reading passage is an interactive note; longest matching authored term wins. Machine identifiers remain styled code at repeated occurrences, without extra duplicate tab stops in the same passage.
- Exact wire values keep their original capitalization in the passage. Provider-specific stop reasons in Anthropic additions are explained only in that provider context. Other unknown machine identifiers have semantic code styling, not invented explanations.
- 2026-12-28: checked the following official Claude documentation directly for the new notes:
  - [Stop reasons and fallback](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons): stop_reason, end_turn, tool_use, max_tokens, pause_turn, refusal, stop_sequence.
  - [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows): model_context_window_exceeded differs from max_tokens; overlong input returns a validation error; supported stop value varies by model.
  - [Resumable Messages requests and limits](https://platform.claude.com/docs/en/build-with-claude/resumption-requests): server_timeout is beta; resume only when the proper token is available.
  - [Troubleshooting structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting): discard schema_enforcement_failed response, do not run its tool calls; server tools may have run. Confirm version before executing.
- UI: applied repository reading pattern and UI/UX Pro Max search (technical inline code contrast/readability; tooltip hover/touch/keyboard). Existing theme tokens and Radix interaction reused; no new dependencies or global styles.

- A02 Plan and Durable state use separate reading rows. The follow-up explanation about DB jobs stays with Durable state; the tooltip reuses H01 Durable state and a Plan explanation informed by the directly checked [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents).
- The AI teaching renderer reuses the existing shared grammar rule-text CSS (.lines li) used in the Japanese course, with AI-only term markup. No changes to Japanese or English course components.
