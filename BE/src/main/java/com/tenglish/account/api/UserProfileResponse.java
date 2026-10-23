package com.tenglish.account.api;

import java.util.UUID;

public record UserProfileResponse(
        UUID id,
        String email,
        String displayName,
        String role,
        String avatarUrl,
        String preferredLanguage,
        String timezone) {}
