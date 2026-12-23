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

## Local manual verification (IPA-003-V3)

1. Copy the missing variables from `BE/.env.example` into the ignored `BE/.env.local`. Keep feedback disabled until a non-production Azure Speech resource is available and live testing is authorized. Supply the key locally; do not paste credentials into chat or tracking files.
2. For the approved live test only, set `PRONUNCIATION_FEEDBACK_ENABLED=true`, configure the region/key, and restart the backend. Sign in with a local test account and open `/home/ipa`.
3. In EN, VI, and ES, check that consent identifies Azure, scores are clearly estimates, and the displayed reference word matches the practice word. With keyboard and a real screen reader, verify control names, focus, recording status, and feedback announcements. Check a mobile device too.
4. Record the displayed word for no more than 10 seconds. Confirm audible playback and explicit consent before assessment; compare the returned phoneme guidance with the reference. Record a quiet/unclear sample and verify that uncertainty is understandable without implying a definitive ability score.
5. Re-record and verify that the old playback/result clears. Disable feedback and restart the backend, then verify the unavailable state and retry controls. Confirm browser-local recording remains usable.
6. Report pass/fail for consent, locales, keyboard/screen reader/mobile, clear speech, uncertain speech, reference comparison, re-record cleanup, and unavailable service. Include only observations and environment, never audio, credentials, or provider payloads. Keep V3 skipped/blocked until these observations exist.

Current checkout prerequisites (2026-10-24): `BE/.env.local` is absent; no live Azure call or real-device result has been produced in this session.


## Temporary product direction (2026-10-24)

The user does not currently need pronunciation feedback and has asked to defer IPA-003. The IPA practice UI stores one recording per sound in browser IndexedDB, with explicit delete/replace controls and no upload. Keep IPA-003 blocked/deferred until the user schedules it again.

## Reopened (2026-12-13)

The user reopened IPA-003 and decided:
- Keep Azure AI Speech Pronunciation Assessment (scripted, `en-GB`).
- Scope: the IPA lab only (each sound's recording and example word); not the IPA-009 prosody drills.
- The user will create a non-production Azure Speech resource (free F0 tier) and put the key in the ignored `FE/.env.local` for V3. Credentials never go into chat, tracking files or browser code.
- Spring `BE/` is retired (ARCH-007); the endpoint now lives in `FE/src/server/pronunciation`. The October V1/V2 evidence was recorded against Spring and must be re-run on Next. V3 steps above apply with `FE/.env.local` in place of `BE/.env.local`.
