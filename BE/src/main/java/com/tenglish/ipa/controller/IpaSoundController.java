package com.tenglish.ipa.controller;

import com.tenglish.ipa.domain.SoundCategory;
import com.tenglish.ipa.dto.IpaSoundResponse;
import com.tenglish.ipa.service.IpaSoundService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/ipa/sounds")
public class IpaSoundController {
    private final IpaSoundService service;

    public IpaSoundController(IpaSoundService service) {
        this.service = service;
    }

    @GetMapping
    public List<IpaSoundResponse> findAll(@RequestParam(required = false) SoundCategory category) {
        return service.findAll(category);
    }

    @GetMapping("/{id}")
    public IpaSoundResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }
}
