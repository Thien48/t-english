# CONTENT-010: CEFR-J re-levelling of the word sets, with learned-word migration

Status: **approved by the user on 2026-12-05** ("Duyệt kế hoạch"). The approval covers the six recommended options (1a, 2a, 3a, 4, 5, 6), V24, the browser remap, the rollout and the recovery steps below. Shared or production databases still need the operator's go-ahead at rollout time.

## Purpose

The CONTENT-008 audit showed that the word-set levels come from frequency bands (NGSL ranks 1–500 = A1 and so on; NAWL = C1/C2), not from a CEFR reference: A1/A2 sets hold *equipment, community, environment* (CEFR-J B1–B2), while B2–C2 sets hold *cousin, pen, bowl* (CEFR-J A1). On 2026-12-05 the user chose a **full re-level with migration** that covers **every list, including the TOEIC/IELTS tracks**.

## Measured impact (2026-12-05 data)

| List | Words | Change |
| --- | ---: | --- |
| General sets A1–C2 (NGSL + NAWL) | 3,766 | **2,156 words (57%) change level** with exact CEFR-J levels. New sizes: A1 827, A2 793, B1 1,054, B2 591, C1 286, C2 215 (now A1 500, A2 700, B1 800, B2 809, C1 480, C2 477). 433 words are not in CEFR-J/Octanove and keep their band (mostly academic C1/C2 words). |
| TOEIC list (TSL) | 1,250 | Not a CEFR band. CEFR-J: A1 60, A2 158, B1 275, B2 316, C1 55, C2 9, unlisted 377. |
| Units 1–28 (A1–A2 path) | 718 | 93 words are CEFR-J B1 (82) or B2 (11). |
| TOEIC track units 29–38 (B1 target) | 250 | CEFR-J A1–A2 27, B1 49, B2 59, C1–C2 17, unlisted 98. |
| IELTS track units 29–38 (B1–B2) | 250 | CEFR-J A1–A2 66, B1 131, B2 45, C1–C2 6, unlisted 2. |

Because almost every general set changes its words, **all set ids of the general list and of the TOEIC list change membership**.

## Decisions to approve (recommended option first)

