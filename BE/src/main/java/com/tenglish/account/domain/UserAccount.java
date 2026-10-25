package com.tenglish.account.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "users")
public class UserAccount {
    private static final Set<String> SUPPORTED_LANGUAGES = Set.of("en", "vi", "es");

    @Id private UUID id;
    @Column(name = "contact_email", length = 320) private String contactEmail;
    @Column(name = "display_name", length = 200) private String displayName;
    @Column(name = "avatar_url", length = 2048) private String avatarUrl;
    @Column(name = "preferred_language", nullable = false, length = 2) private String preferredLanguage;
    @Column(length = 100) private String timezone;
    @Column(nullable = false, length = 16) private String status;
    @Column(name = "created_at", nullable = false) private Instant createdAt;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt;
    @Column(name = "deletion_requested_at") private Instant deletionRequestedAt;

    protected UserAccount() {}

    public static UserAccount active(String contactEmail, String displayName, String avatarUrl,
            String preferredLanguage, String timezone, Instant now) {
        if (!SUPPORTED_LANGUAGES.contains(preferredLanguage)) {
            throw new IllegalArgumentException("Unsupported preferred language");
        }
        if (timezone != null) {
            if (timezone.isBlank()) throw new IllegalArgumentException("Timezone must not be blank");
            try {
                ZoneId.of(timezone);
            } catch (DateTimeException invalidTimezone) {
                throw new IllegalArgumentException("Timezone must be an IANA zone", invalidTimezone);
            }
        }
        var user = new UserAccount();
        user.id = UUID.randomUUID();
        user.contactEmail = contactEmail;
        user.displayName = displayName;
        user.avatarUrl = avatarUrl;
        user.preferredLanguage = preferredLanguage;
        user.timezone = timezone;
        user.status = "active";
        user.createdAt = now;
        user.updatedAt = now;
        return user;
    }

    public UUID getId() { return id; }
    public String getContactEmail() { return contactEmail; }
    public String getDisplayName() { return displayName; }
    public String getAvatarUrl() { return avatarUrl; }
    public String getPreferredLanguage() { return preferredLanguage; }
    public String getTimezone() { return timezone; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public String getStatus() { return status; }
    public Instant getDeletionRequestedAt() { return deletionRequestedAt; }

    public void refreshProviderProfile(String contactEmail, String displayName, String avatarUrl, Instant now) {
        this.contactEmail = contactEmail;
        this.displayName = displayName;
        this.avatarUrl = avatarUrl;
        this.updatedAt = now;
    }

    public void updateLearningPreferences(String preferredLanguage, boolean updateLanguage,
            String timezone, boolean updateTimezone, Instant now) {
        if (updateLanguage) {
            if (!SUPPORTED_LANGUAGES.contains(preferredLanguage)) {
                throw new IllegalArgumentException("Unsupported preferred language");
            }
            this.preferredLanguage = preferredLanguage;
        }
        if (updateTimezone) this.timezone = timezone;
        this.updatedAt = now;
    }

    public void disable(Instant now) {
        status = "disabled";
        updatedAt = now;
    }

    public void beginDeletion(Instant now) {
        if ("deleting".equals(status)) {
            if (deletionRequestedAt == null) {
                deletionRequestedAt = now;
                updatedAt = now;
            }
            return;
        }
        if (!"active".equals(status)) throw new IllegalStateException("Account is unavailable");
        status = "deleting";
        deletionRequestedAt = now;
        updatedAt = now;
    }
}
