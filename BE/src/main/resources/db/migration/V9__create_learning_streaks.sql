CREATE TABLE learning_activity_days (
    user_id UUID NOT NULL,
    learning_date DATE NOT NULL,
    streak_period_id UUID NOT NULL,
    effective_timezone VARCHAR(100) NOT NULL,
    first_qualified_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_learning_activity_days PRIMARY KEY (user_id, learning_date),
    CONSTRAINT fk_learning_activity_days_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_learning_activity_days_timezone CHECK (length(trim(effective_timezone)) > 0)
);

CREATE INDEX ix_learning_activity_days_period
    ON learning_activity_days (user_id, streak_period_id, learning_date);

CREATE TABLE learning_streaks (
    user_id UUID NOT NULL,
    current_streak INTEGER NOT NULL,
    longest_streak INTEGER NOT NULL,
    last_learning_date DATE NOT NULL,
    current_period_id UUID NOT NULL,
    streak_timezone VARCHAR(100) NOT NULL,
    version BIGINT NOT NULL,
    CONSTRAINT pk_learning_streaks PRIMARY KEY (user_id),
    CONSTRAINT fk_learning_streaks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_learning_streaks_counts CHECK (current_streak >= 0 AND longest_streak >= current_streak),
    CONSTRAINT ck_learning_streaks_timezone CHECK (length(trim(streak_timezone)) > 0),
    CONSTRAINT ck_learning_streaks_version CHECK (version > 0)
);
