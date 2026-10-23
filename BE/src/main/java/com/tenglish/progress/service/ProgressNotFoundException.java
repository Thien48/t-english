package com.tenglish.progress.service;

public class ProgressNotFoundException extends RuntimeException {
    public ProgressNotFoundException() {
        super("Learning progress not found.");
    }
}
