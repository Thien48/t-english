package com.tenglish.pronunciation;

import java.util.List;

public record PronunciationFeedback(double pronunciationScore, double accuracyScore,
        String confidence, List<PhonemeFeedback> phonemes) {
    public record PhonemeFeedback(String phoneme, double accuracyScore) {}
}
