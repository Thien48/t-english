package com.tenglish.progress.api;

import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.progress.service.LearningStreakService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me/streak")
public class LearningStreakController {
    private final LearningStreakService streaks;

    public LearningStreakController(LearningStreakService streaks) {
        this.streaks = streaks;
    }

    @GetMapping
    public ResponseEntity<LearningStreakResponse> get(@AuthenticationPrincipal LocalUserPrincipal principal) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(streaks.get(principal.userId()));
    }
}
