-- Recovery for V25 (REVIEW-001). The table only holds opaque catalog keys and review schedules that can be rebuilt by
-- answering the questions again, so dropping it loses no content. Flyway history is repaired by the operator, not here.
DROP TABLE IF EXISTS missed_item_reviews;
