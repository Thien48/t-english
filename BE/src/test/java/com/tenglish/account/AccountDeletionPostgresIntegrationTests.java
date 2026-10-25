package com.tenglish.account;

import static org.assertj.core.api.Assertions.assertThat;

import com.tenglish.account.service.AccountDeletionService;
import com.tenglish.account.service.AccountProfileService;
import com.tenglish.account.service.LocalAccountUnavailableException;
import com.tenglish.account.service.UserIdentityResolver;
import com.tenglish.account.service.VerifiedExternalIdentity;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class AccountDeletionPostgresIntegrationTests {
    @Autowired private JdbcTemplate jdbc;
    @Autowired private AccountDeletionService deletion;
    @Autowired private AccountProfileService profiles;
    @Autowired private UserIdentityResolver identities;

    @BeforeEach
    void requirePostgres() {
        String database = jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<String>) connection ->
                connection.getMetaData().getDatabaseProductName());
        Assumptions.assumeTrue("PostgreSQL".equalsIgnoreCase(database),
                "This suite proves PostgreSQL row locking and purge semantics");
    }

    @Test
    void purgeCascadesAllPrivateRowsAndPreservesSharedLearningContent() {
        UUID owner = user("deletion-owner");
        UUID identity = UUID.randomUUID();
        UUID lesson = lesson("deletion-shared-lesson");
        UUID exercise = exercise(lesson, "deletion-shared-exercise");
        UUID vocabulary = vocabulary("deletion-shared-vocabulary");
        insertOwnedRows(owner, identity, lesson, exercise, vocabulary);

        deletion.requestDeletion(owner);
        assertThat(jdbc.queryForObject("SELECT status FROM users WHERE id = ?", String.class, owner))
                .isEqualTo("deleting");
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id = ? AND deletion_requested_at > "
                + "CURRENT_TIMESTAMP - INTERVAL '30 days'", Integer.class, owner)).isEqualTo(1);
        deletion.purgeExpiredAccounts();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id = ?", Integer.class, owner)).isEqualTo(1);

        jdbc.update("UPDATE users SET deletion_requested_at = CURRENT_TIMESTAMP - INTERVAL '31 days' WHERE id = ?", owner);
        deletion.purgeExpiredAccounts();

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id = ?", Integer.class, owner)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities WHERE id = ?", Integer.class, identity)).isZero();
        for (String table : List.of("learning_progress", "exercise_attempts", "learning_activity_days",
                "learning_streaks", "saved_vocabulary", "ipa_completions")) {
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM " + table + " WHERE user_id = ?", Integer.class, owner))
                    .as(table + " should cascade with its owner").isZero();
        }
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM lessons WHERE id = ?", Integer.class, lesson)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM exercises WHERE id = ?", Integer.class, exercise)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM vocabulary WHERE id = ?", Integer.class, vocabulary)).isEqualTo(1);

        jdbc.update("DELETE FROM exercises WHERE id = ?", exercise);
        jdbc.update("DELETE FROM lessons WHERE id = ?", lesson);
        jdbc.update("DELETE FROM vocabulary WHERE id = ?", vocabulary);
    }

    @Test
    void purgeProcessesAtMostOneHundredAccountsPerRun() {
        List<UUID> users = new ArrayList<>();
        for (int i = 0; i < 101; i++) users.add(user("deletion-batch-" + i));
        String placeholders = String.join(",", java.util.Collections.nCopies(users.size(), "?"));
        Object[] userIds = users.toArray();
        jdbc.update("UPDATE users SET status='deleting', deletion_requested_at = CURRENT_TIMESTAMP - "
                + "INTERVAL '31 days' WHERE id IN (" + placeholders + ")", userIds);
        UUID notExpired = user("deletion-not-expired");
        jdbc.update("UPDATE users SET status='deleting', deletion_requested_at = CURRENT_TIMESTAMP WHERE id = ?", notExpired);

        deletion.purgeExpiredAccounts();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id IN (" + placeholders + ")",
                Integer.class, userIds)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id = ?", Integer.class, notExpired)).isEqualTo(1);
        deletion.purgeExpiredAccounts();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id IN (" + placeholders + ")",
                Integer.class, userIds)).isZero();
        jdbc.update("DELETE FROM users WHERE id = ?", notExpired);
    }

    @Test
    void concurrentPurgeWorkersDoNotLeaveExpiredAccountsBehind() throws Exception {
        List<UUID> users = new ArrayList<>();
        for (int i = 0; i < 150; i++) users.add(user("deletion-concurrent-" + i));
        String placeholders = String.join(",", java.util.Collections.nCopies(users.size(), "?"));
        Object[] userIds = users.toArray();
        jdbc.update("UPDATE users SET status='deleting', deletion_requested_at = CURRENT_TIMESTAMP - "
                + "INTERVAL '31 days' WHERE id IN (" + placeholders + ")", userIds);

        var ready = new CountDownLatch(2);
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var workers = List.of(executor.submit(() -> purgeContender(ready, start)),
                    executor.submit(() -> purgeContender(ready, start)));
            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            start.countDown();
            for (var worker : workers) worker.get(10, TimeUnit.SECONDS);
        }

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id IN (" + placeholders + ")",
                Integer.class, userIds)).isZero();
    }

    @Test
    void concurrentLoginAndProfileWriteCannotRestoreADeletingAccount() throws Exception {
        UUID owner = user("deletion-login-write-race");
        jdbc.update("INSERT INTO user_identities (id,user_id,provider,issuer,provider_subject) "
                + "VALUES (?, ?, 'google', 'https://accounts.google.com', ?)", UUID.randomUUID(), owner,
                "deletion-race-" + owner);
        var external = new VerifiedExternalIdentity("google", "https://accounts.google.com",
                "deletion-race-" + owner, "race-" + owner + "@example.test", "Race User", null, java.util.Map.of());
        var ready = new CountDownLatch(3);
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(3)) {
            var login = executor.submit(() -> raceContender(ready, start, () -> identities.resolve(external)));
            var profileWrite = executor.submit(() -> raceContender(ready, start,
                    () -> profiles.update(owner, "en", true, null, false)));
            var delete = executor.submit(() -> raceContender(ready, start, () -> deletion.requestDeletion(owner)));
            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            start.countDown();
            login.get(10, TimeUnit.SECONDS);
            profileWrite.get(10, TimeUnit.SECONDS);
            delete.get(10, TimeUnit.SECONDS);
        }
        assertThat(jdbc.queryForObject("SELECT status FROM users WHERE id = ?", String.class, owner))
                .isEqualTo("deleting");
        assertThat(jdbc.queryForObject("SELECT deletion_requested_at FROM users WHERE id = ?",
                java.time.OffsetDateTime.class, owner)).isNotNull();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities WHERE user_id = ?", Integer.class, owner))
                .isEqualTo(1);
    }

    private UUID user(String key) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO users (id, contact_email, preferred_language, status, created_at, updated_at) "
                + "VALUES (?, ?, 'en', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)", id,
                key + "-" + id + "@example.test");
        return id;
    }

    private UUID lesson(String key) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO lessons (id,content_key,version,status,resume_schema) "
                + "VALUES (?, ?, 1, 'DRAFT', '{\"schemaVersion\":1}')", id, key + "." + id);
        return id;
    }

    private UUID exercise(UUID lesson, String key) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO exercises (id,lesson_id,content_key,version,kind,status,answer_schema,grading_schema) "
                + "VALUES (?, ?, ?, 1, 'CHOICE', 'DRAFT', '{}', '{}')", id, lesson, key + "." + id);
        return id;
    }

    private UUID vocabulary(String key) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO vocabulary (id,content_key,sense_key,version,headword,status) "
                + "VALUES (?, ?, 'primary', 1, 'word', 'DRAFT')", id, key + "." + id);
        return id;
    }

    private void purgeContender(CountDownLatch ready, CountDownLatch start) {
        ready.countDown();
        try {
            if (!start.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("Purge barrier timed out");
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Purge barrier interrupted", interrupted);
        }
        deletion.purgeExpiredAccounts();
    }

    private void raceContender(CountDownLatch ready, CountDownLatch start, Runnable action) {
        ready.countDown();
        try {
            if (!start.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("Concurrency barrier timed out");
            action.run();
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Concurrency barrier interrupted", interrupted);
        } catch (LocalAccountUnavailableException expectedIfDeletionWon) {
            // A login or profile update that acquires the user-row lock after deletion must fail closed.
        }
    }

    private void insertOwnedRows(UUID owner, UUID identity, UUID lesson, UUID exercise, UUID vocabulary) {
        jdbc.update("INSERT INTO ipa_completions (user_id,sound_key) VALUES (?, 'i-long')", owner);
        jdbc.update("INSERT INTO user_identities (id,user_id,provider,issuer,provider_subject) "
                + "VALUES (?, ?, 'google', 'https://accounts.google.com', ?)", identity, owner, owner.toString());
        jdbc.update("INSERT INTO learning_progress (id,user_id,lesson_id,status,percentage,version,last_accessed_at) "
                + "VALUES (?, ?, ?, 'not_started', 0, 1, CURRENT_TIMESTAMP)", UUID.randomUUID(), owner, lesson);
        jdbc.update("INSERT INTO exercise_attempts (id,user_id,exercise_id,idempotency_key,request_hash,"
                + "submitted_answer,score,grading_status,answer_version,grading_version,submitted_at) "
                + "VALUES (?, ?, ?, ?, ?, '{}'::jsonb, 0, 'GRADED', 1, 1, CURRENT_TIMESTAMP)",
                UUID.randomUUID(), owner, exercise, "delete-" + owner, "0".repeat(64));
        jdbc.update("INSERT INTO learning_activity_days (user_id,learning_date,streak_period_id,effective_timezone,"
                + "first_qualified_at) VALUES (?, CURRENT_DATE, ?, 'UTC', CURRENT_TIMESTAMP)", owner, UUID.randomUUID());
        jdbc.update("INSERT INTO learning_streaks (user_id,current_streak,longest_streak,last_learning_date,"
                + "current_period_id,streak_timezone,version) VALUES (?, 1, 1, CURRENT_DATE, ?, 'UTC', 1)",
                owner, UUID.randomUUID());
        jdbc.update("INSERT INTO saved_vocabulary (id,user_id,vocabulary_id) VALUES (?, ?, ?)",
                UUID.randomUUID(), owner, vocabulary);
    }
}