1. **Level rule.** (a) *Recommended:* every word takes its CEFR-J level; words CEFR-J does not list keep today's band. (b) Move only words that differ by two or more levels (~895 words); the rest keep the band.
2. **Units 1–28.** (a) *Recommended:* replace the 11 CEFR-J B2 words with A1/A2 words on the same theme (new part of speech, Spanish meaning and example, AI-written and reviewed by you), and keep the 82 B1 words labelled B1 as "stretch" words. (b) Replace all 93. (c) Relabel only.
3. **TOEIC/IELTS tracks.** (a) *Recommended:* each word shows its CEFR-J level (fallback: today's track level) and the track keeps its words, because they were chosen as exam vocabulary and nothing about them is stored per set. (b) Recompose the tracks by CEFR-J level (replaces exam words; needs new authored content).
4. **TOEIC list (word sets "TOEIC").** *Recommended:* keep one TOEIC list grouped by topic; inside each topic the words are ordered by CEFR-J level, then rank, so the sets go from easy to hard; each word shows its CEFR-J level.
5. **TOEIC path.** *Recommended:* keep the automatic split (weeks 1–8 A1, 9–20 A2, 21–52 the rest). Weeks 1–8 then hold about 100 words a week instead of about 60. Update the stage targets ("Sounds and the first 500 words", "About 1,200 words") to the new counts.
6. **Bundled reference data.** The build needs the word levels offline, so `FE/scripts/word-lists/source/cefr-levels.tsv` (word, level, source) is committed: it is derived from the CEFR-J Wordlist 1.5 (free for research and commercial use with citation, Tono Laboratory, TUFS) and the Octanove C1/C2 profile (CC BY-SA 4.0). Attribution goes in `src/features/word-sets/data/LICENSE.md`, the word-lists README and the word-set footer.

## Data and build changes (STANDARD part)

- `build-word-sets.mjs` assigns levels from `cefr-levels.tsv` instead of NGSL rank bands. Topic grouping keeps each word's current theme: a theme with fewer than four words in a level joins that level's "More words" topic. The topic files `topics/*.txt` are regenerated, so they keep the Vietnamese glosses and theme titles. Sets stay at most 20 words, ordered by rank.
- The build writes `FE/scripts/word-lists/set-id-map.tsv` (list, word, old set id, new set id). The migration and the browser remap below are generated from it.
- Each word in every file gets a `cefr` field. `units.json` and `tracks.json` take the CEFR-J level per decisions 2 and 3. The UI shows the word's level badge and explains the source ("CEFR-J level").
- Level names/descriptions in EN/VI/ES/JA stop saying "frequency band". Tests that pin set counts or sizes are updated to the new numbers.

## Migration (STRICT part)

Proposed `V24__content_010_relevel_learned_words.sql` (number checked against `FE/db/migration` before writing). Data only, no schema change, so `schema-catalog.json` is unchanged:

```sql
-- CONTENT-010: learned words follow their word to its new set id. Generated from set-id-map.tsv.
CREATE TEMPORARY TABLE content_010_map (list TEXT NOT NULL, word TEXT NOT NULL, new_set_id TEXT NOT NULL, PRIMARY KEY (list, word)) ON COMMIT DROP;
INSERT INTO content_010_map (list, word, new_set_id) VALUES ('general','the','a1-…'), …;   -- 5,016 rows
UPDATE word_set_learned_words learned
   SET set_id = map.new_set_id
  FROM content_010_map map
 WHERE map.word = learned.word
   AND map.list = CASE WHEN learned.set_id LIKE 'toeic-%' THEN 'toeic' ELSE 'general' END
   AND learned.set_id <> map.new_set_id;
```

- The primary key `(user_id, set_id, word)` cannot collide: within a list every word lives in exactly one set, before and after.
- Rows whose word is not in the map (none are expected, because the API only accepts shipped pairs) are left unchanged and counted in the rollout check.
- The server code needs no change: it validates `(set, word)` against the shipped data, which becomes the new data in the same release.

## Browser data

- `tenglish.wordSets` (guests, and signed-in learners' easy/hard passes): on load, a stored version below 2 is remapped. Learned words move to the set that now holds the word, using the map shipped with the client. Easy/hard pass marks are kept only for sets whose word list is unchanged; the others are cleared, because the set they described no longer exists. Then version 2 is written.
- `tenglish.toeicPath`: "done" marks of word-set tasks (`w<week>-set-<id>`) are cleared, because the weeks hold different sets. All other marks are kept.
- No notice is shown. The learned words themselves are preserved.

## Rollout (with the approval of whoever operates each database)

1. Local disposable databases: `node harness/verify.mjs --server-integration --allow-test-migrations` with new server tests:
   - learned rows in the old set ids are moved by V24;
   - User A's rows do not change User B's;
   - the new API reads and writes the new ids;
   - an old id is rejected afterwards.
2. Local dev database (user approval): backup → `flyway migrate` → start the new build.
3. Shared/production: **V24 and the new build ship together**, because the old build would not accept the new ids: drain → backup → migrate → start. Check the moved and unchanged row counts against the map.

## Recovery

- Before migrating: a `pg_dump` of `word_set_learned_words`.
- An inverse SQL file generated from the same map (`docs/migrations/0022-content-010-inverse.sql`, not a Flyway migration) restores the old ids together with a rollback to the previous build.
- Flyway history is forward-only: a later fix is a new `V25`.

## Verification

- Unit tests: level assignment from `cefr-levels.tsv`, topic regrouping (≥ 4 words, ≤ 20 per set, every word exactly once per list), map completeness, browser remap and the TOEIC path task clearing.
- Server integration (disposable PostgreSQL 17): the V24 move, owner isolation (User A versus User B), old-id rejection, and an upgrade run from V23 with data.
- Affected e2e: word sets, unit words (including flip), VOCAB-012 learned words, TOEIC path; a11y in light/dark.
- Content audit re-run: the word-level check reports 0 mismatches for listed words.
- Security review focused on the migration and the unchanged validation.
- Reviews (V2+): you check the new level sizes, a sample of moved words per level, the replaced unit words and the new copy.

## Out of scope

- Grammar, reading and listening levels (other batches).
- New UI beyond the level badge and the copy.
- Merging guest and account data.

## Security review (CONTENT-010-V3, 2026-12-05)

Scope: V24, the inverse script, the unchanged learned-words handler and the browser remap.

- **No external input reaches the SQL.** V24 and the inverse script are generated at build time from repository data (`set-id-map.tsv`); every value is a quoted literal with `'` doubled, and the words come from the shipped word lists. Nothing is built from request data.
- **Owner isolation is unchanged.** The UPDATE changes `set_id` only and never `user_id`. A row changes only when its `(list, word, old set id)` matches the map exactly, so one owner's rows cannot affect another's. The server integration run checks two owners and an unknown pair (left untouched).
- **Validation is unchanged and now rejects retired ids.** The handler still accepts only `(set, word)` pairs from the shipped data; a test confirms that an old id (`a1-people-family-2`) answers 400 and the new one works. CSRF, session and same-origin checks are untouched.
- **No destructive statements.** V24 has no DROP/DELETE/TRUNCATE/ALTER statement (a unit test pins this); the temporary map table is dropped on commit. The inverse script is not a Flyway migration and is never run by the app.
- **Browser data.** The remap reads and writes only this origin's `tenglish.wordSets` / `tenglish.toeicPath`; `set-moves.json` is public word data with no personal data, loaded from the app's own bundle.
- **Rollout risk.** If the new database meets the old build, the old build rejects the new ids, so learned marks are hidden until the new build starts; no data is lost. Hence V24 and the build ship together, as planned.

Result: no findings.
