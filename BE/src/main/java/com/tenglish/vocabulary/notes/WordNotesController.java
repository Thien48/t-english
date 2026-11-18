package com.tenglish.vocabulary.notes;
import com.tenglish.account.service.LearningOwnerPrincipal;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/v1/me/word-notes")
public class WordNotesController {
    private final com.tenglish.dictionary.DictionaryService dictionary;
    private final WordNotesService service;
    public WordNotesController(WordNotesService service, com.tenglish.dictionary.DictionaryService dictionary) { this.service=service; this.dictionary=dictionary; }
    @GetMapping public ResponseEntity<WordNotesService.Page> list(@AuthenticationPrincipal LearningOwnerPrincipal user,
            @RequestParam(required=false) String term,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="50") int size) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.list(user.userId(),term,page,size));
    }
    @PostMapping public ResponseEntity<WordNotesService.Note> save(@AuthenticationPrincipal LearningOwnerPrincipal user,@RequestBody JsonNode body) {
        var saved=service.save(user.userId(),WordData.parse(body));
        return ResponseEntity.status(saved.created()?201:200).cacheControl(CacheControl.noStore()).body(saved.note());
    }
    @PostMapping("/{id}/part-of-speech") public ResponseEntity<WordNotesService.Note> enrich(@AuthenticationPrincipal LearningOwnerPrincipal user,@PathVariable java.util.UUID id) {
        var note=service.get(user.userId(),id);
        if (!note.partOfSpeech().isBlank()) return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(note);
        String part=dictionary.matchPartOfSpeech(user.userId(),note.term(),note.meaningEn());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.fillPartOfSpeech(user.userId(),id,note.meaningEn(),part));
    }
    @GetMapping("/review/summary") public ResponseEntity<WordNotesService.ReviewSummary> reviewSummary(@AuthenticationPrincipal LearningOwnerPrincipal user) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.reviewSummary(user.userId()));
    }
    @GetMapping("/review") public ResponseEntity<WordNotesService.ReviewQueue> reviewQueue(@AuthenticationPrincipal LearningOwnerPrincipal user,@RequestParam(defaultValue="20") int size) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.reviewQueue(user.userId(),size));
    }
    /** Body must be exactly {"rating":"again"|"hard"|"good"|"easy"}. */
    @PostMapping("/{id}/review") public ResponseEntity<WordNotesService.Note> review(@AuthenticationPrincipal LearningOwnerPrincipal user,@PathVariable String id,@RequestBody JsonNode body) {
        if (body == null || !body.isObject() || body.size() != 1 || !body.has("rating") || !body.get("rating").isString()) throw new IllegalArgumentException("Invalid rating.");
        var rating = ReviewSchedule.Rating.parse(body.get("rating").asString());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.review(user.userId(),id,rating));
    }
    @DeleteMapping("/{id}") public ResponseEntity<Void> remove(@AuthenticationPrincipal LearningOwnerPrincipal user,@PathVariable String id) {
        service.remove(user.userId(),id);return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }
}
