package com.tenglish.progress.api;

import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.progress.service.DailyGoalService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/v1/me/daily-goal")
public class DailyGoalController {
    private final DailyGoalService goals;

    public DailyGoalController(DailyGoalService goals) { this.goals = goals; }

    public record Response(Integer goal, int completedToday, String learningDate) {}

    @GetMapping
    ResponseEntity<Response> get(@AuthenticationPrincipal LocalUserPrincipal principal) {
        return body(goals.get(principal.userId()));
    }

    /** Accepts exactly {"goal": 1|2|3|null}. */
    @PutMapping
    ResponseEntity<Response> set(@AuthenticationPrincipal LocalUserPrincipal principal, @RequestBody JsonNode body) {
        if (body == null || !body.isObject() || body.size() != 1 || !body.has("goal")) throw new IllegalArgumentException("Accept only a goal.");
        JsonNode goal = body.get("goal");
        Integer value;
        if (goal.isNull()) value = null;
        else if (goal.isIntegralNumber() && goal.canConvertToInt()) value = goal.intValue();
        else throw new IllegalArgumentException("Goal must be 1, 2, 3 or null.");
        return body(goals.set(principal.userId(), value));
    }

    private static ResponseEntity<Response> body(DailyGoalService.DailyGoal goal) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(new Response(goal.goal(), goal.completedToday(), goal.learningDate().toString()));
    }
}
