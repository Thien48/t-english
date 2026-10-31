package com.tenglish.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.tenglish.admin.service.AdminLearnerPrincipal;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

class SecurityConfigTests {
    @Test
    void adminLearnerRetainsMandatoryLearnerAuthority() {
        var principal = new AdminLearnerPrincipal(UUID.randomUUID(), UUID.randomUUID(), "admin@example.test", "Admin");

        assertThat(SecurityConfig.authoritiesFor(principal)).extracting(SimpleGrantedAuthority::getAuthority)
                .containsExactlyInAnyOrder("ROLE_ADMIN", "ROLE_USER", "VOCABULARY_OWNER");
    }
}
