package com.tenglish.admin.service;

import java.io.Serializable;
import java.security.Principal;
import java.util.UUID;

public record AdminPrincipal(UUID id, String email, String displayName) implements Principal, Serializable {
    @Override
    public String getName() {
        return id.toString();
    }
}
