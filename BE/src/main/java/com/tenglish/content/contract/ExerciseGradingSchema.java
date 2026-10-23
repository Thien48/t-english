package com.tenglish.content.contract;

import java.util.List;

public record ExerciseGradingSchema(int schemaVersion, Mode mode, List<String> acceptedAnswers) {
    public enum Mode { EXACT_CHOICE, NORMALIZED_TEXT }

    public ExerciseGradingSchema {
        if (schemaVersion != 1) throw new IllegalArgumentException("Unsupported grading schema version.");
        if (mode == null) throw new IllegalArgumentException("Grading mode is required.");
        if (acceptedAnswers == null || acceptedAnswers.isEmpty() || acceptedAnswers.size() > 100
                || acceptedAnswers.stream().anyMatch(value -> value == null || value.isBlank() || value.length() > 2000)) {
            throw new IllegalArgumentException("One to 100 bounded accepted answers are required.");
        }
        acceptedAnswers = List.copyOf(acceptedAnswers);
        if (mode == Mode.EXACT_CHOICE
                && acceptedAnswers.stream().anyMatch(value -> value.length() > 100)) {
            throw new IllegalArgumentException("Choice identifiers cannot exceed 100 characters.");
        }
    }
}
