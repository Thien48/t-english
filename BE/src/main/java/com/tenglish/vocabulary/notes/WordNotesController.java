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
    private final WordNotesService service;
    public WordNotesController(WordNotesService service) { this.service=service; }
    @GetMapping public ResponseEntity<WordNotesService.Page> list(@AuthenticationPrincipal LearningOwnerPrincipal user,
            @RequestParam(required=false) String term,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="50") int size) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.list(user.userId(),term,page,size));
    }
    @PostMapping public ResponseEntity<WordNotesService.Note> save(@AuthenticationPrincipal LearningOwnerPrincipal user,@RequestBody JsonNode body) {
        var saved=service.save(user.userId(),WordData.parse(body));
        return ResponseEntity.status(saved.created()?201:200).cacheControl(CacheControl.noStore()).body(saved.note());
    }
    @DeleteMapping("/{id}") public ResponseEntity<Void> remove(@AuthenticationPrincipal LearningOwnerPrincipal user,@PathVariable String id) {
        service.remove(user.userId(),id);return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }
}
