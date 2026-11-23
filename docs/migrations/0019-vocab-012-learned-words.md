# VOCAB-012: Word-set study screen redesign with learned words saved to the account

Status: **approved by the user on 2026-11-23** ("Duyệt kế hoạch"). Approval covers V21, the Next-only API with the stated Spring-fallback behavior, browser-only storage for guests with no merge, the UI scope, and tests on disposable databases only. By the user's choice there is no dependency on VOCAB-011, which is still waiting for its V2.

## Purpose

The user asked (2026-11-23) for the word-set study screen to follow their mockup:
- a header band with the level badge, title, word count and level name;
- a progress card ("0 / 11 words", a ring with the percentage);
- **Study list | Statistics** tabs;
- a "Start learning" card;
- word rows with a learned checkbox, word, IPA, meaning, audio, a status pill and an expand control;
- pagination with "View all words".

Choices the user made:
- Learned words are **saved to the account**.
- The header uses a **theme gradient** (no photo).
- Statistics shows **numbers the app already has**.

## Scope

1. **UI (STANDARD part)**
   - Redesign the set detail screen in `FE/src/features/word-sets/word-sets.tsx` and its CSS module, using existing tokens, `AppCard` and Lucide icons. The app shell, sidebar and header are not changed. Items the mockup shows that the app does not have ("Upgrade to Pro", "Teleprompter", notifications) are out of scope.
   - **Start learning** opens the existing easy mode. The hard (timed) mode stays as a secondary action.
   - **Word list:** 5 words per page with Previous / page numbers / Next, plus "View all words" (scroll-economy rule).
     - The status pill carries text and an icon ("Not learned" / "Learned"), never color alone.
     - The expand control reveals the English definition.
   - **Phones:** each row stacks: checkbox and word on the first line, IPA and meaning below, then audio, status and expand. All targets are 44 px or larger.
   - **Statistics tab:**
     - learned and not-learned words in this set;
     - easy/hard passes for this set (existing browser progress);
     - learned words across the topic and the level.
   - Localized in VI/EN/ES/JA, with light/dark themes, S/M/L text sizes, and loading, error and empty states.
2. **Data (STRICT part):** signed-in learners' learned words live in PostgreSQL. Guests keep them in this browser only, in the existing `tenglish.wordSets` store, with a hint to sign in. Nothing is merged on sign-in.

## Migration

Proposed `V21__create_word_set_learned_words.sql`, if V21 is still unused:

```sql
CREATE TABLE word_set_learned_words (
    user_id UUID NOT NULL,
    set_id VARCHAR(64) NOT NULL,
    word VARCHAR(80) NOT NULL,
    learned_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_word_set_learned_words PRIMARY KEY (user_id, set_id, word),
    CONSTRAINT fk_word_set_learned_words_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_word_set_learned_words_set CHECK (char_length(set_id) BETWEEN 3 AND 64 AND set_id LIKE '%-%'),
    CONSTRAINT ck_word_set_learned_words_word CHECK (char_length(word) BETWEEN 1 AND 80)
);
```

- **Additive.** One new table; nothing existing is altered or backfilled.
- **Ownership.** Rows belong to the owner. Account deletion is covered by the cascade from `users`.
- **Indexes.** The primary key serves both reads: one set (`user_id, set_id`) and a level (`user_id, set_id LIKE 'a1-%'`). No extra index is needed.
- **Validation.** The server checks `(set_id, word)` against the shipped word-set data (`FE/src/features/word-sets/data/*.json`), so a client cannot store arbitrary text. The CHECKs are a coarse second line.
- **Size.** At most one row per word in the data (about 5,000 per learner).
- **Schema contract.** The Next schema catalog is regenerated; `docs/database-design.md` and the migration manifest are updated.

## API (Next server only)

Next is the default backend since the ARCH-007 cutover, and Spring is retired no earlier than 2026-11-30. These endpoints are **not** added to Spring. With `APP_BACKEND=spring` they answer 404, and the screen shows a "could not save" error instead of losing data silently.

All endpoints are owner-scoped and `no-store`. Owners come only from the session.

- `GET /api/v1/me/word-sets/learned?set=<setId>` returns `{ setId, words: string[] }`.
- `GET /api/v1/me/word-sets/learned?level=<levelId>` returns `{ level, counts: { [setId]: number } }`, used by Statistics.
- `PUT /api/v1/me/word-sets/learned` takes exactly `{ setId, word, learned: boolean }`, requires CSRF, and returns `{ setId, words }`. It is idempotent: marking twice or clearing an unmarked word is not an error.

Errors and status codes:
- `400` problem+json: unknown set or level, a word not in that set, or extra fields.
- `401` without a session; `403` without CSRF.
- Request bodies are size-bounded like the other owner routes.

## Security review scope

- The owner comes from the verified session only, and forged owner fields are rejected. Tests cover User A versus User B.
- CSRF is required on PUT.
- Input is checked against an allowlist from the shipped data. Queries are parameterized.
- No new personal data beyond which listed words a learner marked; it is deleted with the account.

## Verification

- **Next server tests** run through `node harness/verify.mjs --server-integration --allow-test-migrations` (disposable PostgreSQL 17 only). Cases:
  - mark, clear and re-mark a word;
  - level counts;
  - unknown set or word;
  - extra fields;
  - 401 and 403;
  - User A versus User B;
  - account cascade;
  - a V20→V21 upgrade check;
  - the regenerated catalog.
- **Spring:** the existing suite on H2 (`--backend --allow-test-migrations`) proves that V21 does not break the fallback. Hibernate validate is unaffected because no entity maps the table.
- **Frontend:**
  - unit and component tests (rows, checkbox, pagination, tabs, statistics, guest and signed-in paths, save error);
  - e2e at 375/768/1440 in light and dark, with axe and at L text (synthetic API fixtures);
  - `node harness/verify.mjs --frontend` before commit.
- **V2:** your review of the screenshots.

## Rollout and recovery

The change is additive. Rolling back the app leaves an unused table, and a later forward migration may drop it after approval. Only disposable test databases are migrated in this feature.

## Approval request

Please approve:
1. V21 and the table above.
2. The Next-only API, with the stated behavior in Spring fallback mode.
3. Guests store learned words in the browser, without merging them on sign-in.
4. The UI scope above.
5. Running backend and PostgreSQL tests on disposable databases only.
