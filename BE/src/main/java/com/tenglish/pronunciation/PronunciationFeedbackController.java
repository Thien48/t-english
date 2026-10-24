package com.tenglish.pronunciation;

import com.tenglish.account.service.LocalUserPrincipal;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/me/pronunciation-feedback")
public class PronunciationFeedbackController {
    private final PronunciationFeedbackService service;
    public PronunciationFeedbackController(PronunciationFeedbackService service) { this.service = service; }

    @PostMapping(consumes = "multipart/form-data")
    ResponseEntity<PronunciationFeedback> assess(@AuthenticationPrincipal LocalUserPrincipal principal,
            @RequestParam MultipartFile audio, @RequestParam String referenceText, @RequestParam String symbol,
            @RequestParam long durationMs, @RequestParam boolean consent) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(service.assess(principal.userId(), audio, referenceText, symbol, durationMs, consent));
    }

    @DeleteMapping
    ResponseEntity<Void> deleteEphemeral(@AuthenticationPrincipal LocalUserPrincipal principal) {
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }
}
