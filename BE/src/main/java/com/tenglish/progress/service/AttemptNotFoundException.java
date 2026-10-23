package com.tenglish.progress.service;

public class AttemptNotFoundException extends RuntimeException {
    public AttemptNotFoundException() { super("Exercise attempt not found."); }
}
