package com.tenglish.ipa.controller;

import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.ipa.service.IpaCompletionService;
import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/v1/me/ipa-completions")
public class IpaCompletionController {
    private final IpaCompletionService completions;
    public IpaCompletionController(IpaCompletionService completions) { this.completions = completions; }
    public record Response(List<String> completedSoundKeys) {}

    @GetMapping
    ResponseEntity<Response> list(@AuthenticationPrincipal LocalUserPrincipal principal) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new Response(completions.list(principal.userId())));
    }

    @PutMapping("/{soundKey}")
    ResponseEntity<Void> set(@AuthenticationPrincipal LocalUserPrincipal principal,
            @PathVariable String soundKey, @RequestBody JsonNode body) {
        if (body == null || !body.isObject() || body.size() != 1 || !body.has("completed") || !body.get("completed").isBoolean())
            throw new IllegalArgumentException("Accept only a completed boolean.");
        completions.setCompleted(principal.userId(), soundKey, body.get("completed").booleanValue());
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }
}
