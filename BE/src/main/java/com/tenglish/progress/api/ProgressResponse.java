package com.tenglish.progress.api;

import com.tenglish.content.contract.LessonResumePosition;
import java.time.Instant;
import java.util.UUID;

public record ProgressResponse(
        UUID id,
        UUID lessonId,
        String contentKey,
        String title,
        String status,
        int percentage,
        LessonResumePosition resumePosition,
        long version,
        Instant lastAccessedAt,
        Instant completedAt) {}
