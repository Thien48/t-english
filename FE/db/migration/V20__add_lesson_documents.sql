-- CONTENT-003: versioned four-skill lesson documents in the existing lessons table (plan docs/migrations/0018).
-- Legacy V6-shaped rows keep every new column NULL. Nothing is backfilled.
ALTER TABLE lessons ADD COLUMN section VARCHAR(16);
ALTER TABLE lessons ADD COLUMN cefr VARCHAR(2);
ALTER TABLE lessons ADD COLUMN format VARCHAR(24);
ALTER TABLE lessons ADD COLUMN body_schema_version SMALLINT;
ALTER TABLE lessons ADD COLUMN body JSONB;
ALTER TABLE lessons ADD COLUMN body_sha256 CHAR(64);
ALTER TABLE lessons ADD COLUMN published_key VARCHAR(120);

ALTER TABLE lessons ADD CONSTRAINT ck_lessons_section
    CHECK (section IS NULL OR section IN ('reading', 'listening', 'speaking', 'writing'));

ALTER TABLE lessons ADD CONSTRAINT ck_lessons_cefr
    CHECK (cefr IS NULL OR cefr IN ('A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'));

-- A document row has every document field and a '<section>:<id>' key that fits lesson_activity_credits (V18).
ALTER TABLE lessons ADD CONSTRAINT ck_lessons_document_complete CHECK (
    (section IS NULL AND cefr IS NULL AND format IS NULL AND body_schema_version IS NULL
        AND body IS NULL AND body_sha256 IS NULL)
    OR (section IS NOT NULL AND cefr IS NOT NULL AND body_schema_version IS NOT NULL AND body_schema_version > 0
        AND body IS NOT NULL
        AND body_sha256 IS NOT NULL AND char_length(body_sha256) = 64
        AND char_length(content_key) BETWEEN 9 AND 96 AND content_key LIKE section || ':%')
);

-- At most one PUBLISHED version per document key. A partial unique index is not portable to H2, so published_key
-- mirrors content_key only while a document row is PUBLISHED; NULLs never collide. Legacy rows keep it NULL.
-- The explicit IS NOT NULL matters: NULL = content_key is UNKNOWN, and a CHECK treats UNKNOWN as satisfied.
ALTER TABLE lessons ADD CONSTRAINT ck_lessons_published_key CHECK (
    (section IS NULL AND published_key IS NULL)
    OR (section IS NOT NULL AND status = 'PUBLISHED' AND published_key IS NOT NULL AND published_key = content_key)
    OR (section IS NOT NULL AND status <> 'PUBLISHED' AND published_key IS NULL)
);
ALTER TABLE lessons ADD CONSTRAINT uq_lessons_published_key UNIQUE (published_key);

CREATE INDEX ix_lessons_section_status ON lessons (section, status, content_key);
