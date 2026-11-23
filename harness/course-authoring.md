# Authoring English path content

Read this before any content feature adds units, lessons or items to the English path: GRAMMAR-*, VOCAB-009/010, LISTENING-009/010, READING-004/005, SPEAKING-003, WRITING-003, TEST-001 and COURSE-001/003/004/005. The plan is in [english-path-plan.md](english-path-plan.md). This guide follows the pattern of [listening-authoring.md](listening-authoring.md), which still applies to recorded listening lessons.

## Where content lives

| File | Role |
| --- | --- |
| `FE/src/features/course/model.ts` | Types: phase → stage → unit → lesson → item, stimuli, assets, review record |
| `FE/src/features/course/item-types.ts` | Catalog of item types: codes L01–L13, R01–R12, W01–W08, S01–S07, F02–F08; skill, allowed exam tags, interaction kinds, backlog feature |
| `FE/src/features/course/exam-formats.ts` | Official structure the validator checks: TOEIC parts and question counts, TOEIC S/W timings and the essay length guide, IELTS word minimums and Part 2 timing. `null` means "not verified yet". |
| `FE/src/features/course/path.ts` | Fixed phases and stages with their unit ranges (1A 1–8, 1B 9–20, 1C 21–28, 2T 29–52, 2I 29–72) |
| `FE/src/features/course/content.ts` | `englishCourse`: the shipped content; add yours here or spread your module into its arrays |
| `FE/src/features/course/validate.ts` | `validateCourse()`, run by `FE/tests/unit/course-validator.test.ts` on every unit-test run |

## Steps

1. **Pick a catalog type.** Use the code's skill, interaction kinds and allowed exam tags. Lesson-level codes (R12, F05–F08) go on `lesson.activity`, never on items. If a format is missing, change the catalog and the plan first, and get user approval (COURSE-002-V2).
2. **Write the stimulus.** A passage, transcript, chart description or letter prompt, in exact English text with its CEFR level. Transcripts must match the audio word for word.
3. **Write the items.** Use the templates below. Every item needs:
   - a stable `id`;
   - `type`, `cefr` and an `exam` tag the catalog accepts;
   - `basis`: `original`, or `format-adapted` when it imitates a public task format. The text itself is always original.
   - an EN/VI/ES `explanation` that names the reason, not just the letter.
4. **Quote the evidence.** Reading and listening comprehension items (catalog `evidence: true`) carry `evidence: { stimulusId, quote }`. The quote must appear verbatim in the stimulus; only whitespace and curly or straight quotes are normalised. A "Not Given" answer has no quote, so its explanation says why the text is silent.
5. **Attach assets with rights.** See the policy below. Images need EN/VI/ES alternative text.
6. **Record the review.** Start as `{ status: "draft" }`. After an item-by-item check, set `{ status: "reviewed", reviewer, reviewedOn: "YYYY-MM-DD", notes? }`. Use `published` only when it ships. A lesson or unit with `published: true` cannot contain draft items or unpublished lessons.
7. **Compose lessons and units.**
   - Each lesson has one slot (vocabulary, grammar, pronunciation, listening, reading, speaking, writing, review) and an estimated time in `minutes`.
   - Item skills must match the slot; review lessons may mix skills.
   - A unit targets about 6.5–7 hours, covers all four skills plus foundations, and must sit inside its stage's unit range.
8. **Validate.** From `FE`, run `npm.cmd test -- --run tests/unit/course-validator.test.ts`. Then run lint, typecheck and the full unit suite. Content features also run their own UI tests and record a content review in their Harness evidence.

## Templates

```ts
// Choice (R02, R03–R08, R11, L01, L04, L06, L07, L09, L10, F02–F04)
{ id: "u09-r-01", type: "R05", cefr: "A2", basis: "format-adapted",
  exam: { exam: "toeic", section: "reading", part: 7, passages: 1 },
  body: { kind: "choice", prompt: "Why was the email sent?", options: ["…", "…", "…", "…"], answer: 2 },
  evidence: { stimulusId: "u09-r-email", quote: "exact sentence from the email" },
  explanation: { en: "…", vi: "…", es: "…" }, review: { status: "draft" } }

// Gap (L02, L03, L08, L13, R10, W02, W03): list every accepted form; IELTS items state the word limit.
body: { kind: "gap", prompt: "Delivery day: ____", accepted: ["Tuesday", "Tue"], wordLimit: 1 }

// Match (L11, R09, L12) and multi-choice (L12)
body: { kind: "match", prompt: "Label the plan.", items: ["Reception", "Café"], targets: ["A", "B", "C", "D"], answers: [2, 0] }
body: { kind: "multi-choice", prompt: "Choose TWO.", options: ["…", "…", "…", "…", "…"], answers: [1, 4] }

// Order (W01, F03)
body: { kind: "order", prompt: "Make a question.", tokens: ["does", "When", "the", "start", "class"], accepted: [["When", "does", "the", "class", "start"]] }

// Open writing (W04–W08): the model answer must fall inside the word range; IELTS Task 1 ≥150, Task 2 ≥250, TOEIC Q8 ≥300.
body: { kind: "open-writing", prompt: "…", minWords: 250, modelAnswer: "…", checklist: [{ en: "…", vi: "…", es: "…" }] }

// Speaking task (S01–S07, L05): TOEIC timings and IELTS Part 2 (60 s + up to 120 s) are checked.
body: { kind: "speaking-task", prompt: "…", prepSeconds: 45, responseSeconds: 45, modelAnswer: "…", checklist: [{ en: "…", vi: "…", es: "…" }] }
```

