CREATE TABLE saved_vocabulary (
    id UUID NOT NULL,
    user_id UUID NOT NULL,
    vocabulary_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_saved_vocabulary PRIMARY KEY (id),
    CONSTRAINT fk_saved_vocabulary_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_saved_vocabulary_vocabulary FOREIGN KEY (vocabulary_id) REFERENCES vocabulary(id),
    CONSTRAINT uq_saved_vocabulary_user_vocabulary UNIQUE (user_id, vocabulary_id)
);

CREATE INDEX ix_saved_vocabulary_owner_page
    ON saved_vocabulary (user_id, created_at DESC, id DESC);

CREATE INDEX ix_saved_vocabulary_vocabulary
    ON saved_vocabulary (vocabulary_id);
