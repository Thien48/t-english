package com.tenglish.pronunciation;

public interface PronunciationProvider {
    PronunciationFeedback assess(byte[] audio, String contentType, String referenceText);
}
