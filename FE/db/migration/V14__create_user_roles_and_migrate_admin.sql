CREATE TABLE user_roles (
    user_id UUID NOT NULL,
    role VARCHAR(32) NOT NULL,
    granted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    granted_by_user_id UUID,
    CONSTRAINT pk_user_roles PRIMARY KEY (user_id, role),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_grantor FOREIGN KEY (granted_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT ck_user_roles_role CHECK (role IN ('USER', 'ADMIN'))
);

CREATE INDEX ix_user_roles_role_user ON user_roles (role, user_id);
CREATE INDEX ix_user_roles_grantor ON user_roles (granted_by_user_id);

CREATE TABLE authorization_lock (
    id SMALLINT NOT NULL,
    CONSTRAINT pk_authorization_lock PRIMARY KEY (id),
    CONSTRAINT ck_authorization_lock_singleton CHECK (id = 1)
);
INSERT INTO authorization_lock (id) VALUES (1);

CREATE TABLE admin_role_migration_guard (
    valid SMALLINT NOT NULL,
    CONSTRAINT ck_admin_role_migration_guard CHECK (valid = 1)
);

INSERT INTO admin_role_migration_guard (valid)
SELECT 0
FROM admin_accounts admin
WHERE NOT EXISTS (
    SELECT 1 FROM user_identities identity
    WHERE identity.provider = admin.provider
      AND identity.issuer = admin.issuer
      AND identity.provider_subject = admin.provider_subject
)
AND EXISTS (SELECT 1 FROM users existing_user WHERE existing_user.id = admin.id);

INSERT INTO users (id, contact_email, display_name, avatar_url, preferred_language, timezone,
        status, created_at, updated_at)
SELECT admin.id, admin.contact_email, admin.display_name, NULL, 'vi', NULL,
       admin.status, admin.created_at, admin.updated_at
FROM admin_accounts admin
WHERE NOT EXISTS (
    SELECT 1 FROM user_identities identity
    WHERE identity.provider = admin.provider
      AND identity.issuer = admin.issuer
      AND identity.provider_subject = admin.provider_subject
)
AND NOT EXISTS (SELECT 1 FROM users existing_user WHERE existing_user.id = admin.id);

INSERT INTO user_identities (id, user_id, provider, issuer, provider_subject, created_at)
SELECT admin.id, admin.id, admin.provider, admin.issuer, admin.provider_subject, admin.created_at
FROM admin_accounts admin
WHERE NOT EXISTS (
    SELECT 1 FROM user_identities identity
    WHERE identity.provider = admin.provider
      AND identity.issuer = admin.issuer
      AND identity.provider_subject = admin.provider_subject
);

INSERT INTO user_roles (user_id, role, granted_at, granted_by_user_id)
SELECT user_account.id, 'USER', CURRENT_TIMESTAMP, NULL
FROM users user_account;

INSERT INTO user_roles (user_id, role, granted_at, granted_by_user_id)
SELECT identity.user_id, 'ADMIN', CURRENT_TIMESTAMP, NULL
FROM admin_accounts admin
JOIN user_identities identity
  ON identity.provider = admin.provider
 AND identity.issuer = admin.issuer
 AND identity.provider_subject = admin.provider_subject
WHERE admin.status = 'active';

DROP TABLE admin_role_migration_guard;
