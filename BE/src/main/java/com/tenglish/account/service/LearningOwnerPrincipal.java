package com.tenglish.account.service;

import java.security.Principal;
import java.util.UUID;

public interface LearningOwnerPrincipal extends Principal {
    UUID userId();
}
