package com.tenglish.progress.api;

import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.progress.service.LearningProgressService;
import java.util.UUID;
import tools.jackson.databind.JsonNode;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me/progress")
public class LearningProgressController {
    private final LearningProgressService progress;

    public LearningProgressController(LearningProgressService progress) {
        this.progress = progress;
    }

    @GetMapping
    public ResponseEntity<ProgressPageResponse> list(
            @AuthenticationPrincipal LocalUserPrincipal principal,
            @RequestParam(defaultValue = "en") String locale,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(progress.list(principal.userId(), locale, page, size));
    }

    @GetMapping("/{lessonId}")
    public ResponseEntity<ProgressResponse> get(
            @AuthenticationPrincipal LocalUserPrincipal principal,
            @PathVariable String lessonId,
            @RequestParam(defaultValue = "en") String locale) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(progress.get(principal.userId(), lessonId, locale));
    }

    @PutMapping("/{lessonId}")
    public ResponseEntity<ProgressResponse> put(
            @AuthenticationPrincipal LocalUserPrincipal principal,
            @PathVariable String lessonId,
            @RequestBody JsonNode request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(progress.update(principal.userId(), lessonId, request));
    }
}
