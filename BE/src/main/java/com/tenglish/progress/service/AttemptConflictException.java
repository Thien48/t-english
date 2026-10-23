package com.tenglish.progress.service;

public class AttemptConflictException extends RuntimeException {
    public AttemptConflictException() { super("The idempotency key was already used for a different submission."); }
}
