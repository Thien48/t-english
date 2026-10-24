package com.tenglish.pronunciation;

import org.springframework.http.CacheControl;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = PronunciationFeedbackController.class)
public class PronunciationFeedbackExceptionHandler {
    @ExceptionHandler(PronunciationFeedbackException.class)
    ResponseEntity<ProblemDetail> handle(PronunciationFeedbackException exception) {
        var detail = ProblemDetail.forStatusAndDetail(exception.status(), exception.getMessage());
        detail.setTitle("Pronunciation feedback unavailable");
        return ResponseEntity.status(exception.status()).cacheControl(CacheControl.noStore()).body(detail);
    }
}
