package com.tenglish.content.contract;

public record ExerciseAnswer(int schemaVersion, Type type, String choiceId, String text) {
    public enum Type { CHOICE, SHORT_TEXT }

    public ExerciseAnswer {
        if (schemaVersion != 1) throw new IllegalArgumentException("Unsupported answer schema version.");
        if (type == null) throw new IllegalArgumentException("Answer type is required.");
        if (type == Type.CHOICE) {
            if (choiceId == null || choiceId.isBlank() || choiceId.length() > 100 || text != null) {
                throw new IllegalArgumentException("A choice answer requires only a bounded choiceId.");
            }
        } else if (text == null || text.isBlank() || text.length() > 2000 || choiceId != null) {
            throw new IllegalArgumentException("A short-text answer requires only bounded text.");
        }
    }
}
