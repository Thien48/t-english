-- Recovery for V26 (REVIEW-001 follow-up). Removes the Japanese rows (they can be rebuilt by answering the questions again),
-- then restores the V25 constraint. Flyway history is repaired by the operator, not here.
DELETE FROM missed_item_reviews WHERE item_key LIKE 'japanese:%';
ALTER TABLE missed_item_reviews DROP CONSTRAINT ck_missed_item_reviews_key;
ALTER TABLE missed_item_reviews ADD CONSTRAINT ck_missed_item_reviews_key CHECK (item_key ~ '^(reading|listening):[a-z0-9-]{1,80}:[a-z0-9-]{1,80}$');
