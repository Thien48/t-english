package com.tenglish.ipa.dto;

import com.tenglish.ipa.domain.SoundCategory;
import java.util.List;

public record IpaSoundResponse(
        Long id,
        String symbol,
        SoundCategory category,
        List<String> examples,
        Instructions instructions
) {
    public record Instructions(String en, String vi, String es) {}
}
