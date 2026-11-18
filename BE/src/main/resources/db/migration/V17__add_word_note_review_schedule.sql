-- VOCAB-008: SM-2 style review schedule per saved word (docs/migrations/0015-vocab-008-word-review-schedule.md).
-- Additive only. Existing notes become due on the day of rollout with the SM-2 starting values.
-- One statement per change so the same file runs on PostgreSQL and on the H2 test database.
ALTER TABLE word_notes ADD COLUMN review_due_on DATE NOT NULL DEFAULT CURRENT_DATE;
ALTER TABLE word_notes ADD COLUMN review_interval_days INTEGER NOT NULL DEFAULT 0;
ALTER TABLE word_notes ADD COLUMN review_repetitions INTEGER NOT NULL DEFAULT 0;
ALTER TABLE word_notes ADD COLUMN review_ease_permille INTEGER NOT NULL DEFAULT 2500;
ALTER TABLE word_notes ADD COLUMN review_lapses INTEGER NOT NULL DEFAULT 0;
ALTER TABLE word_notes ADD COLUMN last_reviewed_at TIMESTAMP WITH TIME ZONE NULL;
ALTER TABLE word_notes ADD CONSTRAINT ck_word_notes_review_interval CHECK (review_interval_days BETWEEN 0 AND 36500);
ALTER TABLE word_notes ADD CONSTRAINT ck_word_notes_review_repetitions CHECK (review_repetitions >= 0);
ALTER TABLE word_notes ADD CONSTRAINT ck_word_notes_review_ease CHECK (review_ease_permille BETWEEN 1300 AND 3000);
ALTER TABLE word_notes ADD CONSTRAINT ck_word_notes_review_lapses CHECK (review_lapses >= 0);
CREATE INDEX ix_word_notes_owner_due ON word_notes (user_id, review_due_on, created_at, id);
