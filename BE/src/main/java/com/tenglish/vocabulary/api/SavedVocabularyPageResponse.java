package com.tenglish.vocabulary.api;

import java.util.List;

public record SavedVocabularyPageResponse(
        List<SavedVocabularyResponse> items,
        int page,
        int size,
        boolean hasMore) {}
