package com.tenglish.account.repository;

import com.tenglish.account.service.ApplicationRole;
import java.sql.Timestamp;
import java.time.Clock;
import java.util.EnumSet;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRoleRepository {
    private final JdbcTemplate jdbc;
    private final Clock clock;

    public UserRoleRepository(JdbcTemplate jdbc, Clock clock) { this.jdbc = jdbc; this.clock = clock; }

    public Set<ApplicationRole> findRoles(UUID userId) {
        var roles = EnumSet.noneOf(ApplicationRole.class);
        jdbc.queryForList("SELECT role FROM user_roles WHERE user_id=? ORDER BY role", String.class, userId)
                .forEach(role -> roles.add(ApplicationRole.valueOf(role)));
        return Set.copyOf(roles);
    }

    public void grantMandatoryUser(UUID userId) {
        jdbc.update("INSERT INTO user_roles (user_id,role,granted_at,granted_by_user_id) "
                + "SELECT ?, 'USER', ?, NULL WHERE NOT EXISTS "
                + "(SELECT 1 FROM user_roles WHERE user_id=? AND role='USER')",
                userId, Timestamp.from(clock.instant()), userId);
    }

    public boolean grantAdmin(UUID userId, UUID grantorId) {
        return jdbc.update("INSERT INTO user_roles (user_id,role,granted_at,granted_by_user_id) "
                + "SELECT ?, 'ADMIN', ?, ? WHERE NOT EXISTS "
                + "(SELECT 1 FROM user_roles WHERE user_id=? AND role='ADMIN')",
                userId, Timestamp.from(clock.instant()), grantorId, userId) == 1;
    }

    public boolean revokeAdmin(UUID userId) {
        return jdbc.update("DELETE FROM user_roles WHERE user_id=? AND role='ADMIN'", userId) == 1;
    }
}
