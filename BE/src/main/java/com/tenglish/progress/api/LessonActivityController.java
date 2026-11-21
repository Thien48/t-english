package com.tenglish.progress.api;

import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.progress.service.LessonActivityService;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/v1/me/lesson-activities")
public class LessonActivityController {
    private final LessonActivityService activities;

    public LessonActivityController(LessonActivityService activities) { this.activities = activities; }

    public record Response(String lessonKey, String learningDate, boolean alreadyRecorded) {}

    /** Accepts exactly {"lessonKey": "..."}; scores, durations and owner ids are rejected, never stored. */
    @PostMapping
    ResponseEntity<Response> record(@AuthenticationPrincipal LocalUserPrincipal principal, @RequestBody JsonNode body) {
        if (body == null || !body.isObject() || body.size() != 1 || !body.has("lessonKey") || !body.get("lessonKey").isString())
            throw new IllegalArgumentException("Accept only a lessonKey string.");
        var credit = activities.record(principal.userId(), body.get("lessonKey").stringValue());
        return ResponseEntity.status(credit.alreadyRecorded() ? HttpStatus.OK : HttpStatus.CREATED).cacheControl(CacheControl.noStore())
                .body(new Response(credit.lessonKey(), credit.learningDate().toString(), credit.alreadyRecorded()));
    }
}
