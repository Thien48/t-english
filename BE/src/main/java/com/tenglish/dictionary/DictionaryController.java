package com.tenglish.dictionary;
import com.tenglish.account.service.LearningOwnerPrincipal;
import com.tenglish.vocabulary.notes.WordNotesService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
@RestController
@RequestMapping("/api/v1/dictionary")
public class DictionaryController {
    private final DictionaryService dictionary;private final WordNotesService owners;
    public DictionaryController(DictionaryService dictionary,WordNotesService owners){this.dictionary=dictionary;this.owners=owners;}
    @GetMapping("/senses") public ResponseEntity<DictionaryService.Senses> senses(@AuthenticationPrincipal LearningOwnerPrincipal user,HttpServletRequest request,@RequestParam String term,@RequestParam(defaultValue="en") String locale) {
        if(user!=null) owners.requireActive(user.userId(),false);
        String client=user==null ? "ip:"+request.getRemoteAddr() : "user:"+user.userId();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(dictionary.senses(client,term,locale));
    }
    @GetMapping public ResponseEntity<DictionaryEntry> get(@AuthenticationPrincipal LearningOwnerPrincipal user,HttpServletRequest request,@RequestParam String term,@RequestParam(defaultValue="en")String locale){
        if(user!=null) owners.requireActive(user.userId(),false);
        String client=user==null ? "ip:"+request.getRemoteAddr() : "user:"+user.userId();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(dictionary.lookup(client,term,locale));
    }
}
