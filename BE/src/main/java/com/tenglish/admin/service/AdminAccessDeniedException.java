package com.tenglish.admin.service;

public class AdminAccessDeniedException extends RuntimeException {
    public AdminAccessDeniedException(String message) { super(message); }
}
