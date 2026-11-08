package com.tenglish.vocabulary.notes;
import static org.assertj.core.api.Assertions.*;
import java.sql.DriverManager;
import java.util.UUID;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.*;

class WordPartOfSpeechMigrationTests {
    @Test void v15PreservesOldNotesAndDefaultsToUnknown() throws Exception {
        String url=System.getenv("UPGRADE_DB_URL");
        Assumptions.assumeTrue(url!=null && url.equals("jdbc:postgresql://127.0.0.1:55417/tenglish_pos_v15_test"),"Approved disposable target only");
        String user=System.getenv("TEST_DB_USERNAME"),password=System.getenv("TEST_DB_PASSWORD");
        String schema="pos_upgrade_"+UUID.randomUUID().toString().replace("-","");
        Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema).target("14").load().migrate();
        UUID owner=UUID.randomUUID(),note=UUID.randomUUID();
        try(var c=DriverManager.getConnection(url,user,password);var q=c.createStatement()) {
            c.setSchema(schema);
            q.executeUpdate("INSERT INTO users(id,preferred_language,status,created_at,updated_at) VALUES('"+owner+"','vi','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
            q.executeUpdate("INSERT INTO word_notes(id,user_id,normalized_term,term,meaning_en,meaning_vi) VALUES('"+note+"','"+owner+"','temperature','temperature','a measure of heat','nhiệt độ')");
        }
        var flyway=Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema).load();
        assertThat(flyway.migrate().migrationsExecuted).isEqualTo(1);
        flyway.validate();assertThat(flyway.migrate().migrationsExecuted).isZero();
        try(var c=DriverManager.getConnection(url,user,password);var q=c.createStatement()) {
            c.setSchema(schema);
            try(var r=q.executeQuery("SELECT meaning_en,meaning_vi,part_of_speech FROM word_notes WHERE id='"+note+"'")) {
                assertThat(r.next()).isTrue();assertThat(r.getString(1)).isEqualTo("a measure of heat");
                assertThat(r.getString(2)).isEqualTo("nhiệt độ");assertThat(r.getString(3)).isEmpty();assertThat(r.next()).isFalse();
            }
            assertThatThrownBy(()->q.executeUpdate("UPDATE word_notes SET part_of_speech=NULL WHERE id='"+note+"'")).isInstanceOf(java.sql.SQLException.class);
        }
    }
}
