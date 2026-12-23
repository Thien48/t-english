# AI-001 AI foundation

Status: proposed 2026-12-22; implements the first slice of [AI-Feedback-Coach-15-Day-Plan.md](../AI-Feedback-Coach-15-Day-Plan.md). Local implementation and mocked verification only.

## Decision

AI features run inside the Next server (`FE/src/server/ai/`, TypeScript), not in a separate Python/FastAPI service. They reuse the existing authentication, CSRF, rate-limit, zod and logging primitives under [ADR 0005](0005-nextjs-backend-consolidation.md). A new runtime would add a second trust boundary, deployment and identity hand-off for no benefit at this scale.

Every model call goes through one function, `callModel`, in this order: per attempt: availability (configuration and kill switch), budget reservation, call under a timeout, settlement; then trace. Retries wrap the attempt. Features depend on the `AiProvider` interface, never on a vendor SDK.

## Boundaries

- **Off by default.** Features are disabled unless `AI_FEATURES_ENABLED=true` and both caps are valid and within hard ceilings (10 USD per run, 50 USD in total; raise them in code, deliberately). Any invalid value disables the feature and returns a reason code; it never throws and never echoes a value. `AI_KILL_SWITCH` is on for any value except an explicit `false`, `0`, `no`, `off` or empty, so a hurried `1` still works. AI or vendor settings must not use a `NEXT_PUBLIC_` name; if one exists the feature fails closed. The configured caps are authoritative: a ledger built with larger caps is refused.
- **Spend is held before it is spent.** Integer micro-USD, rounded up, additive usage buckets (uncached input, output, cache read, cache write). Before each attempt the harness synchronously reserves the worst case against both caps, counting other in-flight holds, so parallel calls cannot all pass the same check. It then settles with the real cost, charges the worst case after a client-side timeout (the attempt may still have been billed), and releases the hold after failures that were not billed. Unusable usage is charged at the held worst case and closes the ledger. An unpriced or disallowed model is refused, never treated as free. Prices and counts are validated safe integers; the default table is a cached snapshot and must be verified before real use.
- **Every attempt ends its hold, and the harness enforces its own timeout.** `callModel` stops waiting at the attempt timeout even if the provider ignores the abort signal, and any error after that counts as a timeout. Only errors the provider reported before doing any work (invalid request, authentication, permission, rate limit, overload, server error, refusal) release the hold; a timeout, an unknown error and anything that is not a typed `AiProviderError` (a raw abort or network error) are charged at the held worst case, because they may have been billed. A provider that resolves with something that is not a response is charged at the worst case and closes the ledger, like unusable usage.
- **Retry only what can succeed later, and re-check each time.** Rate limit, overload, 5xx and timeout, at most three retries (policy capped at five), exponential backoff with full jitter, honouring retry-after up to a ceiling. Validation, authentication, permission, refusal and unknown errors are never retried. Each attempt re-reads the configuration, re-reserves budget, runs under an abort timeout and respects an overall deadline.
- **Kill switch.** It is read before every attempt. A `process.env` source only changes on restart or redeploy, so a faster switch needs a runtime flag source later; this is a known limit, not an instant control.
- **Traces carry no content.** Only a correlation id, feature, model, token counts, cost, status, duration and an error kind from a fixed set. Prompt text, completions, credentials and personal data are not part of the event type, extra properties are dropped, and a failing tracer never changes the result of a call. A call made from a versioned prompt also records the template id, version and SHA-256 (AI-005), all three or none. An answer the corrector's validator rejects after the call is still traced as `ok`: the rejection reason is returned to the caller, not logged.
- **Fake provider for tests only.** It lives in `FE/tests/support/`, not in server source, so production code cannot import scripted answers.

## Preconditions for any route that calls `callModel`

`callModel` does not know the user. The ledger is shared, so before calling it a route must authenticate the caller, apply a per-user quota and obtain consent for any stored text; without a quota one user can empty the shared budget. The total cap lives in process memory: persist it (for example in the rate-limit table) before relying on it across restarts or instances. The model is chosen by the feature from an allow-list, never from client input. Input is limited to 200,000 UTF-8 bytes. Whatever displays corrector feedback must render `quote`, `corrected` and `explanation` as plain text: no HTML, no markdown, no automatic links, each field direction-isolated (AI-005). The link filter in the output validator is a second layer, not a substitute.

## Out of scope for AI-001

No live provider, no `@anthropic-ai/sdk` dependency, no route, no UI, no database table, no migration, no stored user text. Those arrive with later features and each needs its own approval:

- The live adapter needs the user's approval to add the vendor SDK and a configured key, supplied locally and never through chat, tracking files or browser code.
- Per-user quotas reuse the PostgreSQL limiter in `FE/src/server/rate-limit.ts` (`consume`, `reserveDaily`) when a route exists, so no new table is planned.
- WRITING-002 and SPEAKING-002 add their own consent, ownership and User A versus User B tests.

## Verification

Focused unit tests in `FE/tests/unit/ai-foundation.test.ts` cover the contract, pricing, reservations (including parallel calls), configuration and kill switch, retry policy, trace redaction and the integrated call path, plus scoped lint and typecheck. An independent read-only security review of the first draft found three high and five medium defects, all fixed here with tests; the tracking evidence is recorded separately.

## V2 review follow-ups (2026-12-23)

A read-only security review of the committed foundation found three medium defects, now fixed with tests (a malformed provider response leaking its hold, raw errors treated as unbilled, and no harness-enforced timeout), and these remaining points, accepted as follow-ups for the first feature that adds a route or a live adapter:

- `callModel` trusts the injected `readConfig`, ledger and prices; the ceilings and the `NEXT_PUBLIC_` check live in `readAiConfig`. Wire a single configuration entry point, or re-validate inside `callModel`.
- Caps are soft by one call: a settlement can exceed its hold when real input tokens exceed the UTF-8 byte bound.
- A non-finite `retryAfterMs` is ignored instead of treated as over the ceiling.
- The trace cost of a call is the change in the shared run spend, so parallel calls include each other's spend; track it per call from the settlements.
- `traceId` and `feature` are supplied by the caller; generate the trace id on the server.
- The `NEXT_PUBLIC_` check is a name pattern; reject any such name that contains an AI or vendor word.
- The per-attempt re-read checks only `enabled`, so lowered caps apply on the next call, and the `disabled` reason must not be echoed to clients.

## Recovery

Set `AI_KILL_SWITCH=true` or remove `AI_FEATURES_ENABLED`. There is no stored data and no schema change to undo.
