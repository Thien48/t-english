package com.tenglish.progress.service;

public class ProgressConflictException extends RuntimeException {
    private final long currentVersion;

    public ProgressConflictException(long currentVersion) {
        super("Progress changed. Fetch the latest version before retrying.");
        this.currentVersion = currentVersion;
    }

    public long getCurrentVersion() {
        return currentVersion;
    }
}
