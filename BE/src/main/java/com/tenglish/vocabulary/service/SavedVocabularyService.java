package com.tenglish.vocabulary.service;

import com.tenglish.vocabulary.api.SavedVocabularyPageResponse;
import com.tenglish.vocabulary.api.SavedVocabularyResponse;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Clock;
import java.util.ArrayList;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SavedVocabularyService {
    private static final Set<String> LOCALES = Set.of("en", "vi", "es");
    private final JdbcTemplate jdbc;
    private final Clock clock;
    private final boolean h2;

    public SavedVocabularyService(JdbcTemplate jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
        this.h2 = jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<Boolean>) connection ->
                "H2".equalsIgnoreCase(connection.getMetaData().getDatabaseProductName()));
    }

    @Transactional(readOnly = true)
    public SavedVocabularyPageResponse list(UUID userId, String locale, int page, int size) {
        validateLocale(locale);
        if (page < 0 || page > 100_000 || size < 1 || size > 100) {
            throw new SavedVocabularyValidationException("Page must be non-negative and size must be between 1 and 100.");
        }
        long offset = (long) page * size;
        var found = jdbc.query(selectSql(), this::map,
                locale, userId, size + 1, offset);
        boolean hasMore = found.size() > size;
        return new SavedVocabularyPageResponse(
                new ArrayList<>(found.subList(0, Math.min(found.size(), size))), page, size, hasMore);
    }

    @Transactional
    public boolean save(UUID userId, String vocabularyId) {
        UUID vocabulary = parseId(vocabularyId);
        lockActiveUser(userId);
        Integer published = jdbc.queryForObject(
                "SELECT COUNT(*) FROM vocabulary WHERE id = ? AND status IN ('PUBLISHED', 'ARCHIVED')",
                Integer.class, vocabulary);
        if (published == null || published == 0) throw new VocabularyNotFoundException();
        if (h2) {
            Integer existing = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM saved_vocabulary WHERE user_id = ? AND vocabulary_id = ?",
                    Integer.class, userId, vocabulary);
            if (existing != null && existing > 0) return false;
            return jdbc.update("""
                    MERGE INTO saved_vocabulary (id, user_id, vocabulary_id, created_at)
                    KEY (user_id, vocabulary_id) VALUES (?, ?, ?, ?)
                    """, UUID.randomUUID(), userId, vocabulary, Timestamp.from(clock.instant())) == 1;
        }
        return jdbc.update("""
                    INSERT INTO saved_vocabulary (id, user_id, vocabulary_id, created_at)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT (user_id, vocabulary_id) DO NOTHING
                    """, UUID.randomUUID(), userId, vocabulary, Timestamp.from(clock.instant())) == 1;
    }

    @Transactional
    public void remove(UUID userId, String vocabularyId) {
        UUID vocabulary = parseId(vocabularyId);
        lockActiveUser(userId);
        jdbc.update("DELETE FROM saved_vocabulary WHERE user_id = ? AND vocabulary_id = ?", userId, vocabulary);
    }

    private void lockActiveUser(UUID userId) {
        var states = jdbc.query("SELECT status FROM users WHERE id = ? FOR UPDATE",
                (result, row) -> result.getString(1), userId);
        if (states.isEmpty() || !"active".equals(states.getFirst())) throw new VocabularyNotFoundException();
    }

    private static String selectSql() {
        return """
                SELECT saved.id, saved.vocabulary_id, vocabulary.content_key, vocabulary.version,
                       vocabulary.headword,
                       COALESCE(requested.definition, english.definition, vocabulary.headword) AS definition,
                       COALESCE(requested.examples, english.examples, '') AS examples,
                       saved.created_at
                  FROM saved_vocabulary saved
                  JOIN vocabulary ON vocabulary.id = saved.vocabulary_id
                  LEFT JOIN vocabulary_translations requested
                    ON requested.vocabulary_id = vocabulary.id AND requested.locale = ?
                  LEFT JOIN vocabulary_translations english
                    ON english.vocabulary_id = vocabulary.id AND english.locale = 'en'
                 WHERE saved.user_id = ?
                 ORDER BY saved.created_at DESC, saved.id DESC
                 LIMIT ? OFFSET ?
                """;
    }

    private SavedVocabularyResponse map(ResultSet result, int row) throws SQLException {
        return new SavedVocabularyResponse(
                result.getObject("id", UUID.class), result.getObject("vocabulary_id", UUID.class),
                result.getString("content_key"), result.getInt("version"), result.getString("headword"),
                result.getString("definition"), result.getString("examples"),
                result.getTimestamp("created_at").toInstant());
    }

    private static UUID parseId(String id) {
        try {
            return UUID.fromString(id);
        } catch (RuntimeException invalid) {
            throw new SavedVocabularyValidationException("Vocabulary id must be a UUID.");
        }
    }

    private static void validateLocale(String locale) {
        if (!LOCALES.contains(locale)) {
            throw new SavedVocabularyValidationException("Locale must be en, vi, or es.");
        }
    }
}
