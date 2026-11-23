-- PROGRESS-005: one completion credit per owner, static lesson and local day. No score is stored.
CREATE TABLE lesson_activity_credits (
    user_id UUID NOT NULL,
    lesson_key VARCHAR(96) NOT NULL,
    learning_date DATE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_lesson_activity_credits PRIMARY KEY (user_id, lesson_key, learning_date),
    CONSTRAINT fk_lesson_activity_credits_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_lesson_activity_credits_key CHECK (
        char_length(lesson_key) BETWEEN 9 AND 96
        AND (lesson_key LIKE 'reading:%' OR lesson_key LIKE 'listening:%'
             OR lesson_key LIKE 'speaking:%' OR lesson_key LIKE 'writing:%')
    )
);

CREATE INDEX ix_lesson_activity_credits_owner_recent
    ON lesson_activity_credits (user_id, completed_at DESC);
