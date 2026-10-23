package com.tenglish.content.contract;

public record LessonResumePosition(int schemaVersion, String stepKey, Integer itemIndex) {
    public LessonResumePosition {
        if (schemaVersion != 1) throw new IllegalArgumentException("Unsupported resume schema version.");
        if (stepKey == null || !stepKey.matches("[A-Za-z0-9._:-]{1,120}")) {
            throw new IllegalArgumentException("A stable bounded stepKey is required.");
        }
        if (itemIndex != null && itemIndex < 0) throw new IllegalArgumentException("itemIndex cannot be negative.");
    }
}
