package com.tenglish.account.service;

import com.tenglish.account.api.UserProfileResponse;
import com.tenglish.account.domain.UserAccount;
import com.tenglish.account.repository.UserAccountRepository;
import com.tenglish.account.repository.UserRoleRepository;
import java.net.URI;
import java.time.Clock;
import java.time.ZoneId;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountProfileService {
    private static final Set<String> LANGUAGES = Set.of("en", "vi", "es");
    private static final Set<String> TIMEZONES = ZoneId.getAvailableZoneIds();

    private final UserAccountRepository users;
    private final Clock clock;
    private final UserRoleRepository roles;

    public AccountProfileService(UserAccountRepository users, UserRoleRepository roles, Clock clock) {
        this.users = users;
        this.roles = roles;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse get(UUID userId) {
        return response(requireActive(userId));
    }

    @Transactional
    public UserProfileResponse update(UUID userId, String preferredLanguage, boolean updateLanguage,
            String timezone, boolean updateTimezone) {
        if (updateLanguage && !LANGUAGES.contains(preferredLanguage)) {
            throw new ProfileUpdateException("Preferred language must be en, vi, or es.");
        }
        if (updateTimezone && timezone != null && (timezone.isBlank() || timezone.length() > 100
                || !TIMEZONES.contains(timezone))) {
            throw new ProfileUpdateException("Timezone must be a valid IANA timezone.");
        }

        var user = users.findByIdForUpdate(userId).orElseThrow(LocalAccountUnavailableException::new);
        if (!"active".equals(user.getStatus())) throw new LocalAccountUnavailableException();
        user.updateLearningPreferences(preferredLanguage, updateLanguage, timezone, updateTimezone, clock.instant());
        return response(users.save(user));
    }

    private UserAccount requireActive(UUID userId) {
        var user = users.findById(userId).orElseThrow(LocalAccountUnavailableException::new);
        if (!"active".equals(user.getStatus())) throw new LocalAccountUnavailableException();
        return user;
    }

    private UserProfileResponse response(UserAccount user) {
        var assigned = roles.findRoles(user.getId()).stream().map(Enum::name).collect(java.util.stream.Collectors.toUnmodifiableSet());
        String compatibilityRole = assigned.contains("ADMIN") ? "ADMIN" : "USER";
        return new UserProfileResponse(user.getId(), user.getContactEmail(), user.getDisplayName(), compatibilityRole, assigned,
                safeAvatarUrl(user.getAvatarUrl()), user.getPreferredLanguage(), user.getTimezone());
    }

    static String safeAvatarUrl(String candidate) {
        if (candidate == null || candidate.isBlank()) return null;
        try {
            var uri = URI.create(candidate);
            var host = uri.getHost();
            if ("https".equalsIgnoreCase(uri.getScheme()) && host != null && uri.getUserInfo() == null
                    && uri.getPort() == -1 && uri.getFragment() == null
                    && (host.equals("googleusercontent.com") || host.endsWith(".googleusercontent.com"))) {
                return uri.toASCIIString();
            }
        } catch (IllegalArgumentException invalid) {
            // Treat provider metadata as display-only and omit malformed URLs.
        }
        return null;
    }
}
