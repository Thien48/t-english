package com.tenglish.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.DriverManager;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.FlywayException;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;

class PostgresMigrationVerificationTests {
    private static final String USERNAME = System.getenv("TEST_DB_USERNAME");
    private static final String PASSWORD = System.getenv("TEST_DB_PASSWORD");

    @Test
    void upgradesV1ThroughV13ToV14WithoutChangingExistingData() throws Exception {
        String url = requiredPostgresUrl("UPGRADE_DB_URL");
        String schema = "content_upgrade_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema).defaultSchema(schema)
                .target("13").load().migrate();
        List<String> ipaBefore = ipaRows(url, schema);

        var flyway = Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema)
                .defaultSchema(schema).target("14").load();
        assertThat(flyway.migrate().migrationsExecuted).isEqualTo(1);
        flyway.validate();
        assertThat(flyway.migrate().migrationsExecuted).isZero();

        assertThat(ipaRows(url, schema)).containsExactlyElementsOf(ipaBefore);
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD);
                var statement = connection.createStatement()) {
            connection.setSchema(schema);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM users")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM user_identities")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM lessons")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM exercises")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM vocabulary")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM learning_progress")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM exercise_attempts")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM learning_activity_days")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM learning_streaks")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM saved_vocabulary")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM admin_accounts")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM information_schema.tables "
                    + "WHERE table_schema='" + schema + "' AND table_name IN ('spring_session','spring_session_attributes')"))
                    .isEqualTo(2);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM flyway_schema_history "
                    + "WHERE success AND version IS NOT NULL")).isEqualTo(14);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM authorization_lock WHERE id=1")).isEqualTo(1);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM user_roles")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM pg_constraint c "
                    + "JOIN pg_namespace n ON n.oid=c.connamespace "
                    + "WHERE n.nspname='" + schema + "' AND c.conname IN "
                    + "('pk_learning_activity_days','fk_learning_activity_days_user',"
                    + "'ck_learning_activity_days_timezone','pk_learning_streaks','fk_learning_streaks_user',"
                    + "'ck_learning_streaks_counts','ck_learning_streaks_timezone','ck_learning_streaks_version')"))
                    .isEqualTo(8);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM pg_attribute a "
                    + "JOIN pg_class t ON t.oid=a.attrelid JOIN pg_collation c ON c.oid=a.attcollation "
                    + "WHERE t.relname='user_identities' AND a.attname IN ('provider','issuer','provider_subject') "
                    + "AND t.relnamespace=(SELECT oid FROM pg_namespace WHERE nspname='" + schema + "') "
                    + "AND NOT c.collisdeterministic")).isZero();
        }
    }

    @Test
    void v11BackfillsOnlyPendingDeletionRowsAndAddsPurgeIndex() throws Exception {
        String url = requiredPostgresUrl("UPGRADE_DB_URL");
        String schema = "deletion_upgrade_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema).defaultSchema(schema)
                .target("10").load().migrate();
        UUID active = UUID.randomUUID();
        UUID deleting = UUID.randomUUID();
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD);
                var statement = connection.createStatement()) {
            connection.setSchema(schema);
            statement.executeUpdate("INSERT INTO users (id,preferred_language,status,created_at,updated_at) VALUES "
                    + "('" + active + "','en','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),"
                    + "('" + deleting + "','en','deleting',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
        }

        var flyway = Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema)
                .defaultSchema(schema).target("11").load();
        assertThat(flyway.migrate().migrationsExecuted).isEqualTo(1);
        flyway.validate();
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD);
                var statement = connection.createStatement()) {
            connection.setSchema(schema);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM users WHERE id='" + active
                    + "' AND deletion_requested_at IS NULL")).isEqualTo(1);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM users WHERE id='" + deleting
                    + "' AND deletion_requested_at IS NOT NULL")).isEqualTo(1);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM pg_indexes WHERE schemaname='" + schema
                    + "' AND indexname='ix_users_deletion_requested_at'")).isEqualTo(1);
        }
    }

    @Test
    void v12PreservesExistingOwnerAndAddsEmptyCompletionTable() throws Exception {
        String url = requiredPostgresUrl("UPGRADE_DB_URL");
        String schema = "ipa_completion_" + UUID.randomUUID().toString().replace("-", "").substring(0,12);
        Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema).defaultSchema(schema).target("11").load().migrate();
        UUID owner = UUID.randomUUID();
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD); var statement = connection.createStatement()) {
            connection.setSchema(schema);
            statement.executeUpdate("INSERT INTO users (id,preferred_language,status,created_at,updated_at) VALUES ('"+owner+"','vi','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
        }
        var before = ipaRows(url,schema);
        var flyway = Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema).defaultSchema(schema).target("12").load();
        assertThat(flyway.migrate().migrationsExecuted).isEqualTo(1);
        flyway.validate();
        assertThat(flyway.migrate().migrationsExecuted).isZero();
        assertThat(ipaRows(url,schema)).containsExactlyElementsOf(before);
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD); var statement = connection.createStatement()) {
            connection.setSchema(schema);
            assertThat(singleInt(statement,"SELECT COUNT(*) FROM users WHERE id='"+owner+"' AND status='active'")).isEqualTo(1);
            assertThat(singleInt(statement,"SELECT COUNT(*) FROM ipa_completions")).isZero();
        }
    }

    @Test
    void v14BackfillsMandatoryRolesAndMigratesAdminByExactIdentity() throws Exception {
        String url = requiredPostgresUrl("UPGRADE_DB_URL");
        String schema = "admin002_upgrade_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema).defaultSchema(schema).target("13").load().migrate();
        UUID existingAdminOwner = UUID.randomUUID();
        UUID legacyAdminId = UUID.randomUUID();
        UUID learner = UUID.randomUUID();
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD); var statement = connection.createStatement()) {
            connection.setSchema(schema);
            statement.executeUpdate("INSERT INTO users (id,preferred_language,status,created_at,updated_at) VALUES "
                    + "('" + existingAdminOwner + "','en','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),"
                    + "('" + learner + "','vi','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
            statement.executeUpdate("INSERT INTO user_identities (id,user_id,provider,issuer,provider_subject,created_at) VALUES "
                    + "('" + UUID.randomUUID() + "','" + existingAdminOwner + "','google','https://accounts.google.com','exact-admin-subject',CURRENT_TIMESTAMP)");
            statement.executeUpdate("INSERT INTO admin_accounts (id,singleton_key,provider,issuer,provider_subject,status,created_at,updated_at) VALUES "
                    + "('" + legacyAdminId + "',1,'google','https://accounts.google.com','exact-admin-subject','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
        }
        Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema).defaultSchema(schema).load().migrate();
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD); var statement = connection.createStatement()) {
            connection.setSchema(schema);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM user_roles WHERE role='USER'")).isEqualTo(2);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM user_roles WHERE user_id='" + existingAdminOwner + "' AND role='ADMIN'")).isOne();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM users WHERE id='" + legacyAdminId + "'")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM admin_accounts")).isOne();
        }
    }

    @Test
    void v14RejectsLegacyAdminUuidCollisionTransactionally() throws Exception {
        String url = requiredPostgresUrl("UPGRADE_DB_URL");
        String schema = "admin002_collision_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema).defaultSchema(schema).target("13").load().migrate();
        UUID collision = UUID.randomUUID();
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD); var statement = connection.createStatement()) {
            connection.setSchema(schema);
            statement.executeUpdate("INSERT INTO users (id,preferred_language,status,created_at,updated_at) VALUES "
                    + "('" + collision + "','en','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
            statement.executeUpdate("INSERT INTO admin_accounts (id,singleton_key,provider,issuer,provider_subject,status,created_at,updated_at) VALUES "
                    + "('" + collision + "',1,'google','https://accounts.google.com','different-subject','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
        }
        var migration = Flyway.configure().dataSource(url, USERNAME, PASSWORD).schemas(schema).defaultSchema(schema).load();
        assertThatThrownBy(migration::migrate).isInstanceOf(FlywayException.class);
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD); var statement = connection.createStatement()) {
            connection.setSchema(schema);
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='" + schema
                    + "' AND table_name='user_roles'")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM flyway_schema_history WHERE version='14' AND success")).isZero();
        }
    }

    @Test
    void failedPostgresDdlMigrationRollsBackTransactionally() throws Exception {
        String url = requiredPostgresUrl("FAILURE_DB_URL");
        Flyway.configure().dataSource(url, USERNAME, PASSWORD).load().migrate();
        var failing = Flyway.configure().dataSource(url, USERNAME, PASSWORD)
                .locations("classpath:db/migration", "classpath:db/failure").load();

        assertThatThrownBy(failing::migrate).isInstanceOf(FlywayException.class);

        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD);
                var statement = connection.createStatement()) {
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM information_schema.tables "
                    + "WHERE table_schema='public' AND table_name='progress002_rollback_probe'")).isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM flyway_schema_history WHERE version='16'"))
                    .isZero();
            assertThat(singleInt(statement, "SELECT COUNT(*) FROM ipa_sounds")).isEqualTo(6);
        }
    }

    private String requiredPostgresUrl(String name) {
        String url = System.getenv(name);
        Assumptions.assumeTrue(url != null && url.startsWith("jdbc:postgresql://127.0.0.1:"),
                name + " is reserved for approved disposable PostgreSQL verification");
        return url;
    }

    private List<String> ipaRows(String url, String schema) throws Exception {
        var rows = new ArrayList<String>();
        try (var connection = DriverManager.getConnection(url, USERNAME, PASSWORD)) {
            connection.setSchema(schema);
            try (var statement = connection.createStatement();
                var result = statement.executeQuery("SELECT id, symbol, category, example_words, instruction_en, "
                        + "instruction_vi, instruction_es FROM ipa_sounds ORDER BY id")) {
                while (result.next()) {
                    rows.add(result.getLong(1) + "|" + result.getString(2) + "|" + result.getString(3) + "|"
                            + result.getString(4) + "|" + result.getString(5) + "|" + result.getString(6) + "|"
                            + result.getString(7));
                }
            }
        }
        return rows;
    }

    private int singleInt(java.sql.Statement statement, String sql) throws Exception {
        try (var result = statement.executeQuery(sql)) {
            result.next();
            return result.getInt(1);
        }
    }
}
