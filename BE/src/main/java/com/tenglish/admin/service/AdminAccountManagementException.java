package com.tenglish.admin.service;

import org.springframework.http.HttpStatus;

public class AdminAccountManagementException extends RuntimeException {
    private final HttpStatus status;
    public AdminAccountManagementException(HttpStatus status, String message) { super(message); this.status = status; }
    public HttpStatus status() { return status; }
}
