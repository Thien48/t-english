# Vietnamese and Spanish translation review (CONTENT-014)

These lists hold every Vietnamese and Spanish text that the December 2026 content corrections added or changed (batches CONTENT-009 to CONTENT-013). The English has already been checked. We now need a native speaker to confirm that each translation is correct and natural for a learner.

| File | Language | Rows | Reviewer |
| --- | --- | ---: | --- |
| [vi.csv](vi.csv) | Vietnamese | 203 | Native Vietnamese speaker |
| [es.csv](es.csv) | Spanish | 357 | Native Spanish speaker |

Both files open in Excel or Google Sheets (UTF-8). Do not change the `id`, `english` or `translation` columns.

## What to do with each row

1. Read `english`, then `translation`.
2. Put **OK** or **FIX** in `verdict`.
3. For FIX, write the full corrected translation in `corrected`. Use `note` for anything else, such as "unsure" or "the English is unclear".
4. Send the file back. The corrections go into the app as a separate, reviewed change; nothing is changed automatically.

## Kind of row (`kind`)

- **added**: a new translation. Check it fully.
- **changed**: a translation that was rewritten. `previous_translation` shows the old text for comparison.
- **english-changed**: the English was reworded (for example a fixed typo, or a grammar explanation rewritten as a full sentence) and the translation was kept. `previous_english` shows the old English. Only check that the translation still matches; these are usually quick.

Suggested order: added and changed rows first, then english-changed rows.

## What counts as correct

- **Meaning**: the translation says the same thing as the English, including the reason in explanations. It should not be a word-for-word copy.
- **Level and tone**: short, plain sentences a learner understands, in a friendly teaching register. Vietnamese uses no regional slang. Spanish is neutral and understood in Spain and Latin America; use *tú*.
- **English stays English**: words being taught (*am*, *going to*, *the*, "We bring your pizza…") and English quotes stay in English inside the translation.
- **Formatting stays**: keep `**…**` (shown in bold), quotation marks, arrows (→), `+` formulas and numbers exactly where they are.
- **Same terms everywhere**:
  - Vietnamese grammar terms, as in the app: *quá khứ đơn*, *hiện tại hoàn thành*, *tương lai hoàn thành*, *bị động*, *số nhiều*, *không đếm được*.
  - Spanish terms that match the Spanish interface: *Parte* (TOEIC part), *serie* (word set), *práctica fácil / difícil*, *registro de errores*, *simulacro*.

## Where the texts appear

| `area` | Where learners see it |
| --- | --- |
| word-sets, unit-words | Word lists: meaning of a word and its example sentence |
| ui-word-sets | Word-list page notes (level source, licence) |
| lesson-reading | Reading lessons: sentence-by-sentence translation, summary, answer explanations |
| grammar | Grammar lessons: titles, rules, explanations of drill answers, learner-error notes |
| toeic-guide | TOEIC 650 path: weekly grammar focus, Part strategies, stage goals |

`where` gives the exact place, for example `grammar.a2.going-to · drills.0.item.explanation` or `reading:repair-cafe · paragraph 2, sentence 1`.

## How the list was made

`FE/scripts/content-audit/translation-review.mjs` compares every Vietnamese and Spanish text in the app before the corrections (commit 9107f7c, exported with `git archive`) with the current working tree. The list was generated from the data, not written by hand. Counts per batch are in [summary.json](summary.json). Run the script again after the reviewers' corrections to see what is still open.
