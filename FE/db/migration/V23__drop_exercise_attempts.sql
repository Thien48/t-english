-- CONTENT-007: retire exercise_attempts until server grading can withhold answers from public lesson bodies
-- (docs/decisions/0007-content-007-progress-paths.md, docs/migrations/0021-content-007-progress-paths.md).
-- Its indexes and constraints are dropped with it; exercises, learning_progress and streak tables are unchanged.
DROP TABLE IF EXISTS exercise_attempts;
