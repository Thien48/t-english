package com.tenglish.progress.api;

import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.progress.service.ExerciseAttemptService;
import tools.jackson.databind.JsonNode;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me/exercise-attempts")
public class ExerciseAttemptController {
    private final ExerciseAttemptService attempts;

    public ExerciseAttemptController(ExerciseAttemptService attempts) { this.attempts = attempts; }

    @PostMapping
    public ResponseEntity<ExerciseAttemptResponse> submit(@AuthenticationPrincipal LocalUserPrincipal principal,
            @RequestHeader("Idempotency-Key") String idempotencyKey, @RequestBody JsonNode request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(attempts.submit(principal.userId(), idempotencyKey, request));
    }

    @GetMapping
    public ResponseEntity<ExerciseAttemptPageResponse> list(@AuthenticationPrincipal LocalUserPrincipal principal,
            @RequestParam(defaultValue = "en") String locale, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(attempts.list(principal.userId(), locale, page, size));
    }

    @GetMapping("/{attemptId}")
    public ResponseEntity<ExerciseAttemptResponse> get(@AuthenticationPrincipal LocalUserPrincipal principal,
            @PathVariable String attemptId, @RequestParam(defaultValue = "en") String locale) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(attempts.get(principal.userId(), attemptId, locale));
    }
}
