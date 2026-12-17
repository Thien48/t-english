---
name: option-feedback
description: Per-option answer feedback for every T-English multiple-choice item - when a learner picks a wrong option, show why that option is wrong, then why the key is right. Use when writing or importing any multiple-choice content (reading, listening, grammar, vocabulary, kanji, tests, Japanese courses), when building or changing a multiple-choice renderer, or when the user asks "tại sao sai / tại sao đúng".
---

# Option feedback (giải thích từng lựa chọn)

A learner who picks a wrong option needs two things: what was wrong with **their** pick, and why the key is right.
Typed-answer drills are different (answers vary without limit): they keep one short main-idea explanation only.

## 1. Data contract

Every multiple-choice item carries, next to its options:

- `explanation` — why the key is right: the main idea (meaning/evidence → form → rule). It never rebuts single options.
- `optionNotes` — an array **aligned with `options`**: for each wrong option, one short note on why it is wrong;
  the key's slot is `null`. Same type as `explanation` (a plain string for VI-only Japanese content, a
  `{ vi, en, es }` object for English content).
- `explanationBy: "ai"` / `optionNotesBy: "ai"` when the text was written by AI and not by the source; the UI labels it.

Generated quizzes (built from word lists, conjugation tables, kana) compute notes from data instead of storing them,
e.g. "えん is the reading of 円" or "たべました is the past form, not the て-form".

## 2. Writing a wrong-option note

- One or two sentences, the learner's UI language (VI first; EN/ES for English content), no blame.
- Say what the option actually is or means, then why it does not fit **this** stem: wrong meaning, wrong reading or
  rhythm (missing っ/ー/゛), wrong form or tense, wrong particle role, answers a different question word, not in the
  text / contradicts the evidence, sound or word trap.
- Quote the evidence for reading/listening items; keep it consistent with `explanation`.
- Never reveal another item's answer; never write "this is obviously wrong".
- Options that are equally right do not exist: if a note cannot say why an option is wrong, the item has two keys -
  fix or drop the item instead of writing a note.

## 3. Rendering (one shared helper)

Use the shared feedback helper (`FE/src/lib/option-feedback.ts`) in every renderer, never a copy:

1. Correct pick → "Correct" + `explanation`.
2. Wrong pick → "Not quite" + **Why your answer is not right**: the chosen option's note → **Why the key is right**: `explanation`.
3. Missing note (old content) → fall back to `explanation` only; never show an empty heading.
4. Label AI-written text. Feedback is text, not colour alone; announce it in the existing `aria-live` region; keep `lang`.

## 4. Rollout checklist

- [ ] Every renderer that shows options + an answer uses the helper (enumerate them with `rg "correctIndex|options\.map"`).
- [ ] Every stored multiple-choice item has `optionNotes` with one note per wrong option and `null` at the key
      (unit test enumerates all banks, so new content without notes fails).
- [ ] Generated quizzes produce a note for every distractor (unit test over each generator).
- [ ] Notes in every content locale the item supports; AI-written notes marked.
- [ ] e2e: pick a wrong option on one screen per renderer, check both parts and axe in light/dark.

Exception: the onboarding level check is a placement test with no per-item feedback, so it does not show notes.

Related: `horizontal-rollout` (apply to all twins), `language-assessment` (item quality), `educational-content-generation`.

## 5. English stored banks (Vietnamese first)

- Notes live in `FE/src/features/option-notes/<bank>.json` as `{ "<item key>": { "<option text>": "<vi note>" } }` and are attached with `notesFor` (`FE/src/lib/option-notes.ts`), so reordering options cannot misalign them. Every table is treated as AI-written and labelled.
- `en`/`es` notes are not written yet: those readers get the key explanation only, never an empty heading.
- Data modules that Playwright specs import use relative paths and `with { type: "json" }`.
- Reading and listening lessons are served from the database: new or changed notes show there only after the authorized content import.
