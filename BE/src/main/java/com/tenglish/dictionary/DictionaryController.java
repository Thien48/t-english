package com.tenglish.dictionary;
import com.tenglish.account.service.LearningOwnerPrincipal;
import com.tenglish.vocabulary.notes.WordNotesService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/v1/dictionary")
public class DictionaryController {
    private final DictionaryService dictionary;private final WordNotesService owners;
    public DictionaryController(DictionaryService dictionary,WordNotesService owners){this.dictionary=dictionary;this.owners=owners;}
    @GetMapping public ResponseEntity<DictionaryEntry> get(@AuthenticationPrincipal LearningOwnerPrincipal user,@RequestParam String term,@RequestParam(defaultValue="en")String locale){
        owners.requireActive(user.userId(),false);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(dictionary.lookup(user.userId(),term,locale));
    }
}
