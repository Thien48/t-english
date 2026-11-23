ALTER TABLE users
    ADD COLUMN deletion_requested_at TIMESTAMP WITH TIME ZONE;

UPDATE users
SET deletion_requested_at = CURRENT_TIMESTAMP
WHERE status = 'deleting';

CREATE INDEX ix_users_deletion_requested_at
    ON users (status, deletion_requested_at, id);
