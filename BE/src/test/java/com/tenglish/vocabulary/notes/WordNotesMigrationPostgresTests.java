package com.tenglish.vocabulary.notes;
import static org.assertj.core.api.Assertions.*;
import java.sql.DriverManager;
import java.util.UUID;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.*;
class WordNotesMigrationPostgresTests {
    @Test void v13PreservesExistingOwnerAndCompletionAcrossUpgrade()throws Exception{
        String url=System.getenv("UPGRADE_DB_URL");
        Assumptions.assumeTrue(url!=null && url.startsWith("jdbc:postgresql://127.0.0.1:"),"Approved disposable PostgreSQL only");
        String user=System.getenv("TEST_DB_USERNAME"),password=System.getenv("TEST_DB_PASSWORD");
        String schema="word_upgrade_"+UUID.randomUUID().toString().replace("-","");
        var baseline=Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema).target("12").load();baseline.migrate();
        UUID owner=UUID.randomUUID();
        try(var connection=DriverManager.getConnection(url,user,password);var statement=connection.createStatement()){
            connection.setSchema(schema);
            statement.executeUpdate("INSERT INTO users(id,preferred_language,status,created_at,updated_at) VALUES('"+owner+"','vi','active',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
            statement.executeUpdate("INSERT INTO ipa_completions(user_id,sound_key) VALUES('"+owner+"','e')");
        }
        var latest=Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema).target("13").load();assertThat(latest.migrate().migrationsExecuted).isEqualTo(1);latest.validate();assertThat(latest.migrate().migrationsExecuted).isZero();
        try(var connection=DriverManager.getConnection(url,user,password);var statement=connection.createStatement()){
            connection.setSchema(schema);
            try(var row=statement.executeQuery("SELECT preferred_language,status FROM users WHERE id='"+owner+"'")){assertThat(row.next()).isTrue();assertThat(row.getString(1)).isEqualTo("vi");assertThat(row.getString(2)).isEqualTo("active");}
            try(var row=statement.executeQuery("SELECT sound_key FROM ipa_completions WHERE user_id='"+owner+"'")){assertThat(row.next()).isTrue();assertThat(row.getString(1)).isEqualTo("e");}
            try(var row=statement.executeQuery("SELECT COUNT(*) FROM word_notes")){row.next();assertThat(row.getInt(1)).isZero();}
        }
    }
}
