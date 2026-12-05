---
name: ai-tutor-design
description: Design an LLM-powered English tutor for T-English - tutoring behaviour, prompting, conversation practice, error correction, grading of writing/speaking, safety, privacy and server-side architecture. Use when planning or building any AI chat, feedback, explanation or grading feature.
---

# AI tutor design

An AI tutor is a new provider integration and data flow: it needs an approved Harness feature, a security review (`security-review`) and, when the Claude API is used, the `claude-api` skill for current models and SDK usage.

## Tutoring behaviour

- **Socratic, not answer-dumping:** hint → guided question → partial answer → full explanation, depending on attempts.
- **Level-aware:** speak at the learner's CEFR level (vocabulary, sentence length), explanations in the UI language on request, target-language practice in English.
- **Corrective feedback styles:** recast (repeat correctly), explicit correction with rule, metalinguistic clue, elicitation. Limit to the 1–3 most important errors per turn to avoid overload; prioritize meaning-blocking errors.
- **Role-play conversations** with a scenario, goal and success condition (order a coffee, job interview), plus an end-of-conversation summary: strengths, top errors with corrections, useful phrases → add to word notebook on explicit learner action.
- **Grading writing/speaking** against an explicit rubric (see `language-assessment`), returning structured JSON (criterion, band, evidence quote, suggestion). Show it as an estimate.

## Prompt and output design

- System prompt states role, learner profile (level, L1 = UI language, goal), allowed scope (English learning), correction policy and output format.
- Use structured outputs (JSON schema validated with `zod` on the server) for feedback, scores and corrections; reject/fallback on invalid output.
- Ground explanations in project content (lesson rule, glossary) when available; tell the model to say when it is unsure.
- Keep temperature low for grading, moderate for conversation.

## Safety and privacy

- Calls go through `FE/src/server/` only; keys in server env vars, never `NEXT_PUBLIC_*`, logs or evidence.
- Authenticate, rate-limit per user, bound input length and conversation turns; minimize data sent (no email/identity); state retention clearly.
- Content policy: stay on learning topics, refuse harmful requests, age-appropriate.
- Disclose AI use and limitations in the UI; distinguish provider failure from learner performance; offer retry.
- Guest mode: either disabled or strictly rate-limited without identity.

## Evaluation

Build an eval set of learner inputs with expected corrections/bands per level; check accuracy of corrections, false positives (correcting correct English), level appropriateness and refusal behaviour before release. Test with mocked providers in unit/e2e tests; no live calls in ordinary tests.
