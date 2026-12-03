package com.abcenglish.controller;

import com.abcenglish.dto.ApiResponse;
import com.abcenglish.service.AnalyticsService;
import com.abcenglish.service.JwtService;
import com.abcenglish.service.LeaderboardService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsController.class);

    private final AnalyticsService analyticsService;
    private final JwtService jwtService;
    private final LeaderboardService leaderboardService;

    public AnalyticsController(AnalyticsService analyticsService, JwtService jwtService,
                               LeaderboardService leaderboardService) {
        this.analyticsService = analyticsService;
        this.jwtService = jwtService;
        this.leaderboardService = leaderboardService;
    }

    private Long extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return jwtService.extractUserIdFromToken(authHeader.substring(7));
        }
        return null;
    }

    /**
     * Dashboard tổng quan (alias của /my) cho widget trên trang chủ.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(AnalyticsService.emptyAnalytics()));
            }
            Map<String, Object> data = analyticsService.getMyAnalytics(userId);
            return ResponseEntity.ok(ApiResponse.ok(data));
        } catch (Exception e) {
            log.error("Error getting analytics dashboard: {}", e.getMessage(), e);
            return ResponseEntity.ok(ApiResponse.ok(AnalyticsService.emptyAnalytics()));
        }
    }

    /**
     * Phân tích đầy đủ cho trang Thống Kê Học Tập.
     */
    @GetMapping("/my")
    public ResponseEntity<Map<String, Object>> getMyAnalytics(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(AnalyticsService.emptyAnalytics());
            }
            return ResponseEntity.ok(analyticsService.getMyAnalytics(userId));
        } catch (Exception e) {
            log.error("Error getting analytics: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(AnalyticsService.emptyAnalytics());
        }
    }

    /**
     * Thống kê nhanh (dashboard).
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(AnalyticsService.emptyAnalytics()));
            }
            return ResponseEntity.ok(ApiResponse.ok(analyticsService.getStats(userId)));
        } catch (Exception e) {
            log.error("Error getting analytics stats: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get stats"));
        }
    }

    /**
     * Điểm trung bình theo kỹ năng.
     */
    @GetMapping("/skills")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getSkills(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(Map.of()));
            }
            return ResponseEntity.ok(ApiResponse.ok(analyticsService.getSkills(userId)));
        } catch (Exception e) {
            log.error("Error getting skill analytics: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get skills"));
        }
    }

    /**
     * Tiến độ hoạt động theo ngày.
     */
    @GetMapping("/progress")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getProgress(HttpServletRequest request,
                                                                          @RequestParam(defaultValue = "14") int days) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(List.of()));
            }
            return ResponseEntity.ok(ApiResponse.ok(analyticsService.getProgress(userId, days)));
        } catch (Exception e) {
            log.error("Error getting progress analytics: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get progress"));
        }
    }

    /**
     * Danh sách hoạt động gần đây.
     */
    @GetMapping("/activity")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getActivity(HttpServletRequest request,
                                                                             @RequestParam(defaultValue = "20") int limit) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(List.of()));
            }
            return ResponseEntity.ok(ApiResponse.ok(analyticsService.getActivity(userId, limit)));
        } catch (Exception e) {
            log.error("Error getting activity: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get activity"));
        }
    }

    /**
     * Bảng xếp hạng (dùng trong trang Thống Kê Học Tập).
     */
    @GetMapping("/leaderboard")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getLeaderboard(
            @RequestParam(defaultValue = "10") int limit) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(leaderboardService.getLeaderboard("all", null, limit)));
        } catch (Exception e) {
            log.error("Error getting leaderboard: {}", e.getMessage(), e);
            return ResponseEntity.ok(ApiResponse.ok(List.of()));
        }
    }

    /**
     * Phân tích từ vựng: số từ đã học / đã lưu / độ chính xác ôn tập.
     */
    @GetMapping("/vocabulary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVocabAnalytics(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(Map.of(
                        "totalSaved", 0, "totalLearned", 0, "totalReviews", 0, "accuracy", 0)));
            }
            return ResponseEntity.ok(ApiResponse.ok(analyticsService.getVocabAnalytics(userId)));
        } catch (Exception e) {
            log.error("Error getting vocabulary analytics: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get vocabulary analytics"));
        }
    }
}
