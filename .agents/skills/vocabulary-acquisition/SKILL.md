---
name: vocabulary-acquisition
description: Design how T-English teaches and reviews words - word selection by frequency and level, meaning in context, collocations, word families, flashcards, quizzes and review. Use for vocabulary, word sets, unit words, reading highlights and notebook features.
---

# Vocabulary acquisition

## What "knowing a word" means

Form (spelling, pronunciation/IPA, stress), meaning (sense in *this* context, translation, related words), use (part of speech, grammar pattern, collocations, register, frequency). Teach one sense at a time; the example must match the defined sense (see VOCAB-014).

## Selection

- Prioritize by frequency and need: General Service / New General Service List, Academic Word List / NAWL for academic, TOEIC word lists for business; English Vocabulary Profile for CEFR level.
- Group by theme or unit, 8–12 new words per set; include multi-word units (phrasal verbs, collocations, chunks like "make a decision").

## Entry content

Headword · IPA (UK/US where they differ) · audio · part of speech · level · learner-language meaning (authored VI/ES) · one or two natural example sentences at or below level · collocations · word family (decide, decision, decisive) · common errors for the L1.

## Learning sequence

1. Meet in context (reading/listening highlight).
2. Notice form and meaning (card with audio, IPA, example).
3. Recognize (MCQ meaning, listen-and-choose).
4. Recall (typed meaning or headword, spelling from audio).
5. Use (sentence completion, collocation match, write own sentence).
6. Review on a spaced schedule (see `learning-science`).

## Techniques that work

Retrieval over re-reading; keyword/mnemonic images for hard items; contrasting confusable words (affect/effect, say/tell); morphology (prefixes, suffixes); extensive reading at ≥95–98% known-word coverage for incidental gains.

## Project constraints

- Data: `FE/src/features/{vocabulary,word-sets,unit-words}`, owner-scoped word notebook (V13). Reading highlights mark only the first occurrence of each authored term; do not infer shared meanings between adjacent terms.
- Translations are authored, not machine translated; show honest fallback when a translation/IPA is missing.
- External lookups use the fixed Dictionary API / MyMemory hosts with attribution; do not add providers without approval.
