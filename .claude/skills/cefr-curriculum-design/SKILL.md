---
name: cefr-curriculum-design
description: Design and audit A1–C2 learning paths, units and content level using the CEFR. Use when adding courses/units, labelling a text or exercise with a level, sequencing grammar and vocabulary, or checking that content matches its claimed level.
---

# CEFR curriculum design

Use when content or a path gets a CEFR label or a sequence. Level labels are claims: they must be justified by the descriptors below, not guessed.

## Level summary (can-do, global)

| Level | Learner can… | Typical text/audio |
|---|---|---|
| A1 | Simple phrases about self, immediate needs; slow, clear speech | 50–120 words, present simple, high-frequency 500 words |
| A2 | Routine exchanges, describe background, past events simply | 120–250 words, past simple, going to, comparatives; ~1,000–1,500 words |
| B1 | Main points of familiar matters, travel, experiences, opinions with reasons | 250–450 words, present perfect, conditionals 1/2, passives; ~2,500 words |
| B2 | Main ideas of complex text, fluent interaction, clear detailed argument | 450–800 words, mixed conditionals, reported speech, modals of deduction; ~4,000 words |
| C1 | Implicit meaning, flexible use for social/academic/professional purposes | Long authentic texts, idiom, register shifts; ~8,000 word families |
| C2 | Understand virtually everything, fine shades of meaning | Unrestricted |

Use the CEFR Companion Volume (2020) descriptors, English Vocabulary Profile and English Grammar Profile as references when deciding a level.

## Path design

- **Spiral, not linear.** Recycle each structure/word at least three times across later units in new contexts.
- **Unit = theme + communicative goal + grammar + vocabulary set + pronunciation point + skill task.** Keep one main grammar point per unit.
- Sequence by dependency (e.g. present simple → present continuous → contrast; past simple before present perfect).
- Each level ends with a review/checkpoint unit mapped to can-do statements (see `language-assessment`).
- Branches (exam prep, Japanese, IPA) link back to the core path; they do not fork the level scale.

## Leveling a text or exercise

Check, in order: vocabulary coverage (≥95% known words for the target level for extensive reading, ≥98% for comfortable reading), sentence length and clause density, grammar used, topic familiarity, audio speed (A1 ~ 100 wpm, B2 ~ 150–170 wpm natural). Label at the **highest** level any core element demands; gloss the rare exceptions.

## Project constraints

- Existing English content lives in `FE/src/features/{reading,listening,grammar,unit-words,word-sets,course}`; inspect it before adding units and keep identifiers stable.
- Japanese uses JLPT (N5–N1), not CEFR; do not mix scales (see `docs/japanese-n5-plan.md`).
- Track new curriculum work as a Harness feature; this skill does not authorize content publishing.
