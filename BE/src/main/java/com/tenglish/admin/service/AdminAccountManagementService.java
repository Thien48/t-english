package com.tenglish.admin.service;

import com.tenglish.account.repository.UserRoleRepository;
import com.tenglish.admin.api.AdminAccountPage;
import com.tenglish.admin.api.AdminAccountSummary;
import com.tenglish.config.SessionRevocationService;
import java.util.ArrayList;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminAccountManagementService {
    private static final Set<String> STATUSES = Set.of("active", "deleting", "disabled");
    private final JdbcTemplate jdbc;
    private final UserRoleRepository roles;
    private final SessionRevocationService sessions;

    public AdminAccountManagementService(JdbcTemplate jdbc, UserRoleRepository roles, SessionRevocationService sessions) {
        this.jdbc = jdbc; this.roles = roles; this.sessions = sessions;
    }

    @Transactional(readOnly = true)
    public AdminAccountPage list(String query, String role, String status, int page, int size) {
        if (page < 0 || size < 1 || size > 50) bad("Page must be non-negative and size must be between 1 and 50.");
        String normalizedRole = normalize(role);
        if (normalizedRole != null && !Set.of("USER", "ADMIN").contains(normalizedRole)) bad("Role must be USER or ADMIN.");
        String normalizedStatus = normalize(status);
        if (normalizedStatus != null) normalizedStatus = normalizedStatus.toLowerCase(Locale.ROOT);
        if (normalizedStatus != null && !STATUSES.contains(normalizedStatus)) bad("Invalid account status.");
        String normalizedQuery = query == null ? "" : query.trim();
        if (normalizedQuery.length() > 100) bad("Search query is too long.");

        var where = new StringBuilder(" FROM users u WHERE 1=1");
        var args = new ArrayList<Object>();
        if (!normalizedQuery.isEmpty()) {
            where.append(" AND (POSITION(? IN LOWER(COALESCE(u.display_name,''))) > 0 OR POSITION(? IN LOWER(COALESCE(u.contact_email,''))) > 0)");
            String term = normalizedQuery.toLowerCase(Locale.ROOT);
            args.add(term); args.add(term);
        }
        if (normalizedStatus != null) { where.append(" AND u.status=?"); args.add(normalizedStatus); }
        if (normalizedRole != null) {
            where.append(" AND EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role=?)");
            args.add(normalizedRole);
        }
        long total = jdbc.queryForObject("SELECT COUNT(*)" + where, Long.class, args.toArray());
        var pageArgs = new ArrayList<>(args); pageArgs.add(size); pageArgs.add((long) page * size);
        var items = jdbc.query("SELECT u.id,u.contact_email,u.display_name,u.status,u.created_at" + where
                + " ORDER BY u.created_at DESC,u.id LIMIT ? OFFSET ?", (result, row) -> new AdminAccountSummary(
                    result.getObject("id", UUID.class), result.getString("contact_email"), result.getString("display_name"),
                    result.getString("status"), roleNames(result.getObject("id", UUID.class)),
                    result.getTimestamp("created_at").toInstant()), pageArgs.toArray());
        return new AdminAccountPage(items, page, size, total, (long) (page + 1) * size < total);
    }

    @Transactional
    public void grantAdmin(UUID targetId, UUID grantorId) {
        lockAuthorization();
        requireActiveTarget(targetId);
        if (roles.grantAdmin(targetId, grantorId)) sessions.revokeAll(targetId);
    }

    @Transactional
    public void revokeAdmin(UUID targetId) {
        lockAuthorization();
        String status = requireTarget(targetId);
        if ("active".equals(status) && roles.findRoles(targetId).contains(com.tenglish.account.service.ApplicationRole.ADMIN)) {
            Integer activeAdmins = jdbc.queryForObject("SELECT COUNT(*) FROM users u JOIN user_roles r ON r.user_id=u.id "
                    + "WHERE u.status='active' AND r.role='ADMIN'", Integer.class);
            if (activeAdmins == null || activeAdmins <= 1) throw new AdminAccountManagementException(HttpStatus.CONFLICT,
                    "At least one active administrator must remain.");
        }
        if (roles.revokeAdmin(targetId)) sessions.revokeAll(targetId);
    }

    @Transactional
    public void ensureBootstrapAdmin(UUID userId) {
        lockAuthorization();
        requireActiveTarget(userId);
        roles.grantMandatoryUser(userId);
        roles.grantAdmin(userId, null);
    }

    private void lockAuthorization() { jdbc.queryForObject("SELECT id FROM authorization_lock WHERE id=1 FOR UPDATE", Short.class); }
    private void requireActiveTarget(UUID id) {
        if (!"active".equals(requireTarget(id))) throw new AdminAccountManagementException(HttpStatus.CONFLICT, "Target account is not active.");
    }
    private String requireTarget(UUID id) {
        var statuses = jdbc.query("SELECT status FROM users WHERE id=? FOR UPDATE", (result, row) -> result.getString(1), id);
        if (statuses.isEmpty()) throw new AdminAccountManagementException(HttpStatus.NOT_FOUND, "Account not found.");
        return statuses.getFirst();
    }
    private Set<String> roleNames(UUID id) {
        return roles.findRoles(id).stream().map(Enum::name).collect(java.util.stream.Collectors.toUnmodifiableSet());
    }
    private String normalize(String value) { return value == null || value.isBlank() ? null : value.trim().toUpperCase(Locale.ROOT); }
    private void bad(String message) { throw new AdminAccountManagementException(HttpStatus.BAD_REQUEST, message); }
}
