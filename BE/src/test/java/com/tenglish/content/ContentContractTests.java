package com.tenglish.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import com.tenglish.content.contract.ContentLocaleFallback;
import com.tenglish.content.contract.ExerciseAnswer;
import com.tenglish.content.contract.ExerciseGradingSchema;
import com.tenglish.content.contract.LessonResumePosition;
import java.io.InputStream;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;

class ContentContractTests {
    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void loadsDeterministicFixtureAndResolvesMissingSpanishTranslation() throws Exception {
        JsonNode fixture = readFixture("content-fixtures.json");
        ExerciseAnswer answer = mapper.treeToValue(fixture.path("exercise").path("answer"), ExerciseAnswer.class);
        ExerciseGradingSchema grading = mapper.treeToValue(
                fixture.path("exercise").path("grading"), ExerciseGradingSchema.class);
        LessonResumePosition resume = mapper.treeToValue(
                fixture.path("lesson").path("resumeSchema"), LessonResumePosition.class);

        assertThat(answer.type()).isEqualTo(ExerciseAnswer.Type.CHOICE);
        assertThat(grading.mode()).isEqualTo(ExerciseGradingSchema.Mode.EXACT_CHOICE);
        assertThat(resume.stepKey()).isEqualTo("practice.sound-1");
        assertThat(ContentLocaleFallback.select("es", Set.of("en", "vi"))).contains("en");
        assertThat(ContentLocaleFallback.select("vi", Set.of("en", "vi"))).contains("vi");
        assertThat(ContentLocaleFallback.select("es", Set.of())).isEmpty();
    }

    @Test
    void rejectsMalformedAnswerAndResumeFixtures() throws Exception {
        JsonNode invalid = readFixture("invalid-content-contracts.json");
        assertThatThrownBy(() -> mapper.treeToValue(invalid.path("answer"), ExerciseAnswer.class))
                .hasRootCauseInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> mapper.treeToValue(invalid.path("resume"), LessonResumePosition.class))
                .hasRootCauseInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new ExerciseGradingSchema(1, ExerciseGradingSchema.Mode.EXACT_CHOICE, List.of()))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> ContentLocaleFallback.select("fr", Set.of("en")))
                .isInstanceOf(IllegalArgumentException.class);
    }

    private JsonNode readFixture(String name) throws Exception {
        try (InputStream input = getClass().getResourceAsStream("/fixtures/content/" + name)) {
            if (input == null) throw new IllegalStateException("Missing content contract fixture: " + name);
            return mapper.readTree(input);
        }
    }
}
