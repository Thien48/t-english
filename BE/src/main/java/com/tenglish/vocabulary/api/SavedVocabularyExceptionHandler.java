package com.tenglish.vocabulary.api;

import com.tenglish.vocabulary.service.SavedVocabularyValidationException;
import com.tenglish.vocabulary.service.VocabularyNotFoundException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = SavedVocabularyController.class)
public class SavedVocabularyExceptionHandler {
    @ExceptionHandler(SavedVocabularyValidationException.class)
    public ResponseEntity<ProblemDetail> invalid(SavedVocabularyValidationException exception) {
        return problem(HttpStatus.BAD_REQUEST, "Invalid saved vocabulary request", exception.getMessage());
    }

    @ExceptionHandler(VocabularyNotFoundException.class)
    public ResponseEntity<ProblemDetail> missing(VocabularyNotFoundException exception) {
        return problem(HttpStatus.NOT_FOUND, "Vocabulary not found", exception.getMessage());
    }

    private ResponseEntity<ProblemDetail> problem(HttpStatus status, String title, String message) {
        var detail = ProblemDetail.forStatusAndDetail(status, message);
        detail.setTitle(title);
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(detail);
    }
}
