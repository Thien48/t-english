package com.tenglish.vocabulary.service;

public class VocabularyNotFoundException extends RuntimeException {
    public VocabularyNotFoundException() {
        super("Vocabulary was not found.");
    }
}
