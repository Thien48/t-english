package com.tenglish.account.service;

import java.util.Map;

public record VerifiedExternalIdentity(
        String provider,
        String issuer,
        String subject,
        String email,
        String displayName,
        String avatarUrl,
        Map<String, Object> untrustedAttributes) {

    private static final String GOOGLE = "google";
    private static final String GOOGLE_ISSUER = "https://accounts.google.com";

    public VerifiedExternalIdentity {
        if (!GOOGLE.equals(provider) || !GOOGLE_ISSUER.equals(issuer)) {
            throw new IllegalArgumentException("Identity must use the configured canonical provider and issuer");
        }
        if (subject == null || subject.isBlank()) {
            throw new IllegalArgumentException("Verified subject must not be blank");
        }
        untrustedAttributes = untrustedAttributes == null ? Map.of() : Map.copyOf(untrustedAttributes);
    }
}
