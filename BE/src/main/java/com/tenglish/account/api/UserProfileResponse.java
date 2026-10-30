package com.tenglish.account.api;

import java.util.UUID;
import java.util.Set;

public record UserProfileResponse(
        UUID id,
        String email,
        String displayName,
        String role,
        Set<String> roles,
        String avatarUrl,
        String preferredLanguage,
        String timezone) {}
