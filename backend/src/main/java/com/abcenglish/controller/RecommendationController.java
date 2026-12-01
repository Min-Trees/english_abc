package com.abcenglish.controller;

import com.abcenglish.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
@CrossOrigin(origins = "*")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getRecommendations(
            @RequestParam(required = false) Long userId,
            Authentication authentication
    ) {
        Map<String, Object> data = recommendationService.getRecommendations(userId);
        return ResponseEntity.ok(data);
    }

    @GetMapping("/weekly-plan")
    public ResponseEntity<Map<String, Object>> getWeeklyPlan(
            @RequestParam(required = false) Long userId,
            Authentication authentication
    ) {
        Map<String, Object> plan = recommendationService.getWeeklyPlan(userId);
        return ResponseEntity.ok(plan);
    }
}
