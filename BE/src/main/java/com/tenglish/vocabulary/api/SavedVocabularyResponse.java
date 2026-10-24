package com.tenglish.vocabulary.api;

import java.time.Instant;
import java.util.UUID;

public record SavedVocabularyResponse(
        UUID id,
        UUID vocabularyId,
        String contentKey,
        int version,
        String headword,
        String definition,
        String examples,
        Instant createdAt) {}
