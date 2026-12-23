# 0009 — AI-003: local `claude -p` provider

Date: 2026-12-23. Status: accepted for local practice only.

## Decision

`FE/src/server/ai/providers/claude-cli.ts` implements the AI-001 `AiProvider` contract by running `claude -p` once per call with the
Claude login of the developer's machine. No API key, no route, no UI. An API adapter replaces it before anyone else uses the feature.

## Boundary

- Runs only with `AI_PROVIDER=claude-cli`, the AI-001 switches on and `NODE_ENV` of `development` or `test`. Also refused on CI or known hosting
  markers, and on anything but macOS or Linux (on Windows `claude` is a `.cmd` file that needs a shell). The markers are a
  convenience check, not proof of where the process runs.
- No shell. The learner's text goes on stdin; the system text is our own template and is an argument (visible to local `ps`).
- `--tools ""`, `--strict-mcp-config`, `--disable-slash-commands`, `--no-session-persistence`, `--setting-sources ""`, a fresh temporary
  working directory, and only `HOME PATH USER LOGNAME TMPDIR LANG` from the environment. The adapter refuses to run if the installed
  `claude --help` no longer lists a flag it relies on. That proves the flag exists, not that it still behaves the same.
- **`@path` in a prompt makes the CLI read local files and send them, even with every tool disabled** (found by the V2 review).
  `CLAUDE_CODE_DISABLE_ATTACHMENTS=1` stops it. The variable is undocumented, so only CLI versions listed in `verifiedCliVersions`
  run; qualify a new one with the live canary (`AI_LIVE_CANARY=1 npm test -- tests/unit/ai-claude-cli-live.test.ts`).
- A `--settings` layer repeats the attachment and memory switches, because an `env` block in `~/.claude.json` overrides the process
  environment. Managed settings would still override it.
- `claude` is found on `PATH` without `node_modules` or relative entries, or at the absolute `AI_CLAUDE_CLI_PATH`.
- Children are killed and their directories removed on SIGINT, SIGTERM, SIGHUP and normal exit. Not on SIGKILL or a crash.
- `HOME` is inherited for the login, so the global `~/.claude.json` (including its `env`) still applies.
- Its own timeout (55 s) and the harness abort kill the process group; stdout is limited to 1 MB; stderr is discarded; errors carry
  only a kind and a cost.

## Effort and structured output (AI-006, 2026-12-23)

- `AiRequest.effort` becomes `--effort`. CLI 2.1.112 drops that flag without a word for `claude-haiku-5-5`; the adapter also sets
  the undocumented `CLAUDE_CODE_ALWAYS_ENABLE_EFFORT=1`, only when an effort is asked for.
- `AiRequest.jsonSchema` (our own schema, an argument, at most 20,000 characters, `type: "object"`) becomes `--json-schema`. The CLI
  adds one tool, `StructuredOutput`, despite `--tools ""`, and takes two model turns. The answer is read from `structured_output`
  only; the closing `result` text is never used. The API refuses a top-level `oneOf`, so the schema sent is one flat object and
  the zod schema and output validator still decide what is accepted. The ledger holds two turns for such a call; if the CLI takes
  more turns to get a conforming answer, only the reported cost records it.
- The live canary now counts uncached, cache-read and cache-write input tokens (with caching, `input_tokens` alone stays near zero
  even when a file is attached). Checked with the protection switched off: it failed at 15,414 and 31,898 tokens. It also captures
  the request the real CLI would send, to prove the effort is sent and no other tool is offered.

## Model

The corrector moved from `claude-haiku-5-5` to `claude-sonnet-5-6` on 2026-12-23 at the owner's request. The live canary passed on
Sonnet with CLI 2.1.112. The prompt comparison and injection run of AI-005 were measured on Haiku and say nothing about Sonnet.
List price is 20 times Haiku's.

## Cost

`AiResponse` and `AiProviderError` carry the cost the CLI reports. The ledger records the larger of that and the price table, also for
failed calls. It remains an estimate. On an output-cap overflow the CLI retries inside one call (4 times the output tokens in testing),
so a cap can be passed by that much. `--max-budget-usd 0.05` is checked after a request is billed: it stops further requests
inside a call, it does not stop the first one. The ledger caps are soft by that amount.

## Observed with claude 2.1.112 (synthetic text)

- No tools, MCP servers, slash commands or plugins were listed; a planted project `CLAUDE.md` and hooks were not loaded. A user-level
  `CLAUDE.md` was not tested (none exists on this machine), and managed policy settings cannot be switched off.
- **The CLI adds the account's email address, the date and a budget note to every call.** No tried option removes it, and the owner
  accepted this for local use. Text that asks for it could get it into an answer; the corrector's validator refuses an email address
  in the explanation or correction unless the quoted phrase already has it, but not one spelled out in words.
- An error still reports `subtype: "success"`: `is_error` decides.
- `CLAUDE_CODE_MAX_OUTPUT_TOKENS` limits the answer. `MAX_THINKING_TOKENS=0` stops the CLI sending a thinking budget but does not
  turn thinking off: `claude-haiku-5-5` can still think, and that shares the output cap (the corrector allows 2048).

## Not verified

The mapping of authentication, permission, rate-limit and overload errors comes from the HTTP status and has not been seen live.
`CLAUDE_CODE_MAX_RETRIES=0` gave exactly one request per error status against a local server (V2 review). Linux was run only in a container (node:24-bookworm, AI-006); no managed settings or user config there.
CLI updates can change any of the above.
