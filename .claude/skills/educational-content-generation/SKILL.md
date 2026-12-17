---
name: educational-content-generation
description: Create original, level-appropriate English learning content for T-English - reading passages, dialogues, listening scripts, exercises, distractors, explanations and VI/ES translations - with a quality checklist. Use when writing or generating lesson data or content-generation scripts.
---

# Educational content generation

## Brief first

Before writing, fix: CEFR level, topic/context, communicative goal, target grammar, target vocabulary (8–12 items), length, text type (email, dialogue, article, announcement), skill tasks, accent/voice for audio.

## Writing rules

- **Original content only.** No copying from textbooks, exams or websites; licensed sources need recorded provenance.
- Level control: vocabulary ≥95% within level (gloss the rest), sentence length and grammar per `cefr-curriculum-design`.
- Natural English: real collocations, contractions in dialogue, realistic names/places from varied cultures; no stereotypes, no sensitive or unsafe topics for general audiences.
- Recycle target vocabulary 2–3 times in the text; place target grammar naturally (not every sentence).
- Dialogues: 2–3 speakers, turn length suited to level, clear roles, functional language (requests, opinions, agreeing).
- Listening scripts: write for the ear — shorter sentences, discourse markers, some redundancy; record timestamps for every question's evidence.

## Exercise generation

- Gist question then detail questions in text order; each answer supported by a quotable excerpt.
- MCQ: one defensible key, plausible distractors (word from the text in the wrong context, opposite meaning, partial truth); balance key positions.
- Gap fill: one blank per item, unambiguous with context; list all accepted answers.
- Explanations in EN/VI/ES explain *why*, quoting evidence.
- Word entries follow `vocabulary-acquisition`; examples must use the defined sense.

## Translations (VI/ES)

Authored and reviewed for meaning, not literal machine output; keep register; translate meaning of idioms; keep English target items untranslated inside learner prompts where the task needs them.

## Quality checklist (run before handing off)

- [ ] Level check (vocabulary, grammar, length) passes
- [ ] Every question has one key + evidence + explanation in EN/VI/ES, and a note for each wrong option (`option-feedback`)
- [ ] No factual errors, no ambiguity, no offensive content
- [ ] IPA uses correct characters (`phonetics-ipa`)
- [ ] Files remain valid UTF-8 JSON/TS (never rewrite with PowerShell 5.1 Get/Set-Content)
- [ ] Data shape matches existing content types; IDs stable; unit tests for content invariants pass

## Project constraints

Static content lives in `FE/src/features/*/` data files; Japanese data and its generator scripts are in `FE/src/features/japanese/data/` and `FE/scripts/*.mjs`. Check `git status` before editing shared content files. AI-generated drafts require human review before publishing.
