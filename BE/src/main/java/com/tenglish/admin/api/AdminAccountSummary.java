package com.tenglish.admin.api;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record AdminAccountSummary(UUID id, String email, String displayName, String status,
        Set<String> roles, Instant createdAt) {}
