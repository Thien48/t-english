package com.tenglish.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.tenglish.account.repository.UserAccountRepository;
import com.tenglish.account.repository.UserIdentityRepository;
import com.tenglish.account.service.ApplicationRole;
import com.tenglish.account.service.LocalAccountUnavailableException;
import com.tenglish.account.service.UserIdentityResolver;
import com.tenglish.account.service.VerifiedExternalIdentity;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class UserIdentityResolverIntegrationTests {
    private static final String ISSUER = "https://accounts.google.com";

    @Autowired private UserIdentityResolver resolver;
    @Autowired private UserAccountRepository users;
    @Autowired private UserIdentityRepository identities;

    @BeforeEach
    void clearAccounts() {
        identities.deleteAllInBatch();
        users.deleteAllInBatch();
    }

    @Test
    void firstAndReturningLoginResolveOneLocalUserAndRefreshProfileOnly() {
        var first = resolver.resolve(identity("subject-1", "old@example.test", "Old Name", "https://example.test/old"));
        var userBefore = users.findById(first.userId()).orElseThrow();
        assertThat(userBefore.getPreferredLanguage()).isEqualTo("vi");
        assertThat(userBefore.getTimezone()).isNull();

        var returning = resolver.resolve(identity("subject-1", "new@example.test", "New Name", null));
        var userAfter = users.findById(first.userId()).orElseThrow();

        assertThat(returning.userId()).isEqualTo(first.userId());
        assertThat(returning.roles()).containsExactly(ApplicationRole.USER);
        assertThat(userAfter.getContactEmail()).isEqualTo("new@example.test");
        assertThat(userAfter.getDisplayName()).isEqualTo("New Name");
        assertThat(userAfter.getAvatarUrl()).isNull();
        assertThat(userAfter.getPreferredLanguage()).isEqualTo("vi");
        assertThat(users.count()).isEqualTo(1);
        assertThat(identities.count()).isEqualTo(1);
    }

    @Test
    void reusedMissingAndChangedEmailNeverLinkDifferentSubjects() {
        var first = resolver.resolve(identity("subject-a", "same@example.test", "First", null));
        var second = resolver.resolve(identity("subject-b", "same@example.test", "Second", null));
        var missing = resolver.resolve(identity("subject-c", null, "No Email", null));

        assertThat(first.userId()).isNotEqualTo(second.userId()).isNotEqualTo(missing.userId());
        assertThat(users.count()).isEqualTo(3);
        assertThat(identities.count()).isEqualTo(3);
        assertThat(resolver.resolve(identity("subject-a", "changed@example.test", "First", null)).userId())
                .isEqualTo(first.userId());
        assertThat(users.count()).isEqualTo(3);
    }

    @Test
    void ignoresProviderRoleClaimsAndAssignsOnlyServerDefaultRole() {
        var external = new VerifiedExternalIdentity("google", ISSUER, "subject-role", "user@example.test",
                "User", null, Map.of("roles", new String[] {"ADMIN", "SUPERUSER"}, "isAdmin", true));

        var principal = resolver.resolve(external);

        assertThat(principal.roles()).containsExactly(ApplicationRole.USER);
        assertThat(principal.roles()).doesNotContainNull();
    }

    @Test
    void rejectsNonCanonicalProviderAndIssuerBeforePersistence() {
        assertThatThrownBy(() -> new VerifiedExternalIdentity("enterprise", ISSUER, "subject", null, null, null, Map.of()))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new VerifiedExternalIdentity("google", "https://accounts.google.com/", "subject",
                null, null, null, Map.of())).isInstanceOf(IllegalArgumentException.class);
        assertThat(users.count()).isZero();
    }

    @Test
    void rejectsDisabledAndDeletingReturningAccounts() {
        var disabled = resolver.resolve(identity("disabled-subject", "disabled@example.test", null, null));
        var disabledUser = users.findById(disabled.userId()).orElseThrow();
        disabledUser.disable(Instant.now());
        users.saveAndFlush(disabledUser);
        assertThatThrownBy(() -> resolver.resolve(identity("disabled-subject", "changed@example.test", null, null)))
                .isInstanceOf(LocalAccountUnavailableException.class);

        var deleting = resolver.resolve(identity("deleting-subject", "deleting@example.test", null, null));
        var deletingUser = users.findById(deleting.userId()).orElseThrow();
        deletingUser.beginDeletion(Instant.now());
        users.saveAndFlush(deletingUser);
        assertThatThrownBy(() -> resolver.resolve(identity("deleting-subject", "changed@example.test", null, null)))
                .isInstanceOf(LocalAccountUnavailableException.class);
    }

    @Test
    void concurrentFirstLoginReturnsOneUserWithoutOrphans() throws Exception {
        var ready = new CountDownLatch(2);
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var one = executor.submit(() -> resolveContender(ready, start, "first@example.test"));
            var two = executor.submit(() -> resolveContender(ready, start, "second@example.test"));
            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            start.countDown();

            assertThat(one.get(10, TimeUnit.SECONDS).userId()).isEqualTo(two.get(10, TimeUnit.SECONDS).userId());
        }
        assertThat(users.count()).isEqualTo(1);
        assertThat(identities.count()).isEqualTo(1);
    }

    private com.tenglish.account.service.LocalUserPrincipal resolveContender(
            CountDownLatch ready, CountDownLatch start, String email) throws InterruptedException {
        ready.countDown();
        if (!start.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("Contenders did not start together");
        return resolver.resolve(identity("concurrent-subject", email, "Concurrent", null));
    }

    private VerifiedExternalIdentity identity(String subject, String email, String name, String avatar) {
        return new VerifiedExternalIdentity("google", ISSUER, subject, email, name, avatar, Map.of());
    }
}
