package com.tenglish.admin.service;

import com.tenglish.account.service.LearningOwnerPrincipal;
import java.io.Serializable;
import java.util.UUID;

public record AdminLearnerPrincipal(UUID adminId, UUID userId, String email, String displayName)
        implements LearningOwnerPrincipal, Serializable {
    @Override
    public String getName() {
        return adminId.toString();
    }

    public AdminPrincipal adminPrincipal() {
        return new AdminPrincipal(adminId, email, displayName);
    }
}
