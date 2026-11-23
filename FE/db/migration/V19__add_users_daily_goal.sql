-- PROGRESS-006: optional daily activity goal (1-3). Existing users keep NULL; nothing is backfilled.
ALTER TABLE users ADD COLUMN daily_goal SMALLINT;
ALTER TABLE users ADD CONSTRAINT ck_users_daily_goal CHECK (daily_goal IS NULL OR daily_goal BETWEEN 1 AND 3);
