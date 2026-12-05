---
name: english-language-teaching
description: Apply sound English-language-teaching (ELT) methodology when designing or reviewing T-English lessons, exercises, explanations or practice flows. Use for task design, skill balance (listening/reading/speaking/writing), scaffolding and feedback wording for Vietnamese- and Spanish-speaking learners.
---

# English language teaching (ELT)

Use this skill when a change decides *what the learner does* in a lesson, not only how it looks. It adds pedagogy; it does not grant feature authorization (see root `AGENTS.md`).

## Core approach

- **Communicative, task-based by default.** Every lesson has a clear real-world outcome ("introduce yourself", "understand a bus announcement"). Form-focused work (grammar, IPA, word lists) serves that outcome.
- **Input before output.** Comprehensible input (reading/listening at or slightly above level, i+1) precedes controlled practice, which precedes freer production.
- **PPP or TTT, chosen deliberately.** Presentation → Practice → Production for new form; Test → Teach → Test when learners may already know part of it (diagnose first, teach the gap).
- **Four skills plus pronunciation and vocabulary**, integrated: a reading text feeds vocabulary, which feeds a speaking prompt.

## Lesson anatomy (one unit)

1. Lead-in / activation of prior knowledge (one short question or image).
2. Input text or audio with a gist task, then a detail task.
3. Language focus drawn from that input (noticing → rule → examples).
4. Controlled practice (gap fill, matching, MCQ, dictation) with immediate feedback.
5. Freer practice (speaking/writing prompt, self-review checklist).
6. Review hook: which items enter spaced review (see `learning-science`).

## Exercise design rules

- One learning objective per item; distractors are plausible errors learners actually make, never trick questions.
- Instructions are short, in the learner's UI language (EN/VI/ES); target-language content stays English.
- Feedback explains *why*, cites the evidence (transcript excerpt, rule, example), and never relies on color alone.
- Mixed difficulty inside a set: start with a confidence item, end with a stretch item.
- Avoid culture-bound trivia unless the objective is cultural.

## Learners with Vietnamese / Spanish L1

- Vietnamese: final consonants and clusters, ending -s/-ed, articles, tense marking, plural, word stress, /θ ð ʃ ʒ/. Spanish: vowel length (/iː/ vs /ɪ/), /b v/, initial /s/+consonant ("espeak"), false friends ("actually", "embarrassed"), adjective order.
- Use L1 explanations to clarify meaning, not as the main practice channel. Translations are **authored**, not machine-generated, in this project.

## Project constraints

- Content in T-English is original or properly licensed; record provenance (see `docs/listening-audio.md`).
- Do not add grades, progress, streak or persistence writes unless the approved feature scope includes them.
- Pair with `cefr-curriculum-design` for level targeting, `language-assessment` for scoring, `educational-ux` for presentation.
