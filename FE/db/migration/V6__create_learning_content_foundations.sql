CREATE TABLE lessons (
    id UUID NOT NULL,
    content_key VARCHAR(120) NOT NULL,
    version INTEGER NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
    resume_schema TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP WITH TIME ZONE,
    archived_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT pk_lessons PRIMARY KEY (id),
    CONSTRAINT uq_lessons_content_version UNIQUE (content_key, version),
    CONSTRAINT ck_lessons_content_key_nonblank CHECK (length(trim(content_key)) > 0),
    CONSTRAINT ck_lessons_version_positive CHECK (version > 0),
    CONSTRAINT ck_lessons_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    CONSTRAINT ck_lessons_publication_state CHECK (
        (status = 'DRAFT' AND published_at IS NULL AND archived_at IS NULL)
        OR (status = 'PUBLISHED' AND published_at IS NOT NULL AND archived_at IS NULL)
        OR (status = 'ARCHIVED' AND published_at IS NOT NULL AND archived_at IS NOT NULL)
    ),
    CONSTRAINT ck_lessons_resume_schema_nonblank CHECK (length(trim(resume_schema)) > 0)
);

CREATE TABLE lesson_translations (
    lesson_id UUID NOT NULL,
    locale VARCHAR(2) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    CONSTRAINT pk_lesson_translations PRIMARY KEY (lesson_id, locale),
    CONSTRAINT fk_lesson_translations_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    CONSTRAINT ck_lesson_translations_locale CHECK (locale IN ('en', 'vi', 'es')),
    CONSTRAINT ck_lesson_translations_title_nonblank CHECK (length(trim(title)) > 0),
    CONSTRAINT ck_lesson_translations_content_nonblank CHECK (length(trim(content)) > 0)
);

CREATE TABLE exercises (
    id UUID NOT NULL,
    lesson_id UUID NOT NULL,
    content_key VARCHAR(120) NOT NULL,
    version INTEGER NOT NULL,
    kind VARCHAR(24) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
    answer_schema TEXT NOT NULL,
    grading_schema TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP WITH TIME ZONE,
    archived_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT pk_exercises PRIMARY KEY (id),
    CONSTRAINT uq_exercises_lesson_content_version UNIQUE (lesson_id, content_key, version),
    CONSTRAINT fk_exercises_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id),
    CONSTRAINT ck_exercises_content_key_nonblank CHECK (length(trim(content_key)) > 0),
    CONSTRAINT ck_exercises_version_positive CHECK (version > 0),
    CONSTRAINT ck_exercises_kind CHECK (kind IN ('CHOICE', 'SHORT_TEXT')),
    CONSTRAINT ck_exercises_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    CONSTRAINT ck_exercises_publication_state CHECK (
        (status = 'DRAFT' AND published_at IS NULL AND archived_at IS NULL)
        OR (status = 'PUBLISHED' AND published_at IS NOT NULL AND archived_at IS NULL)
        OR (status = 'ARCHIVED' AND published_at IS NOT NULL AND archived_at IS NOT NULL)
    ),
    CONSTRAINT ck_exercises_answer_schema_nonblank CHECK (length(trim(answer_schema)) > 0),
    CONSTRAINT ck_exercises_grading_schema_nonblank CHECK (length(trim(grading_schema)) > 0)
);

CREATE INDEX ix_exercises_lesson ON exercises (lesson_id);

CREATE TABLE exercise_translations (
    exercise_id UUID NOT NULL,
    locale VARCHAR(2) NOT NULL,
    prompt TEXT NOT NULL,
    CONSTRAINT pk_exercise_translations PRIMARY KEY (exercise_id, locale),
    CONSTRAINT fk_exercise_translations_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE,
    CONSTRAINT ck_exercise_translations_locale CHECK (locale IN ('en', 'vi', 'es')),
    CONSTRAINT ck_exercise_translations_prompt_nonblank CHECK (length(trim(prompt)) > 0)
);

CREATE TABLE vocabulary (
    id UUID NOT NULL,
    content_key VARCHAR(120) NOT NULL,
    sense_key VARCHAR(120) NOT NULL,
    version INTEGER NOT NULL,
    headword VARCHAR(200) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
    reference_audio_url VARCHAR(2048),
    reference_audio_source VARCHAR(200),
    reference_audio_license VARCHAR(200),
    reference_audio_attribution VARCHAR(1000),
    reference_audio_rights_reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP WITH TIME ZONE,
    archived_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT pk_vocabulary PRIMARY KEY (id),
    CONSTRAINT uq_vocabulary_content_version UNIQUE (content_key, version),
    CONSTRAINT ck_vocabulary_content_key_nonblank CHECK (length(trim(content_key)) > 0),
    CONSTRAINT ck_vocabulary_sense_key_nonblank CHECK (length(trim(sense_key)) > 0),
    CONSTRAINT ck_vocabulary_version_positive CHECK (version > 0),
    CONSTRAINT ck_vocabulary_headword_nonblank CHECK (length(trim(headword)) > 0),
    CONSTRAINT ck_vocabulary_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    CONSTRAINT ck_vocabulary_publication_state CHECK (
        (status = 'DRAFT' AND published_at IS NULL AND archived_at IS NULL)
        OR (status = 'PUBLISHED' AND published_at IS NOT NULL AND archived_at IS NULL)
        OR (status = 'ARCHIVED' AND published_at IS NOT NULL AND archived_at IS NOT NULL)
    ),
    CONSTRAINT ck_vocabulary_audio_rights_complete CHECK (
        (reference_audio_url IS NULL AND reference_audio_source IS NULL AND reference_audio_license IS NULL
            AND reference_audio_attribution IS NULL AND reference_audio_rights_reviewed_at IS NULL)
        OR (reference_audio_url IS NOT NULL AND reference_audio_source IS NOT NULL
            AND reference_audio_license IS NOT NULL AND reference_audio_attribution IS NOT NULL
            AND reference_audio_url LIKE 'https://%' AND length(trim(reference_audio_source)) > 0
            AND length(trim(reference_audio_license)) > 0 AND length(trim(reference_audio_attribution)) > 0
            AND reference_audio_rights_reviewed_at IS NOT NULL)
    )
);

CREATE TABLE vocabulary_translations (
    vocabulary_id UUID NOT NULL,
    locale VARCHAR(2) NOT NULL,
    definition TEXT NOT NULL,
    examples TEXT NOT NULL DEFAULT '',
    CONSTRAINT pk_vocabulary_translations PRIMARY KEY (vocabulary_id, locale),
    CONSTRAINT fk_vocabulary_translations_vocabulary FOREIGN KEY (vocabulary_id) REFERENCES vocabulary(id) ON DELETE CASCADE,
    CONSTRAINT ck_vocabulary_translations_locale CHECK (locale IN ('en', 'vi', 'es')),
    CONSTRAINT ck_vocabulary_translations_definition_nonblank CHECK (length(trim(definition)) > 0)
);
