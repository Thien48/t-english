package com.tenglish.progress;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.ObjectMapper;
import com.tenglish.progress.service.LearningProgressService;
import com.tenglish.progress.service.ProgressConflictException;

@SpringBootTest
@ActiveProfiles("test")
class LearningProgressConcurrencyIntegrationTests {
    @Autowired private LearningProgressService progress;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private ObjectMapper mapper;

    private UUID userId;
    private UUID lessonId;

    @BeforeEach
    void fixtures() {
        userId = UUID.randomUUID();
        lessonId = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id, preferred_language, status, created_at, updated_at) "
                + "VALUES (?, 'en', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", userId);
        jdbc.update("INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at) "
                        + "VALUES (?, 'progress.concurrent', 1, 'PUBLISHED', '{\"schemaVersion\":1,\"stepKey\":\"start\"}', CURRENT_TIMESTAMP)",
                lessonId);
        jdbc.update("INSERT INTO lesson_translations (lesson_id, locale, title, content) "
                + "VALUES (?, 'en', 'Concurrent lesson', 'Fixture')", lessonId);
    }

    @AfterEach
    void cleanup() {
        if (userId != null) jdbc.update("DELETE FROM learning_progress WHERE user_id = ?", userId);
        if (lessonId != null) {
            jdbc.update("DELETE FROM lesson_translations WHERE lesson_id = ?", lessonId);
            jdbc.update("DELETE FROM lessons WHERE id = ?", lessonId);
        }
        if (userId != null) jdbc.update("DELETE FROM users WHERE id = ?", userId);
    }

    @Test
    void concurrentInitialWritesCannotLoseAnUpdate() throws Exception {
        var ready = new CountDownLatch(2);
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> update(ready, start, 25));
            var second = executor.submit(() -> update(ready, start, 65));
            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            start.countDown();
            List<String> outcomes = List.of(first.get(10, TimeUnit.SECONDS), second.get(10, TimeUnit.SECONDS));
            assertThat(outcomes).containsExactlyInAnyOrder("saved", "conflict");
        }
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_progress WHERE user_id = ? AND lesson_id = ?",
                Integer.class, userId, lessonId)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT version FROM learning_progress WHERE user_id = ? AND lesson_id = ?",
                Long.class, userId, lessonId)).isEqualTo(1L);
    }

    private String update(CountDownLatch ready, CountDownLatch start, int percentage) throws Exception {
        ready.countDown();
        assertThat(start.await(5, TimeUnit.SECONDS)).isTrue();
        String body = "{\"expectedVersion\":0,\"percentage\":" + percentage
                + ",\"resumePosition\":{\"schemaVersion\":1,\"stepKey\":\"start\",\"itemIndex\":0}}";
        try {
            progress.update(userId, lessonId.toString(), mapper.readTree(body));
            return "saved";
        } catch (ProgressConflictException conflict) {
            assertThat(conflict.getCurrentVersion()).isEqualTo(1);
            return "conflict";
        }
    }
}
