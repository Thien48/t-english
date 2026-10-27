CREATE TABLE word_notes (
    id UUID NOT NULL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    normalized_term VARCHAR(80) NOT NULL,
    term VARCHAR(80) NOT NULL,
    ipa VARCHAR(160) NOT NULL DEFAULT '',
    meaning_en VARCHAR(2000) NOT NULL DEFAULT '',
    meaning_vi VARCHAR(2000) NOT NULL DEFAULT '',
    meaning_es VARCHAR(2000) NOT NULL DEFAULT '',
    example VARCHAR(600) NOT NULL DEFAULT '',
    source_title VARCHAR(200) NOT NULL DEFAULT '',
    source_url VARCHAR(500) NOT NULL DEFAULT '',
    license_name VARCHAR(120) NOT NULL DEFAULT '',
    license_url VARCHAR(500) NOT NULL DEFAULT '',
    translation_source VARCHAR(80) NOT NULL DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_word_notes_owner_term UNIQUE (user_id, normalized_term),
    CONSTRAINT ck_word_notes_term CHECK (CHAR_LENGTH(TRIM(normalized_term)) > 0 AND CHAR_LENGTH(TRIM(term)) > 0),
    CONSTRAINT ck_word_notes_meaning CHECK (CHAR_LENGTH(TRIM(meaning_en)) + CHAR_LENGTH(TRIM(meaning_vi)) + CHAR_LENGTH(TRIM(meaning_es)) > 0)
);
CREATE INDEX ix_word_notes_owner_page ON word_notes (user_id, created_at DESC, id DESC);
