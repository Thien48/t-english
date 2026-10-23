package com.tenglish.progress.api;

import com.tenglish.progress.service.ProgressConflictException;
import com.tenglish.progress.service.ProgressNotFoundException;
import com.tenglish.progress.service.ProgressValidationException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.http.converter.HttpMessageNotReadableException;

@RestControllerAdvice(assignableTypes = LearningProgressController.class)
public class ProgressExceptionHandler {
    @ExceptionHandler(ProgressValidationException.class)
    public ResponseEntity<ProblemDetail> invalid(ProgressValidationException exception) {
        return problem(HttpStatus.BAD_REQUEST, "Invalid progress request", exception.getMessage());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ProblemDetail> malformed(Exception exception) {
        return problem(HttpStatus.BAD_REQUEST, "Invalid progress request", "The progress request is malformed.");
    }

    @ExceptionHandler(ProgressNotFoundException.class)
    public ResponseEntity<ProblemDetail> missing(ProgressNotFoundException exception) {
        return problem(HttpStatus.NOT_FOUND, "Learning progress not found", exception.getMessage());
    }

    @ExceptionHandler(ProgressConflictException.class)
    public ResponseEntity<ProblemDetail> conflict(ProgressConflictException exception) {
        var detail = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, exception.getMessage());
        detail.setTitle("Learning progress conflict");
        detail.setProperty("currentVersion", exception.getCurrentVersion());
        return ResponseEntity.status(HttpStatus.CONFLICT).cacheControl(CacheControl.noStore()).body(detail);
    }

    private ResponseEntity<ProblemDetail> problem(HttpStatus status, String title, String message) {
        var detail = ProblemDetail.forStatusAndDetail(status, message);
        detail.setTitle(title);
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(detail);
    }
}
