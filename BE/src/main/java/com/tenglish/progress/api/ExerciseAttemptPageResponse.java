package com.tenglish.progress.api;

import java.util.List;

public record ExerciseAttemptPageResponse(List<ExerciseAttemptResponse> items, int page, int size, boolean hasMore) {}
