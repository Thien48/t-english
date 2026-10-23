package com.tenglish.account.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_identities")
public class UserIdentity {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;
    @Column(nullable = false, length = 32) private String provider;
    @Column(nullable = false, length = 255) private String issuer;
    @Column(name = "provider_subject", nullable = false, length = 255) private String providerSubject;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    protected UserIdentity() {}

    public static UserIdentity create(UserAccount user, String provider, String issuer,
            String providerSubject, Instant now) {
        if (provider == null || provider.isBlank() || issuer == null || issuer.isBlank()
                || providerSubject == null || providerSubject.isBlank()) {
            throw new IllegalArgumentException("Identity fields must not be blank");
        }
        var identity = new UserIdentity();
        identity.id = UUID.randomUUID();
        identity.user = user;
        identity.provider = provider;
        identity.issuer = issuer;
        identity.providerSubject = providerSubject;
        identity.createdAt = now;
        return identity;
    }

    public UUID getId() { return id; }
    public UserAccount getUser() { return user; }
    public String getProvider() { return provider; }
    public String getIssuer() { return issuer; }
    public String getProviderSubject() { return providerSubject; }
}
