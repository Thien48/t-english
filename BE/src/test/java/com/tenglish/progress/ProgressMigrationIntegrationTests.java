package com.tenglish.progress;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
class ProgressMigrationIntegrationTests {
    @Autowired private JdbcTemplate jdbc;

    @Test
    @Transactional
    void createsEmptyProgressTableAndPreservesTheContentAndIpaFoundations() {
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM ipa_sounds", Integer.class)).isEqualTo(6);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_progress", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM flyway_schema_history WHERE version='7' AND success",
                Integer.class)).isEqualTo(1);
    }

    @Test
    @Transactional
    void createsEmptyStreakTablesAndCascadesOnlyOwnedRows() {
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_activity_days", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_streaks", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM flyway_schema_history WHERE version='9' AND success",
                Integer.class)).isEqualTo(1);

        UUID owner = UUID.randomUUID();
        UUID other = UUID.randomUUID();
        UUID period = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id, preferred_language, timezone, status, created_at, updated_at) "
                + "VALUES (?, 'en', 'UTC', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", owner);
        jdbc.update("INSERT INTO users (id, preferred_language, timezone, status, created_at, updated_at) "
                + "VALUES (?, 'en', 'UTC', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", other);
        jdbc.update("INSERT INTO learning_activity_days "
                        + "(user_id,learning_date,streak_period_id,effective_timezone,first_qualified_at) "
                        + "VALUES (?,DATE '2026-10-23',?,'UTC',CURRENT_TIMESTAMP)", owner, period);
        jdbc.update("INSERT INTO learning_streaks "
                        + "(user_id,current_streak,longest_streak,last_learning_date,current_period_id,streak_timezone,version) "
                        + "VALUES (?,1,1,DATE '2026-10-23',?,'UTC',1)", owner, period);

        jdbc.update("DELETE FROM users WHERE id=?", owner);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_activity_days WHERE user_id=?", Integer.class, owner))
                .isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_streaks WHERE user_id=?", Integer.class, owner))
                .isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id=?", Integer.class, other)).isEqualTo(1);
        jdbc.update("DELETE FROM users WHERE id=?", other);
    }

    @Test
    void enforcesOwnerLessonUniquenessAndCompletionInvariants() {
        UUID user = UUID.randomUUID();
        UUID lesson = UUID.randomUUID();
        try {
            jdbc.update("INSERT INTO users (id, preferred_language, status, created_at, updated_at) "
                    + "VALUES (?, 'en', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", user);
            jdbc.update("INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at) "
                            + "VALUES (?, 'progress.migration', 1, 'PUBLISHED', '{\"schemaVersion\":1,\"stepKey\":\"start\"}', CURRENT_TIMESTAMP)",
                    lesson);

            insertProgress(user, lesson, "in_progress", 50, "NULL", null);
            Throwable duplicate = catchThrowable(() -> insertProgress(user, lesson, "in_progress", 40, "NULL", null));
            assertThat(duplicate).isNotNull();
            Throwable invalidCompletion = catchThrowable(
                    () -> insertProgress(user, lesson, "completed", 99, "NULL", "CURRENT_TIMESTAMP"));
            assertThat(invalidCompletion).isNotNull();
            Throwable missingLesson = catchThrowable(() -> insertProgress(UUID.randomUUID(), UUID.randomUUID(),
                    "in_progress", 10, "NULL", null));
            assertThat(missingLesson).isNotNull();
            assertThat(jdbc.queryForObject("SELECT percentage FROM learning_progress WHERE user_id=? AND lesson_id=?",
                    Integer.class, user, lesson)).isEqualTo(50);
        } finally {
            jdbc.update("DELETE FROM users WHERE id = ?", user);
            jdbc.update("DELETE FROM lessons WHERE id = ?", lesson);
        }
    }

    @Test
    @Transactional
    void userDeletionCascadesOnlyThatUsersProgress() {
        UUID user = UUID.randomUUID();
        UUID lesson = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id, preferred_language, status, created_at, updated_at) "
                + "VALUES (?, 'en', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", user);
        jdbc.update("INSERT INTO lessons (id, content_key, version, status, resume_schema, published_at) "
                        + "VALUES (?, 'progress.cascade', 1, 'PUBLISHED', '{\"schemaVersion\":1,\"stepKey\":\"start\"}', CURRENT_TIMESTAMP)",
                lesson);
        insertProgress(user, lesson, "in_progress", 30, "NULL", null);
        jdbc.update("DELETE FROM users WHERE id = ?", user);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM learning_progress WHERE user_id=?", Integer.class, user))
                .isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM lessons WHERE id=?", Integer.class, lesson)).isEqualTo(1);
    }

    private void insertProgress(UUID user, UUID lesson, String status, int percentage, String position, String completedAt) {
        jdbc.update("INSERT INTO learning_progress (id,user_id,lesson_id,status,percentage,resume_position,version,"
                        + "last_accessed_at,completed_at) VALUES (?,?,?,?,?,CAST(? AS JSONB),1,CURRENT_TIMESTAMP,"
                        + (completedAt == null ? "NULL" : completedAt) + ")",
                UUID.randomUUID(), user, lesson, status, percentage, "NULL".equals(position) ? null : position);
    }
}
