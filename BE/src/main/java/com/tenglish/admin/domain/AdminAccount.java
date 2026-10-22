package com.tenglish.admin.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "admin_accounts")
public class AdminAccount {
    @Id private UUID id;
    @Column(name = "singleton_key", nullable = false) private short singletonKey;
    @Column(nullable = false, length = 32) private String provider;
    @Column(nullable = false, length = 255) private String issuer;
    @Column(name = "provider_subject", nullable = false, length = 255) private String providerSubject;
    @Column(name = "contact_email", length = 320) private String contactEmail;
    @Column(name = "display_name", length = 200) private String displayName;
    @Column(nullable = false, length = 16) private String status;
    @Column(name = "created_at", nullable = false) private Instant createdAt;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt;

    protected AdminAccount() {}

    public static AdminAccount active(String issuer, String subject, String email, String name, Instant now) {
        var account = new AdminAccount();
        account.id = UUID.randomUUID(); account.singletonKey = 1; account.provider = "google";
        account.issuer = issuer; account.providerSubject = subject; account.contactEmail = email;
        account.displayName = name; account.status = "active"; account.createdAt = now; account.updatedAt = now;
        return account;
    }

    public UUID getId() { return id; }
    public String getIssuer() { return issuer; }
    public String getProviderSubject() { return providerSubject; }
    public String getContactEmail() { return contactEmail; }
    public String getDisplayName() { return displayName; }
    public boolean isActive() { return "active".equals(status); }
    public void refreshProfile(String email, String name, Instant now) { contactEmail = email; displayName = name; updatedAt = now; }
}
