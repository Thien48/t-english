CREATE TABLE users (
    id UUID NOT NULL,
    contact_email VARCHAR(320),
    display_name VARCHAR(200),
    avatar_url VARCHAR(2048),
    preferred_language VARCHAR(2) NOT NULL DEFAULT 'vi',
    timezone VARCHAR(100),
    status VARCHAR(16) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT ck_users_preferred_language CHECK (preferred_language IN ('en', 'vi', 'es')),
    CONSTRAINT ck_users_timezone_nonblank CHECK (timezone IS NULL OR CHAR_LENGTH(TRIM(timezone)) > 0),
    CONSTRAINT ck_users_status CHECK (status IN ('active', 'deleting', 'disabled')),
    CONSTRAINT ck_users_timestamps CHECK (updated_at >= created_at)
);

CREATE TABLE user_identities (
    id UUID NOT NULL,
    user_id UUID NOT NULL,
    provider VARCHAR(32) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    provider_subject VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_user_identities PRIMARY KEY (id),
    CONSTRAINT fk_user_identities_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_identities_external UNIQUE (provider, issuer, provider_subject),
    CONSTRAINT uq_user_identities_user_provider UNIQUE (user_id, provider),
    CONSTRAINT ck_user_identities_provider_nonblank CHECK (CHAR_LENGTH(TRIM(provider)) > 0),
    CONSTRAINT ck_user_identities_issuer_nonblank CHECK (CHAR_LENGTH(TRIM(issuer)) > 0),
    CONSTRAINT ck_user_identities_subject_nonblank CHECK (CHAR_LENGTH(TRIM(provider_subject)) > 0)
);
