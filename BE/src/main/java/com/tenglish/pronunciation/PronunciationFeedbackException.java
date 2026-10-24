package com.tenglish.pronunciation;

import org.springframework.http.HttpStatus;

public class PronunciationFeedbackException extends RuntimeException {
    private final HttpStatus status;
    public PronunciationFeedbackException(HttpStatus status, String message) { super(message); this.status = status; }
    public HttpStatus status() { return status; }
}
