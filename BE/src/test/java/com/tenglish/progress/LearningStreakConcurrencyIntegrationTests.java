package com.tenglish.progress;

import static org.assertj.core.api.Assertions.assertThat;

import com.tenglish.progress.service.LearningStreakService;
import java.time.Instant;
import java.util.List;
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

@SpringBootTest
@ActiveProfiles("test")
class LearningStreakConcurrencyIntegrationTests {
    @Autowired LearningStreakService streaks;
    @Autowired JdbcTemplate jdbc;
    UUID user;

    @BeforeEach
    void fixture() {
        user = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id,preferred_language,timezone,status,created_at,updated_at) "
                + "VALUES (?,'en','UTC','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)", user);
    }

    @AfterEach
    void cleanup() {
        jdbc.update("DELETE FROM users WHERE id=?", user);
    }

    @Test
    void concurrentSameDayAndConsecutiveEventsAreSerializedAndCreditedOnce() throws Exception {
        var instants = List.of(Instant.parse("2026-06-01T12:00:00Z"),
                Instant.parse("2026-06-01T12:00:00Z"), Instant.parse("2026-06-02T12:00:00Z"));
        var ready = new CountDownLatch(instants.size());
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(instants.size())) {
            var futures = instants.stream().map(instant -> executor.submit(() -> {
                ready.countDown();
                start.await();
                streaks.qualify(user, instant);
                return null;
            })).toList();
            ready.await();
            start.countDown();
            for (var future : futures) future.get();
        }

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=?", Integer.class, user))
                .isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT COUNT(DISTINCT learning_date) FROM learning_activity_days WHERE user_id=?",
                Integer.class, user)).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT current_streak FROM learning_streaks WHERE user_id=?", Integer.class, user))
                .isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT longest_streak FROM learning_streaks WHERE user_id=?", Integer.class, user))
                .isEqualTo(2);
    }
}
