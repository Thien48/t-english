package com.tenglish.admin.service;

import com.tenglish.admin.domain.AdminAccount;
import com.tenglish.admin.repository.AdminAccountRepository;
import java.time.Clock;
import java.util.Locale;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminEnrollmentService {
    private final AdminAccountRepository repository;
    private final boolean enrollmentEnabled;
    private final String enrollmentEmail;
    private final String enrollmentSubject;
    private final Clock clock;

    @Autowired
    public AdminEnrollmentService(AdminAccountRepository repository,
            @Value("${app.admin.enrollment-enabled:false}") boolean enrollmentEnabled,
            @Value("${app.admin.enrollment-email:}") String enrollmentEmail,
            @Value("${app.admin.enrollment-subject:}") String enrollmentSubject) {
        this(repository, enrollmentEnabled, enrollmentEmail, enrollmentSubject, Clock.systemUTC());
    }

    AdminEnrollmentService(AdminAccountRepository repository, boolean enabled, String email, String subject, Clock clock) {
        this.repository = repository; this.enrollmentEnabled = enabled;
        this.enrollmentEmail = email.trim().toLowerCase(Locale.ROOT); this.enrollmentSubject = subject.trim(); this.clock = clock;
    }

    public AdminPrincipal resolve(String issuer, String subject, String email, boolean emailVerified,
            String hostedDomain, String displayName) {
        return resolveForLogin(issuer, subject, email, emailVerified, hostedDomain, displayName)
                .orElseThrow(() -> new AdminAccessDeniedException(
                        "This Google account is not authorized as administrator."));
    }

    public Optional<AdminPrincipal> resolveForLogin(String issuer, String subject, String email, boolean emailVerified,
            String hostedDomain, String displayName) {
        var existing = repository.findByProviderAndIssuerAndProviderSubject("google", issuer, subject);
        if (existing.isPresent()) {
            return Optional.of(principal(repository.save(refreshAndRequireActive(existing.get(), email, displayName))));
        }
        if (repository.count() > 0 || !eligibleForEnrollment(subject, email, emailVerified, hostedDomain)) {
            return Optional.empty();
        }
        try {
            return Optional.of(principal(repository.saveAndFlush(
                    AdminAccount.active(issuer, subject, email, displayName, clock.instant()))));
        } catch (DataIntegrityViolationException conflict) {
            return Optional.of(repository.findByProviderAndIssuerAndProviderSubject("google", issuer, subject)
                    .filter(AdminAccount::isActive).map(AdminEnrollmentService::principal)
                    .orElseThrow(() -> new AdminAccessDeniedException("Administrator enrollment is already complete.")));
        }
    }

    @Transactional(readOnly = true)
    public AdminPrincipal requireActive(AdminPrincipal principal) {
        return repository.findById(principal.id()).filter(AdminAccount::isActive)
                .map(AdminEnrollmentService::principal)
                .orElseThrow(() -> new AdminAccessDeniedException("Administrator account is unavailable."));
    }

    private AdminAccount refreshAndRequireActive(AdminAccount account, String email, String name) {
        if (!account.isActive()) throw new AdminAccessDeniedException("Administrator account is disabled.");
        account.refreshProfile(email, name, clock.instant());
        return account;
    }

    private boolean eligibleForEnrollment(String subject, String email, boolean verified, String hostedDomain) {
        if (!enrollmentEnabled) return false;
        if (!enrollmentSubject.isEmpty()) return enrollmentSubject.equals(subject);
        if (enrollmentEmail.isEmpty() || !verified || email == null || !enrollmentEmail.equals(email.toLowerCase(Locale.ROOT))) return false;
        String normalized = email.toLowerCase(Locale.ROOT);
        return normalized.endsWith("@gmail.com") || (hostedDomain != null && !hostedDomain.isBlank());
    }

    private static AdminPrincipal principal(AdminAccount account) {
        return new AdminPrincipal(account.getId(), account.getContactEmail(), account.getDisplayName());
    }
}
