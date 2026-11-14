package com.tenglish.account.service;

import com.tenglish.account.repository.UserAccountRepository;
import com.tenglish.config.SessionRevocationService;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import java.sql.Timestamp;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AccountDeletionService {
    private static final Logger log = LoggerFactory.getLogger(AccountDeletionService.class);
    static final Duration RETENTION = Duration.ofDays(30);
    static final int PURGE_BATCH_SIZE = 100;

    private final UserAccountRepository users;
    private final SessionRevocationService sessions;
    private final JdbcTemplate jdbc;
    private final Clock clock;

    public AccountDeletionService(UserAccountRepository users, SessionRevocationService sessions,
            JdbcTemplate jdbc, Clock clock) {
        this.users = users;
        this.sessions = sessions;
        this.jdbc = jdbc;
        this.clock = clock;
    }

    @Transactional
    public void requestDeletion(UUID userId) {
        var user = users.findByIdForUpdate(userId).orElseThrow(LocalAccountUnavailableException::new);
        if (!"active".equals(user.getStatus()) && !"deleting".equals(user.getStatus()))
            throw new LocalAccountUnavailableException();
        user.beginDeletion(clock.instant());
        users.saveAndFlush(user);
        sessions.revokeAll(userId);
    }

    @Transactional
    public void purgeExpiredAccounts() {
        Instant cutoff = clock.instant().minus(RETENTION);
        int purged = jdbc.update("""
                WITH candidates AS (
                    SELECT id FROM users
                    WHERE status = 'deleting' AND deletion_requested_at <= ?
                    ORDER BY deletion_requested_at, id
                    LIMIT ?
                    FOR UPDATE SKIP LOCKED
                )
                DELETE FROM users AS account USING candidates
                WHERE account.id = candidates.id
                """, Timestamp.from(cutoff), PURGE_BATCH_SIZE);
        if (purged > 0) log.atInfo().addKeyValue("event", "accounts_purged")
                .addKeyValue("purged_count", purged).log("Expired accounts purged");
    }
}
