package com.tenglish.progress.api;

import com.tenglish.account.service.LocalAccountUnavailableException;
import com.tenglish.progress.service.StreakNotFoundException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = LessonActivityController.class)
class LessonActivityExceptionHandler {
    @ExceptionHandler({IllegalArgumentException.class, HttpMessageNotReadableException.class})
    ResponseEntity<ProblemDetail> invalid(Exception ignored) {
        return problem(HttpStatus.BAD_REQUEST, "Invalid lesson activity request.");
    }

    @ExceptionHandler({LocalAccountUnavailableException.class, StreakNotFoundException.class})
    ResponseEntity<ProblemDetail> unavailable(Exception ignored) {
        return problem(HttpStatus.UNAUTHORIZED, "Account unavailable.");
    }

    private ResponseEntity<ProblemDetail> problem(HttpStatus status, String detail) {
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(ProblemDetail.forStatusAndDetail(status, detail));
    }
}
