package com.tenglish.ipa.service;

import com.tenglish.account.service.LocalAccountUnavailableException;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IpaCompletionService {
    public static final Set<String> SOUND_KEYS = Set.of(
        "i-long","i-short","e","ae","uh","a-long","o-short","o-long",
        "u-short","u-long","er-long","schwa","ei","ai","oi","ou","au","ia","ea","ua",
        "f","v","th-voiceless","th-voiced","s","z","sh","zh","h",
        "p","b","t","d","k","g","ch","jh","r","y","w","l","m","n","ng");
    private final JdbcTemplate jdbc;
    public IpaCompletionService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Transactional(readOnly = true)
    public List<String> list(UUID owner) {
        requireActive(owner, false);
        return jdbc.query("""
            SELECT done.sound_key FROM ipa_completions done JOIN users owner ON owner.id = done.user_id
            WHERE done.user_id = ? AND owner.status = 'active' ORDER BY done.sound_key
            """, (row, index) -> row.getString(1), owner);
    }

    @Transactional
    public void setCompleted(UUID owner, String key, boolean completed) {
        if (!SOUND_KEYS.contains(key)) throw new IllegalArgumentException("Unsupported IPA sound key.");
        // Shares the owner-row lock with account deletion. No stale ORM account
        // write or child insert can reactivate/recreate a deleting owner.
        requireActive(owner, true);
        if (!completed) {
            jdbc.update("DELETE FROM ipa_completions WHERE user_id = ? AND sound_key = ?", owner, key);
        } else {
            // The owner lock serializes check/insert on both PostgreSQL and H2.
            Integer existing = jdbc.queryForObject("SELECT COUNT(*) FROM ipa_completions WHERE user_id = ? AND sound_key = ?", Integer.class, owner, key);
            if (existing == null || existing == 0) jdbc.update("INSERT INTO ipa_completions (user_id, sound_key) VALUES (?, ?)", owner, key);
        }
    }

    private void requireActive(UUID owner, boolean lock) {
        var states = jdbc.query("SELECT status FROM users WHERE id = ?" + (lock ? " FOR UPDATE" : ""),
                (row, index) -> row.getString(1), owner);
        if (states.isEmpty() || !"active".equals(states.getFirst())) throw new LocalAccountUnavailableException();
    }
}
