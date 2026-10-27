package com.tenglish.vocabulary.notes;
import com.tenglish.account.service.LocalAccountUnavailableException;
import com.tenglish.dictionary.*;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;
@RestControllerAdvice(assignableTypes={WordNotesController.class,DictionaryController.class})
public class WordNotesExceptionHandler {
    @ExceptionHandler(IllegalArgumentException.class) ResponseEntity<ProblemDetail> invalid(IllegalArgumentException ignored){return problem(HttpStatus.BAD_REQUEST,"Invalid word request.");}
    @ExceptionHandler(HttpMessageNotReadableException.class) ResponseEntity<ProblemDetail> malformed(HttpMessageNotReadableException ignored){return problem(HttpStatus.BAD_REQUEST,"Invalid word request.");}
    @ExceptionHandler(LocalAccountUnavailableException.class) ResponseEntity<ProblemDetail> unavailable(){return problem(HttpStatus.UNAUTHORIZED,"Account unavailable.");}
    @ExceptionHandler(WordProblem.class) ResponseEntity<ProblemDetail> provider(WordProblem failure){return problem(failure.status(),failure.getMessage());}
    private ResponseEntity<ProblemDetail> problem(HttpStatus status,String title){return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(ProblemDetail.forStatusAndDetail(status,title));}
}
