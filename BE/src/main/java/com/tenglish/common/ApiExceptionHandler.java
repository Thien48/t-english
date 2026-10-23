package com.tenglish.common;

import com.tenglish.account.service.ProfileUpdateException;
import com.tenglish.ipa.service.SoundNotFoundException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(SoundNotFoundException.class)
    public ProblemDetail handleNotFound(SoundNotFoundException exception) {
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
        problem.setTitle("IPA sound not found");
        return problem;
    }

    @ExceptionHandler(ProfileUpdateException.class)
    public ResponseEntity<ProblemDetail> handleInvalidProfileUpdate(ProfileUpdateException exception) {
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
        problem.setTitle("Invalid profile update");
        return ResponseEntity.badRequest().cacheControl(CacheControl.noStore()).body(problem);
    }
}
