---
name: educational-ux
description: UX/UI patterns specific to learning apps - lesson flow, practice and feedback screens, progress and motivation, onboarding, cognitive-load control and accessibility for learners. Use with tenglish-ui-rules when designing or reviewing any learning screen in T-English.
---

# Educational UX

This adds learning-specific UX judgment. Visual rules, tokens, layout limits and QA still come from `tenglish-ui-rules` and its sibling skills; follow those first.

## Lesson screen principles

- **One task in focus.** A step shows one question/card/prompt; the next step is one obvious action away. Multi-item sets are stepped, not stacked.
- **Always show where I am:** step x of n, section, and a safe way out (exit keeps or clearly discards state — say which).
- **Predictable rhythm:** prompt → answer → Check → feedback → Next. Do not auto-advance before the learner has read feedback; respect reduced motion.
- **Low friction input:** whole answer rows are tap targets; typed answers tolerate case/punctuation and state the matching rule; keyboard works for everything (Enter to check/next).
- **Audio:** explicit play, never autoplay; visible playing state; replay and slower speed available; transcript after answering.

## Feedback design

- Immediate, specific and kind: what was right, the correct answer, why (rule or evidence), and a next step (retry, explanation, related drill).
- Icon + text for correct/incorrect; never color alone; announce results to screen readers (live region).
- Errors in the system (network, mic permission, provider) look different from learner mistakes and offer retry.

## Progress and motivation

- Show competence ("12 words ready for review", "You can now order food") more than raw points.
- Streaks/goals are optional, forgiving and never guilt-tripping; no fake urgency, no dark patterns.
- Results screen: score, what to review, one recommended next activity.

## Onboarding

Ask only what changes the experience (goal, level or placement, daily minutes, UI language); let learners skip and try content first (guest mode).

## Learner-friendly copy

Short sentences, plain words, instructions in the UI language (EN/VI/ES), consistent terms across the app, no jargon ("past simple" with an example rather than "preterite").

## States to design every time

Empty (no saved words yet → how to add one), loading (skeleton, not spinner-only), error (cause + retry), unauthenticated/guest limits, completed, and offline/provider unavailable.
