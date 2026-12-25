# Correction rules

Same rules as `FE/src/server/ai/prompts/corrector.v1.xml`. Limits and names come from `FE/src/server/ai/schemas/writing-feedback.ts`.

## What to report

- At most 3 corrections; choose the mistakes that hurt meaning most.
- Copy each quote exactly from the learner's text (spelling, spacing, capitals), as short as still shows the mistake.
- Change only what is wrong. Keep the learner's meaning, vocabulary and style; never reword a correct sentence.
- An invented mistake is worse than a missed one.

## Explanations

- In the explanation language, one or two sentences, under 300 characters: why the original is wrong, then why the correction is right.
- Words that fit the learner's CEFR level; B1 when unknown.
- No links, markup or text outside the JSON object.

## Answer shapes

```json
{"status":"ok","corrections":[{"quote":"...","corrected":"...","category":"...","explanation":"..."}]}
{"status":"no_errors","corrections":[]}
{"status":"cannot_assess","reason":"..."}
```

- `category`: `grammar`, `word_choice`, `spelling`, `punctuation`, `word_order`, `other`.
- `reason`: `too_short`, `not_english`, `not_a_writing_sample`, `unreadable`.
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
