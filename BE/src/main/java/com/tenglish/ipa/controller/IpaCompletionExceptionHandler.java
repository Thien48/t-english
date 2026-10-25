package com.tenglish.ipa.controller;

import com.tenglish.account.service.LocalAccountUnavailableException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice(assignableTypes = IpaCompletionController.class)
public class IpaCompletionExceptionHandler {
    @ExceptionHandler({IllegalArgumentException.class, HttpMessageNotReadableException.class})
    ResponseEntity<ProblemDetail> invalid(Exception ignored) {
        return problem(HttpStatus.BAD_REQUEST, "Invalid IPA completion request.");
    }
    @ExceptionHandler(LocalAccountUnavailableException.class)
    ResponseEntity<ProblemDetail> unavailable(LocalAccountUnavailableException ignored) {
        return problem(HttpStatus.UNAUTHORIZED, "Account unavailable.");
    }
    private ResponseEntity<ProblemDetail> problem(HttpStatus status, String detail) {
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(ProblemDetail.forStatusAndDetail(status, detail));
    }
}
