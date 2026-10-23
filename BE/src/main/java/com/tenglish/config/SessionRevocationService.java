package com.tenglish.config;

import java.util.UUID;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.stereotype.Service;

@Service
public class SessionRevocationService {
    private final FindByIndexNameSessionRepository<? extends Session> sessions;

    SessionRevocationService(FindByIndexNameSessionRepository<? extends Session> sessions) {
        this.sessions = sessions;
    }

    public void revokeAll(UUID localUserId) {
        sessions.findByPrincipalName(localUserId.toString()).keySet().forEach(sessions::deleteById);
    }
}
