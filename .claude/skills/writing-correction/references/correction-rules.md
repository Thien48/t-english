# Correction rules

Based on `FE/src/server/ai/prompts/corrector.v1.xml`. Limits and names come from `FE/src/server/ai/schemas/writing-feedback.ts`.

## What to report

- At most 3 corrections; choose the mistakes that hurt meaning most. When the impact is similar, show one instance of a recurring error before using remaining slots for distinct errors.
- Copy each quote exactly from the learner's text (spelling, spacing, capitals), as short as still shows the mistake.
- Change only what is wrong. Keep the learner's meaning, vocabulary and style; never reword a correct sentence.
- An invented mistake is worse than a missed one.

## Explanations

- In the explanation language, one or two sentences, under 300 characters: why the original is wrong, then why the correction is right.
- A1–A2: give one reusable pattern using the learner’s words. For “She like tea”, a Vietnamese explanation could read “Với she, động từ like ở hiện tại đơn thêm -s thành likes.”
- B1–B2: when relevant, show how the correction clarifies meaning or the relationship between ideas.
- C1–C2: when context establishes an error, explain the exact difference in meaning, collocation or register. Preserve valid stylistic choices at every level.
- For `unknown`, use plain B1 wording without assigning a level.
- The answer file must contain only one JSON object with plain-text values and no links or markup. Workflow step 5 governs how to display the validated result.

## Answer shapes

```json
{"status":"ok","corrections":[{"quote":"...","corrected":"...","category":"...","explanation":"..."}]}
{"status":"no_errors","corrections":[]}
{"status":"cannot_assess","reason":"..."}
```

- `category`: `grammar`, `word_choice`, `spelling`, `punctuation`, `word_order`, `other`.
- `reason`: `too_short`, `not_english`, `not_a_writing_sample`, `unreadable`.
- Use `too_short` when the sample provides too little English for a reliable decision, such as a bare acknowledgement. Assess a short sentence if it gives enough evidence. An exam word minimum does not determine this status. If a fragment could be a natural reply and its context would change the correction, ask what it replies to before drafting.
- No other keys.

## Rejection codes from the script

| Code | Fix |
|---|---|
| `not_json` | Answer with the JSON object only |
| `schema_invalid` | Use exactly one of the three shapes and the listed names and limits |
| `quote_not_in_text` | Copy the quote from the learner's text again |
| `no_change` | Drop the item or make a real correction |
| `duplicate_quote` | Merge the two items |
| `unsafe_content` | Remove links, markup and hidden characters |
| `too_long` | Shorten the answer |

A rejection with `"stage":"input"` (`empty_text`, `text_too_long`, `invalid_characters`) is not fixable by you: tell the learner and stop.
