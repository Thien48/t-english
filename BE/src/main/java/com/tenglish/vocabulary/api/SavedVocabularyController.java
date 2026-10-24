package com.tenglish.vocabulary.api;

import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.vocabulary.service.SavedVocabularyService;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me/saved-vocabulary")
public class SavedVocabularyController {
    private final SavedVocabularyService savedVocabulary;

    public SavedVocabularyController(SavedVocabularyService savedVocabulary) {
        this.savedVocabulary = savedVocabulary;
    }

    @GetMapping
    public ResponseEntity<SavedVocabularyPageResponse> list(
            @AuthenticationPrincipal LocalUserPrincipal principal,
            @RequestParam(defaultValue = "en") String locale,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(savedVocabulary.list(principal.userId(), locale, page, size));
    }

    @PutMapping("/{vocabularyId}")
    public ResponseEntity<Void> save(
            @AuthenticationPrincipal LocalUserPrincipal principal,
            @PathVariable String vocabularyId) {
        boolean created = savedVocabulary.save(principal.userId(), vocabularyId);
        return ResponseEntity.status(created ? HttpStatus.CREATED : HttpStatus.NO_CONTENT)
                .cacheControl(CacheControl.noStore()).build();
    }

    @DeleteMapping("/{vocabularyId}")
    public ResponseEntity<Void> remove(
            @AuthenticationPrincipal LocalUserPrincipal principal,
            @PathVariable String vocabularyId) {
        savedVocabulary.remove(principal.userId(), vocabularyId);
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }
}
