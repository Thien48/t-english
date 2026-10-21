package com.tenglish.ipa.service;

public class SoundNotFoundException extends RuntimeException {
    public SoundNotFoundException(Long id) {
        super("IPA sound " + id + " was not found.");
    }
}
