package com.tenglish.progress.api;

import com.tenglish.progress.service.AttemptConflictException;
import com.tenglish.progress.service.AttemptNotFoundException;
import com.tenglish.progress.service.AttemptValidationException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice(assignableTypes = ExerciseAttemptController.class)
public class ExerciseAttemptExceptionHandler {
    @ExceptionHandler(AttemptValidationException.class)
    ResponseEntity<ProblemDetail> invalid(AttemptValidationException exception) {
        return problem(HttpStatus.BAD_REQUEST, "Invalid exercise attempt", exception.getMessage());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<ProblemDetail> malformed(Exception exception) {
        return problem(HttpStatus.BAD_REQUEST, "Invalid exercise attempt", "The exercise attempt request is malformed.");
    }

    @ExceptionHandler(AttemptNotFoundException.class)
    ResponseEntity<ProblemDetail> missing(AttemptNotFoundException exception) {
        return problem(HttpStatus.NOT_FOUND, "Exercise attempt not found", exception.getMessage());
    }

    @ExceptionHandler(AttemptConflictException.class)
    ResponseEntity<ProblemDetail> conflict(AttemptConflictException exception) {
        return problem(HttpStatus.CONFLICT, "Idempotency conflict", exception.getMessage());
    }

    private ResponseEntity<ProblemDetail> problem(HttpStatus status, String title, String message) {
        var detail = ProblemDetail.forStatusAndDetail(status, message);
        detail.setTitle(title);
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(detail);
    }
}
