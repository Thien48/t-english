package com.tenglish.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.catchThrowable;

import com.tenglish.account.domain.UserAccount;
import com.tenglish.account.repository.UserAccountRepository;
import com.tenglish.account.repository.UserIdentityRepository;
import com.tenglish.account.service.UserIdentityPersistenceService;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class AccountPersistenceIntegrationTests {
    private static final String ISSUER = "https://accounts.example.test";

    @Autowired private JdbcTemplate jdbc;
    @Autowired private UserAccountRepository users;
    @Autowired private UserIdentityRepository identities;
    @Autowired private UserIdentityPersistenceService persistence;
    @Autowired private org.flywaydb.core.Flyway flyway;

    @BeforeEach
    void clearAccountTables() {
        identities.deleteAllInBatch();
        users.deleteAllInBatch();
    }

    @Test
    void migratesAdditivelyAndPreservesExistingSchemaData() {
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM ipa_sounds", Integer.class)).isEqualTo(6);
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM flyway_schema_history WHERE success = true AND version IS NOT NULL", Integer.class))
                .isEqualTo((int) java.util.Arrays.stream(flyway.info().all())
                        .filter(migration -> migration.getVersion() != null).count());
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_roles", Integer.class)).isZero();
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'admin_accounts'", Integer.class))
                .isEqualTo(1);
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'spring_session'", Integer.class))
                .isEqualTo(1);
    }

    @Test
    void persistsProfilePreferencesAndUsesExternalIdentityRatherThanEmailAsKey() {
        UUID first = persistence.createUserWithIdentity("shared@example.test", "First", null,
                "vi", "Asia/Ho_Chi_Minh", "google", ISSUER, "subject-1");
        UUID second = persistence.createUserWithIdentity("shared@example.test", "Second", "https://example.test/avatar.png",
                "en", null, "google", ISSUER, "subject-2");

        assertThat(first).isNotEqualTo(second);
        assertThat(users.findAll()).extracting(UserAccount::getContactEmail)
                .containsExactlyInAnyOrder("shared@example.test", "shared@example.test");
        assertThat(identities.findByProviderAndIssuerAndProviderSubject("google", ISSUER, "subject-1"))
                .get().extracting(identity -> identity.getUser().getId()).isEqualTo(first);
    }

    @Test
    void enforcesNamedForeignKeyAndIdentityUniquenessConstraints() {
        UUID firstUser = insertUser("first@example.test", "en", null, "active");
        UUID secondUser = insertUser("second@example.test", "es", "UTC", "active");
        insertIdentity(firstUser, "google", ISSUER, "subject-1");

        assertConstraint("fk_user_identities_user", () ->
                insertIdentity(UUID.randomUUID(), "google", ISSUER, "unknown-owner"));
        assertConstraint("uq_user_identities_external", () ->
                insertIdentity(secondUser, "google", ISSUER, "subject-1"));
        assertConstraint("uq_user_identities_user_provider", () ->
                insertIdentity(firstUser, "google", "https://other.example.test", "other-subject"));
    }

    @Test
    void enforcesNamedValueAndTimestampChecks() {
        assertConstraint("ck_users_preferred_language", () ->
                insertUser("invalid-language@example.test", "fr", null, "active"));
        assertConstraint("ck_users_timezone_nonblank", () ->
                insertUser("blank-zone@example.test", "en", "  ", "active"));
        assertConstraint("ck_users_status", () ->
                insertUser("invalid-status@example.test", "en", null, "unknown"));

        UUID invalidTimestamps = UUID.randomUUID();
        assertConstraint("ck_users_timestamps", () -> jdbc.update("""
                INSERT INTO users (id, preferred_language, status, created_at, updated_at)
                VALUES (?, 'en', 'active', ?, ?)
                """, invalidTimestamps, OffsetDateTime.parse("2026-10-23T12:00:00Z"),
                OffsetDateTime.parse("2026-10-23T11:00:00Z")));

        UUID user = insertUser(null, "en", null, "active");
        assertConstraint("ck_user_identities_provider_nonblank", () ->
                insertIdentity(user, " ", ISSUER, "subject-provider"));
        assertConstraint("ck_user_identities_issuer_nonblank", () ->
                insertIdentity(user, "google", " ", "subject-issuer"));
        assertConstraint("ck_user_identities_subject_nonblank", () ->
                insertIdentity(user, "google", ISSUER, " "));
    }

    @Test
    void preservesCaseSensitiveSubjectsAndSeparatesProviderAndIssuerKeys() {
        UUID one = insertUser(null, "vi", null, "active");
        UUID two = insertUser(null, "vi", null, "active");
        UUID three = insertUser(null, "vi", null, "active");
        UUID four = insertUser(null, "vi", null, "active");

        insertIdentity(one, "google", ISSUER, "CaseSubject");
        insertIdentity(two, "google", ISSUER, "casesubject");
        insertIdentity(three, "google", "https://issuer-two.example.test", "CaseSubject");
        insertIdentity(four, "enterprise", ISSUER, "CaseSubject");

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities", Integer.class)).isEqualTo(4);
    }

    @Test
    void cascadesIdentityDeletionWithItsOwner() {
        UUID user = insertUser(null, "vi", null, "active");
        insertIdentity(user, "google", ISSUER, "cascade-subject");

        jdbc.update("DELETE FROM users WHERE id = ?", user);

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM user_identities WHERE user_id = ?", Integer.class, user))
                .isZero();
    }

    @Test
    void rollsBackTheLosingUserWhenIdentityCreationFails() {
        persistence.createUserWithIdentity("winner@example.test", "Winner", null,
                "vi", null, "google", ISSUER, "shared-subject");

        assertThatThrownBy(() -> persistence.createUserWithIdentity("loser@example.test", "Loser", null,
                "vi", null, "google", ISSUER, "shared-subject"))
                .isInstanceOf(DataIntegrityViolationException.class);

        assertThat(users.count()).isEqualTo(1);
        assertThat(identities.count()).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE contact_email = 'loser@example.test'", Integer.class))
                .isZero();
    }

    @Test
    void concurrentIdentityCreationKeepsOneCompleteOwnerPair() throws Exception {
        var ready = new CountDownLatch(2);
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> createContender(ready, start, "one@example.test"));
            var second = executor.submit(() -> createContender(ready, start, "two@example.test"));
            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            start.countDown();

            assertThat(first.get(10, TimeUnit.SECONDS) + second.get(10, TimeUnit.SECONDS)).isEqualTo(1);
        }

        assertThat(users.count()).isEqualTo(1);
        assertThat(identities.count()).isEqualTo(1);
    }

    @Test
    void rejectsUnknownIanaTimezoneBeforePersistence() {
        assertThatThrownBy(() -> UserAccount.active(null, null, null, "vi", "Not/A_Real_Zone", Instant.now()))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("IANA");
    }

    private int createContender(CountDownLatch ready, CountDownLatch start, String email) {
        ready.countDown();
        try {
            if (!start.await(5, TimeUnit.SECONDS)) return 0;
            persistence.createUserWithIdentity(email, "Contender", null,
                    "vi", null, "google", ISSUER, "concurrent-subject");
            return 1;
        } catch (DataIntegrityViolationException expectedConflict) {
            return 0;
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            return 0;
        }
    }

    private UUID insertUser(String email, String language, String timezone, String status) {
        UUID id = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO users (id, contact_email, preferred_language, timezone, status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                """, id, email, language, timezone, status);
        return id;
    }

    private void insertIdentity(UUID userId, String provider, String issuer, String subject) {
        jdbc.update("""
                INSERT INTO user_identities (id, user_id, provider, issuer, provider_subject, created_at)
                VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                """, UUID.randomUUID(), userId, provider, issuer, subject);
    }

    private void assertConstraint(String constraint, Runnable operation) {
        Throwable failure = catchThrowable(operation::run);
        assertThat(failure).isInstanceOf(DataIntegrityViolationException.class);
        Throwable root = failure;
        while (root.getCause() != null) root = root.getCause();
        assertThat(root.getMessage()).containsIgnoringCase(constraint);
    }
}
