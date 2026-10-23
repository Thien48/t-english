CREATE TABLE exercise_attempts (
    id UUID NOT NULL,
    user_id UUID NOT NULL,
    exercise_id UUID NOT NULL,
    idempotency_key VARCHAR(120) NOT NULL,
    request_hash VARCHAR(64) NOT NULL,
    submitted_answer JSONB NOT NULL,
    score SMALLINT NOT NULL,
    grading_status VARCHAR(16) NOT NULL,
    answer_version INTEGER NOT NULL,
    grading_version INTEGER NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_exercise_attempts PRIMARY KEY (id),
    CONSTRAINT fk_exercise_attempts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_exercise_attempts_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(id),
    CONSTRAINT uq_exercise_attempts_user_key UNIQUE (user_id, idempotency_key),
    CONSTRAINT ck_exercise_attempts_key_nonblank CHECK (length(trim(idempotency_key)) > 0),
    CONSTRAINT ck_exercise_attempts_hash CHECK (length(request_hash) = 64),
    CONSTRAINT ck_exercise_attempts_score CHECK (score BETWEEN 0 AND 100),
    CONSTRAINT ck_exercise_attempts_status CHECK (grading_status = 'GRADED'),
    CONSTRAINT ck_exercise_attempts_versions CHECK (answer_version > 0 AND grading_version > 0)
);

CREATE INDEX ix_exercise_attempts_user_history
    ON exercise_attempts (user_id, submitted_at DESC, id DESC);

CREATE INDEX ix_exercise_attempts_user_exercise
    ON exercise_attempts (user_id, exercise_id, submitted_at DESC);
