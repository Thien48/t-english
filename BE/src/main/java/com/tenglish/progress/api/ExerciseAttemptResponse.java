package com.tenglish.progress.api;

import java.time.Instant;
import java.util.UUID;
import tools.jackson.databind.JsonNode;

public record ExerciseAttemptResponse(UUID id, UUID exerciseId, String contentKey, int exerciseVersion,
        String prompt, JsonNode answer, int score, String gradingStatus, int answerVersion,
        int gradingVersion, Instant submittedAt) {}
