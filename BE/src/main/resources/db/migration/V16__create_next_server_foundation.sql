CREATE TABLE next_sessions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_digest CHAR(64) NOT NULL UNIQUE,
    authenticated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_seen_at TIMESTAMP WITH TIME ZONE NOT NULL,
    idle_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    absolute_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT ck_next_session_expiry CHECK (idle_expires_at <= absolute_expires_at)
);
CREATE INDEX ix_next_sessions_user ON next_sessions(user_id, absolute_expires_at);
CREATE INDEX ix_next_sessions_idle ON next_sessions(idle_expires_at);

CREATE TABLE next_oidc_transactions (
    id UUID PRIMARY KEY,
    browser_digest CHAR(64) NOT NULL,
    state_digest CHAR(64) NOT NULL UNIQUE,
    nonce_digest CHAR(64) NOT NULL,
    pkce_verifier_ciphertext BYTEA NOT NULL,
    intent VARCHAR(32) NOT NULL CHECK (intent IN ('login', 'deletion_reauth')),
    expected_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    return_path VARCHAR(256) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT ck_next_oidc_intent CHECK (
        (intent = 'login' AND expected_user_id IS NULL) OR
        (intent = 'deletion_reauth' AND expected_user_id IS NOT NULL)
    )
);
CREATE INDEX ix_next_oidc_expiry ON next_oidc_transactions(expires_at);
CREATE INDEX ix_next_oidc_browser ON next_oidc_transactions(browser_digest, expires_at);

CREATE TABLE next_rate_windows (
    scope VARCHAR(48) NOT NULL,
    bucket_digest CHAR(64) NOT NULL,
    window_start TIMESTAMP WITH TIME ZONE NOT NULL,
    request_count INTEGER NOT NULL CHECK (request_count >= 0),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    PRIMARY KEY (scope, bucket_digest, window_start)
);
CREATE INDEX ix_next_rate_expiry ON next_rate_windows(expires_at);

CREATE TABLE next_provider_leases (
    scope VARCHAR(48) NOT NULL,
    lease_id UUID PRIMARY KEY,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX ix_next_leases_scope ON next_provider_leases(scope, expires_at);
