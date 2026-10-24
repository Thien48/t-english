# IPA-003 pronunciation feedback proposal

Status: accepted 2026-10-24; user approved the Azure integration boundary.

## Method and provider

- Use Azure AI Speech Pronunciation Assessment in scripted mode with the lesson's example word as the reference text.
- Target British English (`en-GB`) to match the existing BBC reference material.
- Return the provider's 0–100 pronunciation and phoneme accuracy values. Present them as estimates, never as proof of learner ability.
- Show actionable phoneme guidance and distinguish low confidence, provider failure, and timeout from pronunciation results.
- Baseline assessment is billed at Azure Speech-to-Text rates. Prosody and unscripted content assessment are excluded.

## Privacy and security boundary

- Ask for explicit consent before each assessment and state that audio is sent to Microsoft Azure for analysis.
- Accept authenticated USER requests only. Derive ownership from the Spring security context; never accept an owner identifier.
- Send credentials from Spring only. No Azure key, token, or endpoint enters browser code, `NEXT_PUBLIC_*`, logs, or test artifacts.
- Accept one audio file up to 5 MB and 10 seconds using an allowlist of browser recording MIME types. Reject mismatched, empty, malformed, or oversized media before provider transfer.
- Apply per-user rate limits, a bounded provider timeout, generic failure responses, and `Cache-Control: no-store`.
- Process audio in memory and discard it after the provider response. Do not persist recordings or assessment results in V1; no schema migration is required.
- Never log audio, transcript payloads, provider responses, credentials, or personal identifiers beyond a safe correlation ID.

## Verification

- Use a deterministic fake provider for ordinary tests; no paid or live Azure dependency.
- Cover valid feedback, uncertain output, invalid media, oversize/duration rejection, timeout/provider failure, retry, rate limiting, CSRF, and User A/User B isolation.
- Manually review consent, EN/VI/ES feedback, keyboard/screen-reader use, reference comparison, and deletion-by-design through ephemeral processing.

## Rollout and recovery

- Keep the endpoint disabled unless server-side Azure configuration and an explicit feature flag are present.
- Roll out locally first with bounded test accounts and cost monitoring.
- Recovery is disabling the feature flag or removing provider configuration; browser-local recording remains available and no stored audio requires cleanup.

## Approval boundary

Approval authorizes local implementation and mocked verification only. It does not authorize creating an Azure subscription/resource, spending money, production credentials, production deployment, or live user audio transfer.
