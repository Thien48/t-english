package com.tenglish.progress.service;

public class StreakNotFoundException extends RuntimeException {
    public StreakNotFoundException() { super("Learning streak not found."); }
}
