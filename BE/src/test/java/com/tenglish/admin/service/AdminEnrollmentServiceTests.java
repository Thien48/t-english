package com.tenglish.admin.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tenglish.admin.domain.AdminAccount;
import com.tenglish.admin.repository.AdminAccountRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class AdminEnrollmentServiceTests {
    private final AdminAccountRepository repository = mock(AdminAccountRepository.class);
    private final Clock clock = Clock.fixed(Instant.parse("2026-10-22T12:00:00Z"), ZoneOffset.UTC);

    @Test
    void enrollsConfiguredVerifiedGmailAccount() {
        when(repository.findByProviderAndIssuerAndProviderSubject("google", "https://accounts.google.com", "subject-1"))
                .thenReturn(Optional.empty());
        when(repository.count()).thenReturn(0L);
        when(repository.saveAndFlush(any())).thenAnswer(invocation -> invocation.getArgument(0));
        var service = new AdminEnrollmentService(repository, true, "owner@gmail.com", "", clock);

        var principal = service.resolve("https://accounts.google.com", "subject-1", "OWNER@gmail.com", true, null, "Owner");

        assertThat(principal.email()).isEqualTo("OWNER@gmail.com");
        assertThat(principal.displayName()).isEqualTo("Owner");
        verify(repository).saveAndFlush(any(AdminAccount.class));
    }

    @Test
    void rejectsSameEmailWithDifferentSubjectAfterEnrollment() {
        when(repository.findByProviderAndIssuerAndProviderSubject("google", "https://accounts.google.com", "attacker"))
                .thenReturn(Optional.empty());
        when(repository.count()).thenReturn(1L);
        var service = new AdminEnrollmentService(repository, true, "owner@gmail.com", "", clock);
        assertThatThrownBy(() -> service.resolve("https://accounts.google.com", "attacker", "owner@gmail.com", true, null, "Other"))
                .isInstanceOf(AdminAccessDeniedException.class);
    }

    @Test
    void requiresPinnedSubjectForThirdPartyGoogleEmail() {
        when(repository.findByProviderAndIssuerAndProviderSubject("google", "https://accounts.google.com", "subject-1"))
                .thenReturn(Optional.empty());
        when(repository.count()).thenReturn(0L);
        var service = new AdminEnrollmentService(repository, true, "owner@example.net", "", clock);
        assertThatThrownBy(() -> service.resolve("https://accounts.google.com", "subject-1", "owner@example.net", true, null, "Owner"))
                .isInstanceOf(AdminAccessDeniedException.class);
    }
}