## Original content and licences

- Write original texts, questions, model answers, scripts and pictures. Do not copy or paraphrase items from eStudyMe, ielts-testpro, ETS or IELTS samples ([copyright note](../estudyme-research/gaps-and-caveats.vi.md)). Public format descriptions decide only the shape of a task.
- Word lists: NGSL/TSL/NAWL are CC BY-SA 4.0. Bundle data derived from them only after the user decides on attribution and share-alike (VOCAB-009). Oxford 3000/5000 and the English Vocabulary Profile are level references only; never bundle them.
- Paraphrase scoring guidance from the public IELTS band descriptors and ETS task descriptions. Label it self-assessment, link the source, and never show a predicted band or score.

## Audio and image policy

- **Audio:** prefer human recordings with documented rights, following [listening-authoring.md](listening-authoring.md) and `docs/listening-audio.md`. Exam-style scripts may use the browser voice only when the item says so: `rights: { source: "browser-speech", disclosed: true }` plus a visible note, as in `toeic-listening.ts`. State the accent limitation for IELTS-style sets.
- **Images** (TOEIC Part 1, Speaking 3–4, Writing 1–5): use original photos or illustrations (`source: "original"`, `author`), or CC0/licensed files (`source: "third-party"` with `license`, `attribution` and an `https` URL). Always give alt text in EN/VI/ES. Do not use generated photos of real people or brands.

## Validator rules

| Rule | Meaning | Fix |
| --- | --- | --- |
| `duplicate-id` | Repeated id (items, stimuli, lessons, stages, phases, assets) or unit number within a phase | Rename; ids are stable once shipped |
| `unknown-reference` | Lesson, unit, stage or evidence points to something missing | Add or correct the reference |
| `unknown-type` / `kind-mismatch` | Code not in the catalog, body kind not allowed, or a lesson-level code used on an item | Use the catalog |
| `slot-mismatch` | Item skill differs from the lesson slot, or a lesson sits in another slot of the unit | Move the item or lesson |
| `stage-range` | Unit outside its stage, or a phase's stages leave gaps or overlap | Follow `path.ts` |
| `answer-out-of-range` | Answer index outside the options, duplicate answers, bad match target, or word-order answer with other tokens | Fix the key |
| `evidence-missing` / `evidence-not-found` | Comprehension item without a verbatim quote | Quote the exact sentence |
| `missing-translation` | Any EN/VI/ES field empty (explanations, titles, checklists) | Translate |
| `invalid-exam-tag` / `invalid-cefr` | Tag not allowed for the type or out of range; unknown CEFR level | Use a valid tag or level |
| `word-limit` | Below the official minimum, model answer outside the range, IELTS completion without a limit, or answer over the limit | Adjust |
| `task-timing` | Speaking timings differ from TOEIC/IELTS | Use `exam-formats.ts` |
| `asset-rights` / `asset-alt` | Incomplete rights or missing image alt text | Complete the record |
| `review-record` / `unreviewed-published` | Reviewed item without reviewer and date, or published content with drafts | Review first |

## Publishing four-skill lessons to the database (CONTENT-004)

The Reading, Listening, Speaking and Writing catalogs are the authoring source. The database copy in `lessons` (V20, [ADR 0006](../docs/decisions/0006-content-002-lesson-content-source.md)) is written only by the import command, from `FE`:

| Command | Effect |
| --- | --- |
| `node scripts/import-lessons.mjs --check` | Validates every document (section schema, EN/VI/ES text, 256 KiB limit, keys equal to the PROGRESS-005 allowlist) and `validateCourse(englishCourse)`. No database. |
| `node scripts/import-lessons.mjs` | Dry run (the default). Reads `DATABASE_URL` in a read-only transaction and prints new / changed / restored / archived / unchanged keys. Writes nothing. |
| `node scripts/import-lessons.mjs --apply` | Publishes in one transaction under an advisory lock. |

What `--apply` does:
- A new lesson is published as version 1.
- A changed lesson becomes version n+1, and the old version is archived with its body untouched.
- A lesson removed from the catalogs is archived. Its key stays reserved, and adding it back publishes a newer version.

Any source error, unexpected DRAFT row, legacy key collision, or row whose `body_sha256` no longer matches its content (edited outside the import) refuses the whole run. Then nothing is written.

Never rename a shipped lesson id: progress and streak credits use the key. The command is not part of the web app and never runs at startup. Run it after Flyway, against a migrated database.

## Evidence in Harness

Content features record:
- the validator command and its outcome;
- the reviewer, the number of items and any issues found in the item-by-item review;
- the asset rights check;
- remaining limits, such as browser voices or an accent gap.

Never mark a feature completed with draft items in a published unit.
