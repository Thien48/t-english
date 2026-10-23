package com.tenglish.account.service;

public class LocalAccountUnavailableException extends RuntimeException {
    public LocalAccountUnavailableException() {
        super("Local account is unavailable");
    }
}
