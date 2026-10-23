package com.tenglish.progress;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.tenglish.progress.service.ExerciseAttemptService;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@ActiveProfiles("test")
class ExerciseAttemptConcurrencyIntegrationTests {
    @Autowired ExerciseAttemptService attempts;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper mapper;
    UUID user;
    UUID lesson;
    UUID exercise;

    @BeforeEach
    void fixtures() {
        user = UUID.randomUUID(); lesson = UUID.randomUUID(); exercise = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id,preferred_language,status,created_at,updated_at) VALUES (?,'en','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)", user);
        jdbc.update("INSERT INTO lessons (id,content_key,version,status,resume_schema,published_at) VALUES (?,'concurrent.lesson',1,'PUBLISHED','{\"schemaVersion\":1,\"stepKey\":\"start\"}',CURRENT_TIMESTAMP)", lesson);
        jdbc.update("INSERT INTO exercises (id,lesson_id,content_key,version,kind,status,answer_schema,grading_schema,published_at) "
                + "VALUES (?,?,'concurrent.exercise',1,'CHOICE','PUBLISHED','{\"schemaVersion\":1,\"type\":\"CHOICE\"}',"
                + "'{\"schemaVersion\":1,\"mode\":\"EXACT_CHOICE\",\"acceptedAnswers\":[\"a\"]}',CURRENT_TIMESTAMP)", exercise, lesson);
    }

    @AfterEach
    void cleanup() {
        jdbc.update("DELETE FROM exercise_attempts WHERE user_id=?", user);
        jdbc.update("DELETE FROM learning_progress WHERE user_id=?", user);
        jdbc.update("DELETE FROM exercises WHERE id=?", exercise);
        jdbc.update("DELETE FROM lessons WHERE id=?", lesson);
        jdbc.update("DELETE FROM users WHERE id=?", user);
    }

    @Test
    void concurrentIdenticalRetriesCreateOneAttemptAndOneProgressRow() throws Exception {
        var request = mapper.readTree("{\"exerciseId\":\"" + exercise
                + "\",\"answer\":{\"schemaVersion\":1,\"type\":\"CHOICE\",\"choiceId\":\"a\",\"text\":null}}");
        var ready = new CountDownLatch(2);
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> { ready.countDown(); start.await(); return attempts.submit(user, "same", request).id(); });
            var second = executor.submit(() -> { ready.countDown(); start.await(); return attempts.submit(user, "same", request).id(); });
            ready.await(); start.countDown();
            assertThat(first.get()).isEqualTo(second.get());
        }
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM exercise_attempts WHERE user_id=?", Integer.class, user)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_progress WHERE user_id=?", Integer.class, user)).isEqualTo(1);
    }

    @Test
    void progressFailureRollsBackTheAttempt() throws Exception {
        jdbc.update("INSERT INTO learning_progress (id,user_id,lesson_id,status,percentage,resume_position,version,last_accessed_at) "
                + "VALUES (?,?,?,'in_progress',1,NULL,?,CURRENT_TIMESTAMP)", UUID.randomUUID(), user, lesson, Long.MAX_VALUE);
        var request = mapper.readTree("{\"exerciseId\":\"" + exercise
                + "\",\"answer\":{\"schemaVersion\":1,\"type\":\"CHOICE\",\"choiceId\":\"a\",\"text\":null}}");

        assertThatThrownBy(() -> attempts.submit(user, "rollback", request)).isInstanceOf(RuntimeException.class);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM exercise_attempts WHERE user_id=?", Integer.class, user)).isZero();
        assertThat(jdbc.queryForObject("SELECT version FROM learning_progress WHERE user_id=? AND lesson_id=?",
                Long.class, user, lesson)).isEqualTo(Long.MAX_VALUE);
    }
}
