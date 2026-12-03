package com.abcenglish.controller;

import com.abcenglish.service.JwtService;
import com.abcenglish.service.LearningPathService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/learning-path")
@CrossOrigin(origins = "*")
public class LearningPathController {

    private static final Logger log = LoggerFactory.getLogger(LearningPathController.class);

    private final LearningPathService learningPathService;
    private final JwtService jwtService;

    public LearningPathController(LearningPathService learningPathService, JwtService jwtService) {
        this.learningPathService = learningPathService;
        this.jwtService = jwtService;
    }

    private Long extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return jwtService.extractUserIdFromToken(authHeader.substring(7));
        }
        return null;
    }

    /**
     * Lộ trình học cá nhân hóa của người dùng hiện tại.
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getPath(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            Map<String, Object> path = learningPathService.getLearningPath(userId);
            return ResponseEntity.ok(path);
        } catch (Exception e) {
            log.error("Error getting learning path: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(errorBody("Failed to get learning path"));
        }
    }

    /**
     * Sinh lại lộ trình từ dữ liệu mới nhất.
     */
    @PostMapping("/generate")
    public ResponseEntity<Map<String, Object>> generate(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            Map<String, Object> path = learningPathService.regenerate(userId);
            return ResponseEntity.ok(path);
        } catch (Exception e) {
            log.error("Error generating learning path: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(errorBody("Failed to generate learning path"));
        }
    }

    /**
     * Đánh dấu bắt đầu một mục trong lộ trình.
     */
    @PostMapping("/item/{itemId}/start")
    public ResponseEntity<Map<String, Object>> startItem(HttpServletRequest request,
                                                         @PathVariable String itemId) {
        try {
            Long userId = extractUserId(request);
            return ResponseEntity.ok(learningPathService.startItem(userId, itemId));
        } catch (Exception e) {
            log.error("Error starting learning path item: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(errorBody("Failed to start item"));
        }
    }

    /**
     * Đánh dấu hoàn thành một mục trong lộ trình.
     */
    @PostMapping("/item/{itemId}/complete")
    public ResponseEntity<Map<String, Object>> completeItem(HttpServletRequest request,
                                                            @PathVariable String itemId) {
        try {
            Long userId = extractUserId(request);
            return ResponseEntity.ok(learningPathService.completeItem(userId, itemId));
        } catch (Exception e) {
            log.error("Error completing learning path item: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(errorBody("Failed to complete item"));
        }
    }

    private Map<String, Object> errorBody(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", message);
        body.put("currentLevel", "A1");
        body.put("milestones", java.util.List.of());
        body.put("suggestedExercises", java.util.List.of());
        return body;
    }
}
