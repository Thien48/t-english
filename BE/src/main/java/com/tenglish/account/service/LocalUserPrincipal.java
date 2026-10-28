package com.tenglish.account.service;

import java.io.Serializable;
import java.security.Principal;
import java.util.Set;
import java.util.UUID;

public record LocalUserPrincipal(UUID userId, Set<ApplicationRole> roles) implements LearningOwnerPrincipal, Serializable {
    public LocalUserPrincipal {
        roles = Set.copyOf(roles);
    }

    @Override
    public String getName() {
        return userId.toString();
    }
}
