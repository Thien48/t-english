package com.tenglish.progress.api;

import java.time.LocalDate;

public record LearningStreakResponse(
        int currentStreak,
        int longestStreak,
        LocalDate lastLearningDate,
        String timezone,
        boolean timezoneSelected) {}
