package com.tenglish.content.contract;

import java.util.Optional;
import java.util.Set;

public final class ContentLocaleFallback {
    private static final Set<String> SUPPORTED = Set.of("en", "vi", "es");

    private ContentLocaleFallback() {}

    public static Optional<String> select(String requestedLocale, Set<String> availableLocales) {
        if (requestedLocale == null || !SUPPORTED.contains(requestedLocale)) {
            throw new IllegalArgumentException("Unsupported content locale.");
        }
        if (availableLocales == null) throw new IllegalArgumentException("Available locales are required.");
        for (String locale : new String[] {requestedLocale, "en", "vi", "es"}) {
            if (availableLocales.contains(locale)) return Optional.of(locale);
        }
        return Optional.empty();
    }
}
