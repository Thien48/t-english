-- VOCAB-012: words a learner marked as learned in a shipped word set. Additive; nothing is backfilled.
-- The server checks (set_id, word) against FE/src/features/word-sets/data; the CHECKs are a coarse second line.
CREATE TABLE word_set_learned_words (
    user_id UUID NOT NULL,
    set_id VARCHAR(64) NOT NULL,
    word VARCHAR(80) NOT NULL,
    learned_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_word_set_learned_words PRIMARY KEY (user_id, set_id, word),
    CONSTRAINT fk_word_set_learned_words_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_word_set_learned_words_set CHECK (char_length(set_id) BETWEEN 3 AND 64 AND set_id LIKE '%-%'),
    CONSTRAINT ck_word_set_learned_words_word CHECK (char_length(word) BETWEEN 1 AND 80)
);
