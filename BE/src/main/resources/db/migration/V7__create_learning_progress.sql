CREATE TABLE learning_progress (
    id UUID NOT NULL,
    user_id UUID NOT NULL,
    lesson_id UUID NOT NULL,
    status VARCHAR(16) NOT NULL,
    percentage SMALLINT NOT NULL,
    resume_position JSONB,
    version BIGINT NOT NULL DEFAULT 1,
    last_accessed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT pk_learning_progress PRIMARY KEY (id),
    CONSTRAINT fk_learning_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_learning_progress_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id),
    CONSTRAINT uq_learning_progress_user_lesson UNIQUE (user_id, lesson_id),
    CONSTRAINT ck_learning_progress_status CHECK (status IN ('not_started', 'in_progress', 'completed')),
    CONSTRAINT ck_learning_progress_percentage CHECK (percentage BETWEEN 0 AND 100),
    CONSTRAINT ck_learning_progress_version CHECK (version > 0),
    CONSTRAINT ck_learning_progress_completion CHECK (
        (status = 'completed' AND percentage = 100 AND completed_at IS NOT NULL)
        OR (status = 'in_progress' AND percentage < 100 AND completed_at IS NULL)
        OR (status = 'not_started' AND percentage = 0 AND completed_at IS NULL)
    )
);

CREATE INDEX ix_learning_progress_user_resume
    ON learning_progress (user_id, last_accessed_at DESC, id);
