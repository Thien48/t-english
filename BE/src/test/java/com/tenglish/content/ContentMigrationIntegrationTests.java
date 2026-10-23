package com.tenglish.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
class ContentMigrationIntegrationTests {
    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Test
    @Transactional
    void addsEmptyContentTablesAndKeepsExistingIpaSeedRows() {
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM ipa_sounds", Integer.class)).isEqualTo(6);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM lessons", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM exercises", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM vocabulary", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM flyway_schema_history WHERE version='6' AND success",
                Integer.class)).isEqualTo(1);
    }

    @Test
    @Transactional
    void enforcesVersionTranslationExerciseAndAudioRightsBoundaries() {
        UUID lesson = UUID.randomUUID();
        UUID exercise = UUID.randomUUID();
        UUID word = UUID.randomUUID();
        insertLesson(lesson, "lesson.short-i", 1, "DRAFT", null, null);
        jdbc.update("INSERT INTO lesson_translations (lesson_id, locale, title, content) VALUES (?, 'en', 'Short i', 'Practice')",
                lesson);
        jdbc.update("INSERT INTO lesson_translations (lesson_id, locale, title, content) VALUES (?, 'vi', 'Âm i ngắn', 'Luyện tập')",
                lesson);

        expectConstraintFailure(() -> jdbc.update("INSERT INTO lesson_translations (lesson_id, locale, title, content) "
                + "VALUES (?, 'es', '   ', 'Contenido')", lesson));
        expectConstraintFailure(() -> insertLesson(UUID.randomUUID(), "lesson.short-i", 1, "DRAFT", null, null));

        jdbc.update("INSERT INTO exercises (id, lesson_id, content_key, version, kind, status, answer_schema, grading_schema) "
                        + "VALUES (?, ?, 'identify', 1, 'CHOICE', 'DRAFT', ?, ?)",
                exercise, lesson, "{\"schemaVersion\":1}", "{\"schemaVersion\":1}");
        expectConstraintFailure(() -> jdbc.update("INSERT INTO exercises (id, lesson_id, content_key, version, kind, status, answer_schema, grading_schema) "
                + "VALUES (?, ?, 'identify', 1, 'CHOICE', 'DRAFT', '{}', '{}')", UUID.randomUUID(), lesson));
        expectConstraintFailure(() -> jdbc.update("INSERT INTO exercises (id, lesson_id, content_key, version, kind, status, answer_schema, grading_schema) "
                + "VALUES (?, ?, 'orphan', 1, 'CHOICE', 'DRAFT', '{}', '{}')", UUID.randomUUID(), UUID.randomUUID()));
        expectConstraintFailure(() -> jdbc.update("INSERT INTO exercise_translations (exercise_id, locale, prompt) "
                + "VALUES (?, 'fr', 'Question')", exercise));
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM exercises WHERE lesson_id=?", Integer.class, lesson))
                .isEqualTo(1);

        jdbc.update("INSERT INTO vocabulary (id, content_key, sense_key, version, headword, status) "
                        + "VALUES (?, 'word.sit', 'verb.rest', 1, 'sit', 'DRAFT')", word);
        jdbc.update("INSERT INTO vocabulary_translations (vocabulary_id, locale, definition, examples) "
                        + "VALUES (?, 'en', 'to rest', 'Please sit.')", word);
        expectConstraintFailure(() -> jdbc.update("INSERT INTO vocabulary (id, content_key, sense_key, version, headword, "
                + "status, reference_audio_url) VALUES (?, 'word.audio', 'noun.sample', 1, 'sample', 'DRAFT', "
                + "'https://audio.example/sample.mp3')", UUID.randomUUID()));
        jdbc.update("INSERT INTO vocabulary (id, content_key, sense_key, version, headword, status, reference_audio_url, "
                        + "reference_audio_source, reference_audio_license, reference_audio_attribution, "
                        + "reference_audio_rights_reviewed_at) VALUES (?, 'word.audio', 'noun.sample', 1, 'sample', 'DRAFT', "
                        + "'https://audio.example/sample.mp3', 'Fixture publisher', 'CC BY 4.0', 'Fixture attribution', CURRENT_TIMESTAMP)",
                UUID.randomUUID());
    }

    @Test
    @Transactional
    void exactVersionsRemainReferencedAndArchiveWithoutChangingKeys() {
        UUID lessonV1 = UUID.randomUUID();
        insertLesson(lessonV1, "lesson.versioned", 1, "DRAFT", null, null);
        UUID lessonV2 = UUID.randomUUID();
        insertLesson(lessonV2, "lesson.versioned", 2, "PUBLISHED",
                java.sql.Timestamp.from(java.time.Instant.now()), null);
        UUID exercise = UUID.randomUUID();
        jdbc.update("INSERT INTO exercises (id, lesson_id, content_key, version, kind, status, answer_schema, grading_schema) "
                        + "VALUES (?, ?, 'exercise', 1, 'SHORT_TEXT', 'DRAFT', '{}', '{}')", exercise, lessonV1);

        expectConstraintFailure(() -> jdbc.update("DELETE FROM lessons WHERE id=?", lessonV1));
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM exercises WHERE id=? AND lesson_id=?", Integer.class,
                exercise, lessonV1)).isEqualTo(1);
        jdbc.update("UPDATE lessons SET status='ARCHIVED', archived_at=CURRENT_TIMESTAMP WHERE id=?", lessonV2);
        assertThat(jdbc.queryForObject("SELECT content_key || ':' || version || ':' || status FROM lessons WHERE id=?",
                String.class, lessonV2)).isEqualTo("lesson.versioned:2:ARCHIVED");
    }

    private void insertLesson(UUID id, String key, int version, String status,
            java.sql.Timestamp publishedAt, java.sql.Timestamp archivedAt) {
        jdbc.update("INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at, archived_at) "
                        + "VALUES (?, ?, ?, ?, '{\"schemaVersion\":1,\"stepKey\":\"start\"}', ?, ?)",
                id, key, version, status, publishedAt, archivedAt);
    }

    private void expectConstraintFailure(Runnable operation) {
        var nested = new TransactionTemplate(transactionManager);
        nested.setPropagationBehavior(TransactionDefinition.PROPAGATION_NESTED);
        Throwable failure = catchThrowable(() -> nested.execute(status -> {
            operation.run();
            return null;
        }));
        assertThat(failure).isInstanceOf(RuntimeException.class);
    }
}
