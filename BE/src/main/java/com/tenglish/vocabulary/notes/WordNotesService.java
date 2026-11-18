package com.tenglish.vocabulary.notes;

import com.tenglish.account.service.LocalAccountUnavailableException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WordNotesService {
    public record Note(UUID id, String term, String ipa, String meaningEn, String meaningVi, String meaningEs, String example,
                       String sourceTitle, String sourceUrl, String licenseName, String licenseUrl, String translationSource, Instant createdAt, String partOfSpeech,
                       LocalDate reviewDueOn, int reviewIntervalDays, int reviewRepetitions) {}
    public record ReviewSummary(int dueToday, int total, LocalDate today) {}
    public record ReviewCard(Note note, java.util.Map<String,Integer> reviewPreview) {}
    public record ReviewQueue(List<ReviewCard> items, int dueToday, LocalDate today) {}
    public record Page(List<Note> items, int page, int size, boolean hasMore) {}
    public record Saved(Note note, boolean created) {}
    private final JdbcTemplate jdbc; private final Clock clock;
    public WordNotesService(JdbcTemplate jdbc, Clock clock) { this.jdbc = jdbc; this.clock = clock; }
    public void requireActive(UUID owner, boolean lock) {
        var states = jdbc.query("SELECT status FROM users WHERE id=?" + (lock ? " FOR UPDATE" : ""), (row,index) -> row.getString(1), owner);
        if (states.isEmpty() || !"active".equals(states.getFirst())) throw new LocalAccountUnavailableException();
    }
    @Transactional(readOnly = true)
    public Page list(UUID owner, String term, int page, int size) {
        requireActive(owner,false);
        if (page < 0 || page > 100_000 || size < 1 || size > 100) throw new IllegalArgumentException("Invalid pagination.");
        String normalized = term == null ? null : WordData.normalized(term);
        var found = normalized == null
            ? jdbc.query("SELECT n.* FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=? AND u.status='active' ORDER BY n.created_at DESC,n.id DESC LIMIT ? OFFSET ?", this::map, owner,size+1,(long)page*size)
            : jdbc.query("SELECT n.* FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=? AND u.status='active' AND n.normalized_term=? ORDER BY n.created_at DESC,n.id DESC LIMIT ? OFFSET ?", this::map,owner,normalized,size+1,(long)page*size);
        return new Page(List.copyOf(found.subList(0,Math.min(size,found.size()))),page,size,found.size()>size);
    }
    @Transactional
    public Saved save(UUID owner, WordData.Input input) {
        String normalized = WordData.normalized(input.term());
        requireActive(owner,true); // Same owner-row lock as account deletion.
        var existing = jdbc.query("SELECT * FROM word_notes WHERE user_id=? AND normalized_term=?",this::map,owner,normalized);
        if (!existing.isEmpty()) return new Saved(existing.getFirst(),false);
        UUID id = UUID.randomUUID(); Instant now = clock.instant();
        jdbc.update("""
            INSERT INTO word_notes(id,user_id,normalized_term,term,ipa,meaning_en,meaning_vi,meaning_es,example,source_title,source_url,license_name,license_url,translation_source,created_at,part_of_speech,review_due_on)
            VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, id,owner,normalized,input.term(),input.ipa(),input.meaningEn(),input.meaningVi(),input.meaningEs(),input.example(),input.sourceTitle(),input.sourceUrl(),input.licenseName(),input.licenseUrl(),input.translationSource(),Timestamp.from(now),input.partOfSpeech(),
            java.sql.Date.valueOf(today(owner))); // A new word is due on the learner's own today, not the database server's date.
        return new Saved(jdbc.queryForObject("SELECT * FROM word_notes WHERE id=? AND user_id=?",this::map,id,owner),true);
    }
    @Transactional
    public void remove(UUID owner,String rawId) {
        UUID id;
        try { id=UUID.fromString(rawId); } catch (RuntimeException invalid) { throw new IllegalArgumentException("Invalid note ID."); }
        requireActive(owner,true);
        jdbc.update("DELETE FROM word_notes WHERE id=? AND user_id=?",id,owner);
    }
    @Transactional(readOnly = true)
    public Note get(UUID owner, UUID id) {
        requireActive(owner,false);
        return jdbc.query("SELECT n.* FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.id=? AND n.user_id=? AND u.status='active'",this::map,id,owner).stream().findFirst()
            .orElseThrow(()->new com.tenglish.dictionary.WordProblem(org.springframework.http.HttpStatus.NOT_FOUND,"Word not found."));
    }
    @Transactional
    public Note fillPartOfSpeech(UUID owner, UUID id, String expectedDefinition, String part) {
        requireActive(owner,true);
        String validated = WordData.partOfSpeech(part);
        jdbc.update("UPDATE word_notes SET part_of_speech=? WHERE id=? AND user_id=? AND part_of_speech='' AND meaning_en=?",validated,id,owner,expectedDefinition);
        return get(owner,id);
    }
    /** The learner's local date: profile time zone, or UTC when it is unset or invalid (same rule as the streak). */
    LocalDate today(UUID owner) {
        var zones = jdbc.query("SELECT timezone FROM users WHERE id=?", (row, index) -> row.getString(1), owner);
        ZoneId zone = ZoneOffset.UTC;
        if (!zones.isEmpty() && zones.getFirst() != null) {
            try { zone = ZoneId.of(zones.getFirst()); } catch (DateTimeException invalid) { zone = ZoneOffset.UTC; }
        }
        return clock.instant().atZone(zone).toLocalDate();
    }
    private int countDue(UUID owner, LocalDate today) {
        Integer due = jdbc.queryForObject("SELECT COUNT(*) FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=? AND u.status='active' AND n.review_due_on<=?",
            Integer.class, owner, java.sql.Date.valueOf(today));
        return due == null ? 0 : due;
    }
    @Transactional(readOnly = true)
    public ReviewSummary reviewSummary(UUID owner) {
        requireActive(owner,false);
        LocalDate today = today(owner);
        Integer total = jdbc.queryForObject("SELECT COUNT(*) FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=? AND u.status='active'", Integer.class, owner);
        return new ReviewSummary(countDue(owner, today), total == null ? 0 : total, today);
    }
    /** Only words due on or before the learner's today, oldest due first. */
    @Transactional(readOnly = true)
    public ReviewQueue reviewQueue(UUID owner, int size) {
        requireActive(owner,false);
        if (size < 1 || size > 50) throw new IllegalArgumentException("Invalid pagination.");
        LocalDate today = today(owner);
        var items = jdbc.query("SELECT n.* FROM word_notes n JOIN users u ON u.id=n.user_id WHERE n.user_id=? AND u.status='active' AND n.review_due_on<=? ORDER BY n.review_due_on,n.created_at,n.id LIMIT ?",
            (row, index) -> {
                var state = new ReviewSchedule.State(row.getInt("review_repetitions"), row.getInt("review_interval_days"), row.getInt("review_ease_permille"), row.getInt("review_lapses"));
                var preview = new java.util.LinkedHashMap<String,Integer>();
                for (var rating : ReviewSchedule.Rating.values()) preview.put(rating.json(), ReviewSchedule.next(state, rating).intervalDays());
                return new ReviewCard(map(row, index), java.util.Collections.unmodifiableMap(preview));
            }, owner, java.sql.Date.valueOf(today), size);
        return new ReviewQueue(List.copyOf(items), countDue(owner, today), today);
    }
    /** Apply a rating under the owner-row lock. A word that is not due (double submit, stale tab) is a 409. */
    @Transactional
    public Note review(UUID owner, String rawId, ReviewSchedule.Rating rating) {
        UUID id;
        try { id=UUID.fromString(rawId); } catch (RuntimeException invalid) { throw new IllegalArgumentException("Invalid note ID."); }
        requireActive(owner,true);
        var rows = jdbc.query("SELECT review_due_on,review_repetitions,review_interval_days,review_ease_permille,review_lapses FROM word_notes WHERE id=? AND user_id=?",
            (row, index) -> new Object[] { row.getObject(1, LocalDate.class), new ReviewSchedule.State(row.getInt(2), row.getInt(3), row.getInt(4), row.getInt(5)) }, id, owner);
        if (rows.isEmpty()) throw new com.tenglish.dictionary.WordProblem(org.springframework.http.HttpStatus.NOT_FOUND,"Word not found.");
        LocalDate today = today(owner);
        if (((LocalDate) rows.getFirst()[0]).isAfter(today)) throw new com.tenglish.dictionary.WordProblem(org.springframework.http.HttpStatus.CONFLICT,"Word is not due for review.");
        var next = ReviewSchedule.next((ReviewSchedule.State) rows.getFirst()[1], rating);
        jdbc.update("UPDATE word_notes SET review_due_on=?,review_repetitions=?,review_interval_days=?,review_ease_permille=?,review_lapses=?,last_reviewed_at=? WHERE id=? AND user_id=?",
            java.sql.Date.valueOf(ReviewSchedule.dueOn(today, next)), next.repetitions(), next.intervalDays(), next.easePermille(), next.lapses(), Timestamp.from(clock.instant()), id, owner);
        return jdbc.queryForObject("SELECT * FROM word_notes WHERE id=? AND user_id=?",this::map,id,owner);
    }
    private Note map(ResultSet row,int index) throws SQLException {
        return new Note(row.getObject("id",UUID.class),row.getString("term"),row.getString("ipa"),row.getString("meaning_en"),row.getString("meaning_vi"),row.getString("meaning_es"),
            row.getString("example"),row.getString("source_title"),row.getString("source_url"),row.getString("license_name"),row.getString("license_url"),row.getString("translation_source"),row.getTimestamp("created_at").toInstant(),row.getString("part_of_speech"),
            row.getObject("review_due_on",LocalDate.class),row.getInt("review_interval_days"),row.getInt("review_repetitions"));
    }
}
