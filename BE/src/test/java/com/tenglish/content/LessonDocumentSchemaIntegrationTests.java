package com.tenglish.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

/** CONTENT-003 (V20): database rules for versioned four-skill lesson documents. Runs on H2 and on PostgreSQL 17. */
@SpringBootTest
@ActiveProfiles("test")
class LessonDocumentSchemaIntegrationTests {
    private static final String RESUME = "{\"schemaVersion\":1,\"stepKeys\":[\"read\",\"questions\"],\"itemCount\":3}";
    private static final String SHA = "a".repeat(64);
    private static final String PREFIX = "reading:v20-test-";

    @Autowired private JdbcTemplate jdbc;
    private String json;

    @BeforeEach
    void dialect() {
        json = jdbc.execute((ConnectionCallback<String>) connection ->
                "H2".equalsIgnoreCase(connection.getMetaData().getDatabaseProductName()) ? "? FORMAT JSON" : "CAST(? AS JSONB)");
        cleanup();
    }

    @AfterEach
    void cleanup() {
        jdbc.update("DELETE FROM lessons WHERE content_key LIKE 'reading:v20-test-%' OR content_key LIKE 'listening:v20-test-%'"
                + " OR content_key LIKE 'v20.legacy.%'");
    }

    private UUID document(String key, int version, String status, String section, String cefr, String body, String sha,
            String publishedKey) {
        UUID id = UUID.randomUUID();
        String publishedAt = "DRAFT".equals(status) ? "NULL" : "CURRENT_TIMESTAMP";
        String archivedAt = "ARCHIVED".equals(status) ? "CURRENT_TIMESTAMP" : "NULL";
        jdbc.update("INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at, archived_at, section, cefr,"
                + " format, body_schema_version, body, body_sha256, published_key) VALUES (?, ?, ?, ?, ?, " + publishedAt + ", "
                + archivedAt + ", ?, ?, 'story', 1, " + json + ", ?, ?)",
                id, key, version, status, RESUME, section, cefr, body, sha, publishedKey);
        return id;
    }

    private UUID published(String key, int version) {
        return document(key, version, "PUBLISHED", "reading", "A2", "{\"title\":\"A day out\"}", SHA, key);
    }

    @Test
    void acceptsACompletePublishedDocumentAndKeepsTheBody() {
        UUID id = published(PREFIX + "complete", 1);
        assertThat(jdbc.queryForObject("SELECT section || '|' || cefr || '|' || body_schema_version || '|' || published_key"
                + " FROM lessons WHERE id = ?", String.class, id)).isEqualTo("reading|A2|1|" + PREFIX + "complete");
        assertThat(jdbc.queryForObject("SELECT body FROM lessons WHERE id = ?", String.class, id)).contains("A day out");
    }

    @Test
    void rejectsIncompleteOrMalformedDocuments() {
        String key = PREFIX + "bad";
        // Missing body.
        assertThatThrownBy(() -> document(key, 1, "DRAFT", "reading", "A2", null, SHA, null))
                .isInstanceOf(DataIntegrityViolationException.class);
        // Key prefix does not match the section.
        assertThatThrownBy(() -> document(key, 1, "DRAFT", "listening", "A2", "{}", SHA, null))
                .isInstanceOf(DataIntegrityViolationException.class);
        // Unknown section and CEFR level.
        assertThatThrownBy(() -> document("grammar:v20-test-x", 1, "DRAFT", "grammar", "A2", "{}", SHA, null))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThatThrownBy(() -> document(key, 1, "DRAFT", "reading", "D1", "{}", SHA, null))
                .isInstanceOf(DataIntegrityViolationException.class);
        // Hash is not 64 characters.
        assertThatThrownBy(() -> document(key, 1, "DRAFT", "reading", "A2", "{}", "abc", null))
                .isInstanceOf(DataIntegrityViolationException.class);
        // Key longer than lesson_activity_credits.lesson_key (96).
        assertThatThrownBy(() -> document(PREFIX + "x".repeat(80), 1, "DRAFT", "reading", "A2", "{}", SHA, null))
                .isInstanceOf(DataIntegrityViolationException.class);
        // Missing body schema version (NULL must not slip through the CHECK as UNKNOWN).
        assertThatThrownBy(() -> jdbc.update("INSERT INTO lessons (id, content_key, version, status, resume_schema, section, cefr,"
                + " body, body_sha256) VALUES (?, ?, 1, 'DRAFT', ?, 'reading', 'A2', " + json + ", ?)",
                UUID.randomUUID(), key, RESUME, "{}", SHA)).isInstanceOf(DataIntegrityViolationException.class);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM lessons WHERE content_key LIKE '%v20-test-%'", Integer.class)).isZero();
    }

    @Test
    void publishedKeyMustMirrorTheContentKeyOnlyWhilePublished() {
        assertThatThrownBy(() -> document(PREFIX + "nokey", 1, "PUBLISHED", "reading", "A2", "{}", SHA, null))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThatThrownBy(() -> document(PREFIX + "wrongkey", 1, "PUBLISHED", "reading", "A2", "{}", SHA, PREFIX + "other"))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThatThrownBy(() -> document(PREFIX + "draftkey", 1, "DRAFT", "reading", "A2", "{}", SHA, PREFIX + "draftkey"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void allowsOnlyOnePublishedVersionPerKey() {
        String key = PREFIX + "twice";
        published(key, 1);
        assertThatThrownBy(() -> published(key, 2)).isInstanceOf(DataIntegrityViolationException.class);
        // The same version twice is still rejected by the V6 key/version constraint.
        assertThatThrownBy(() -> document(key, 1, "DRAFT", "reading", "A2", "{}", SHA, null))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void archivingTheOldVersionLetsANewVersionPublish() {
        String key = PREFIX + "versions";
        UUID first = published(key, 1);
        UUID second = document(key, 2, "DRAFT", "reading", "A2", "{\"title\":\"v2\"}", "b".repeat(64), null);
        jdbc.update("UPDATE lessons SET status = 'ARCHIVED', archived_at = CURRENT_TIMESTAMP, published_key = NULL WHERE id = ?", first);
        jdbc.update("UPDATE lessons SET status = 'PUBLISHED', published_at = CURRENT_TIMESTAMP, published_key = content_key WHERE id = ?",
                second);
        assertThat(jdbc.queryForObject("SELECT version FROM lessons WHERE published_key = ?", Integer.class, key)).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT status FROM lessons WHERE id = ?", String.class, first)).isEqualTo("ARCHIVED");
    }

    @Test
    void legacyRowsWithoutADocumentStillWork() {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at)"
                + " VALUES (?, ?, 1, 'PUBLISHED', '{\"schemaVersion\":1,\"stepKey\":\"start\"}', CURRENT_TIMESTAMP)", id, "v20.legacy." + id);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM lessons WHERE id = ? AND section IS NULL AND published_key IS NULL",
                Integer.class, id)).isEqualTo(1);
        // A legacy row cannot claim a published key or carry half a document.
        assertThatThrownBy(() -> jdbc.update("UPDATE lessons SET published_key = content_key WHERE id = ?", id))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThatThrownBy(() -> jdbc.update("UPDATE lessons SET cefr = 'A1' WHERE id = ?", id))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
