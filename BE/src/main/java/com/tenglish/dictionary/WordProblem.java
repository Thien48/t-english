package com.tenglish.dictionary;
import org.springframework.http.HttpStatus;
public class WordProblem extends RuntimeException {
    private final HttpStatus status;
    public WordProblem(HttpStatus status,String message) { super(message); this.status=status; }
    public HttpStatus status() { return status; }
}
