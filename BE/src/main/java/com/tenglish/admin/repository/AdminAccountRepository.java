package com.tenglish.admin.repository;

import com.tenglish.admin.domain.AdminAccount;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminAccountRepository extends JpaRepository<AdminAccount, UUID> {
    Optional<AdminAccount> findByProviderAndIssuerAndProviderSubject(String provider, String issuer, String subject);
}
