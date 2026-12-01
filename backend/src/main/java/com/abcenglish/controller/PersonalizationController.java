package com.abcenglish.controller;

import com.abcenglish.dto.ApiResponse;
import com.abcenglish.entity.UserLearningProfile;
import com.abcenglish.entity.UserMistake;
import com.abcenglish.service.JwtService;
import com.abcenglish.service.PersonalizationService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/personalization")
@CrossOrigin(origins = "*")
public class PersonalizationController {

    private static final Logger log = LoggerFactory.getLogger(PersonalizationController.class);

    private final PersonalizationService personalizationService;
    private final JwtService jwtService;

    public PersonalizationController(PersonalizationService personalizationService, JwtService jwtService) {
        this.personalizationService = personalizationService;
        this.jwtService = jwtService;
    }

    private Long extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return jwtService.extractUserIdFromToken(authHeader.substring(7));
        }
        return null;
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserLearningProfile>> getProfile(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) userId = 1L; // fallback demo
            UserLearningProfile profile = personalizationService.getOrCreateProfile(userId);
            return ResponseEntity.ok(ApiResponse.ok(profile));
        } catch (Exception e) {
            log.error("Error getting user learning profile: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get learning profile"));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserLearningProfile>> updateProfile(HttpServletRequest request,
                                                                         @RequestBody Map<String, Object> req) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) userId = 1L;
            UserLearningProfile updated = personalizationService.updateProfile(userId, req);
            return ResponseEntity.ok(ApiResponse.ok(updated));
        } catch (Exception e) {
            log.error("Error updating profile: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to update profile"));
        }
    }

    @GetMapping("/daily-plan")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDailyPlan(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) userId = 1L;
            Map<String, Object> plan = personalizationService.getDailyPlan(userId);
            return ResponseEntity.ok(ApiResponse.ok(plan));
        } catch (Exception e) {
            log.error("Error getting daily plan: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get daily plan"));
        }
    }

    @GetMapping("/mistakes")
    public ResponseEntity<ApiResponse<List<UserMistake>>> getMistakes(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) userId = 1L;
            List<UserMistake> mistakes = personalizationService.getMistakes(userId);
            return ResponseEntity.ok(ApiResponse.ok(mistakes));
        } catch (Exception e) {
            log.error("Error getting mistakes: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get mistake bank"));
        }
    }

    @PostMapping("/mistakes")
    public ResponseEntity<ApiResponse<UserMistake>> addMistake(HttpServletRequest request,
                                                              @RequestBody Map<String, Object> body) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) userId = 1L;
            UserMistake created = personalizationService.addMistake(userId, body);
            return ResponseEntity.ok(ApiResponse.ok(created));
        } catch (Exception e) {
            log.error("Error saving mistake: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to save mistake"));
        }
    }

    @PostMapping("/mistakes/{id}/resolve")
    public ResponseEntity<ApiResponse<Boolean>> resolveMistake(HttpServletRequest request,
                                                              @PathVariable Long id) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) userId = 1L;
            boolean resolved = personalizationService.resolveMistake(userId, id);
            return ResponseEntity.ok(ApiResponse.ok(resolved));
        } catch (Exception e) {
            log.error("Error resolving mistake: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to resolve mistake"));
        }
    }

    @GetMapping("/mistakes/quiz")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMistakeQuiz(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) userId = 1L;
            List<Map<String, Object>> quiz = personalizationService.generateMistakeQuiz(userId);
            return ResponseEntity.ok(ApiResponse.ok(quiz));
        } catch (Exception e) {
            log.error("Error generating mistake quiz: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to generate quiz"));
        }
    }
}
