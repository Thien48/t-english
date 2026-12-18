-- REVIEW-001 follow-up: allow Japanese comprehension questions as a third key kind (docs/migrations/0024-review-001-japanese-key-kind.md).
-- Only the CHECK on item_key changes; every existing row (reading|listening) still satisfies the wider pattern.
ALTER TABLE missed_item_reviews DROP CONSTRAINT ck_missed_item_reviews_key;
ALTER TABLE missed_item_reviews ADD CONSTRAINT ck_missed_item_reviews_key CHECK (item_key ~ '^(reading|listening|japanese):[a-z0-9-]{1,80}:[a-z0-9-]{1,80}$');
