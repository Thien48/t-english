-- REVIEW-001: SM-2 review schedule for multiple-choice questions a learner missed (docs/migrations/0023-review-001-missed-item-reviews.md).
-- Additive only. The row holds an opaque catalog key and the schedule; no question text, option, answer or score is stored.
CREATE TABLE missed_item_reviews (
    user_id UUID NOT NULL,
    item_key VARCHAR(192) NOT NULL,
    review_due_on DATE NOT NULL,
    review_interval_days INTEGER NOT NULL DEFAULT 0,
    review_repetitions INTEGER NOT NULL DEFAULT 0,
    review_ease_permille INTEGER NOT NULL DEFAULT 2500,
    review_lapses INTEGER NOT NULL DEFAULT 0,
    last_missed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_reviewed_at TIMESTAMP WITH TIME ZONE NULL,
    CONSTRAINT pk_missed_item_reviews PRIMARY KEY (user_id, item_key),
    CONSTRAINT fk_missed_item_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_missed_item_reviews_key CHECK (item_key ~ '^(reading|listening):[a-z0-9-]{1,80}:[a-z0-9-]{1,80}$'),
    CONSTRAINT ck_missed_item_reviews_interval CHECK (review_interval_days BETWEEN 0 AND 36500),
    CONSTRAINT ck_missed_item_reviews_repetitions CHECK (review_repetitions >= 0),
    CONSTRAINT ck_missed_item_reviews_ease CHECK (review_ease_permille BETWEEN 1300 AND 3000),
    CONSTRAINT ck_missed_item_reviews_lapses CHECK (review_lapses >= 0)
);

CREATE INDEX ix_missed_item_reviews_owner_due
    ON missed_item_reviews (user_id, review_due_on, last_missed_at, item_key);
