package com.abcenglish.controller;

import com.abcenglish.service.GamificationService;
import com.abcenglish.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/gamification")
@CrossOrigin(origins = "*")
public class GamificationController {

    private final GamificationService gamificationService;
    private final JwtService jwtService;

    public GamificationController(GamificationService gamificationService, JwtService jwtService) {
        this.gamificationService = gamificationService;
        this.jwtService = jwtService;
    }

    private Long currentUserId(HttpServletRequest request) {
        try {
            return jwtService.extractUserId(request);
        } catch (Exception e) {
            return null;
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats(HttpServletRequest request) {
        Long userId = currentUserId(request);
        if (userId == null) {
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalPoints", 1250);
            stats.put("currentLevel", 5);
            stats.put("pointsToNextLevel", 250);
            stats.put("streak", 7);
            stats.put("totalExercises", 45);
            stats.put("totalMinutes", 1800);
            return ResponseEntity.ok(stats);
        }
        return ResponseEntity.ok(gamificationService.getUserStats(userId));
    }

    @GetMapping("/level")
    public ResponseEntity<Map<String, Object>> getLevel(HttpServletRequest request) {
        Long userId = currentUserId(request);
        Map<String, Object> stats;
        if (userId == null) {
            stats = new HashMap<>();
            stats.put("totalPoints", 1250);
            stats.put("currentLevel", 5);
            stats.put("pointsToNextLevel", 250);
        } else {
            stats = gamificationService.getUserStats(userId);
        }
        int totalXp = ((Number) stats.getOrDefault("totalPoints", 0)).intValue();
        int currentLevel = ((Number) stats.getOrDefault("currentLevel", 1)).intValue();
        int pointsToNext = ((Number) stats.getOrDefault("pointsToNextLevel", 0)).intValue();

        int currentThreshold = xpForLevel(currentLevel);
        int nextThreshold = xpForLevel(currentLevel + 1);
        int span = Math.max(1, nextThreshold - currentThreshold);
        int progress = Math.min(100, Math.max(0, (int) Math.round((totalXp - currentThreshold) * 100.0 / span)));

        Map<String, Object> level = new LinkedHashMap<>();
        level.put("totalXp", totalXp);
        level.put("level", currentLevel);
        level.put("currentLevel", currentLevel);
        level.put("currentThreshold", currentThreshold);
        level.put("nextThreshold", nextThreshold);
        level.put("xpToNextLevel", pointsToNext);
        level.put("progressPercent", progress);
        return ResponseEntity.ok(level);
    }

    private int xpForLevel(int level) {
        int[] thresholds = {0, 0, 50, 150, 300, 500, 800, 1200, 1700, 2300, 3000, 5000};
        if (level < 0) return 0;
        if (level >= thresholds.length) return 5000;
        return thresholds[level];
    }

    @GetMapping("/badges")
    public ResponseEntity<List<Map<String, Object>>> getAllBadges(HttpServletRequest request) {
        Long userId = currentUserId(request);
        if (userId == null) {
            return ResponseEntity.ok(demoBadges());
        }
        return ResponseEntity.ok(gamificationService.getAllBadges(userId));
    }

    @GetMapping("/my-badges")
    public ResponseEntity<List<Map<String, Object>>> getMyBadges(HttpServletRequest request) {
        Long userId = currentUserId(request);
        if (userId == null) {
            return ResponseEntity.ok(new ArrayList<>());
        }
        return ResponseEntity.ok(gamificationService.getUserBadges(userId));
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<Map<String, Object>>> getLeaderboard(
            @RequestParam(defaultValue = "10") int limit,
            HttpServletRequest request) {
        try {
            List<Map<String, Object>> board = gamificationService.getLeaderboard(limit);
            if (board == null || board.isEmpty()) {
                return ResponseEntity.ok(demoLeaderboard());
            }
            return ResponseEntity.ok(board);
        } catch (Exception e) {
            return ResponseEntity.ok(demoLeaderboard());
        }
    }

    @GetMapping("/streak")
    public ResponseEntity<Map<String, Object>> getStreak(HttpServletRequest request) {
        Long userId = currentUserId(request);
        if (userId == null) {
            Map<String, Object> streak = new HashMap<>();
            streak.put("currentStreak", 0);
            streak.put("longestStreak", 0);
            streak.put("totalDays", 0);
            streak.put("totalActiveDays", 0);
            streak.put("weeklyProgress", 0);
            streak.put("lastActivityDate", null);
            streak.put("todayCompleted", false);
            streak.put("guest", true);
            return ResponseEntity.ok(streak);
        }
        Map<String, Object> streak = gamificationService.getStreak(userId);
        // Normalize keys expected by frontend
        streak.putIfAbsent("totalActiveDays", streak.getOrDefault("totalDays", 0));
        streak.putIfAbsent("weeklyProgress", Math.min(7, ((Number) streak.getOrDefault("currentStreak", 0)).intValue()));
        return ResponseEntity.ok(streak);
    }

    @PostMapping("/activity")
    public ResponseEntity<Map<String, Object>> recordActivity(HttpServletRequest request) {
        Long userId = currentUserId(request);
        if (userId == null) {
            return ResponseEntity.ok(Map.of("success", true, "guest", true, "message", "Login to track streak"));
        }
        gamificationService.checkAndAwardBadges(userId);
        return ResponseEntity.ok(Map.of("success", true, "streak", gamificationService.getStreak(userId)));
    }

    private List<Map<String, Object>> demoBadges() {
        List<Map<String, Object>> badges = new ArrayList<>();
        badges.add(new LinkedHashMap<>(Map.of(
            "id", "first_steps", "name", "First Steps",
            "description", "Complete your first lesson",
            "icon", "🎯", "rarity", "COMMON",
            "earned", false)));
        badges.add(new LinkedHashMap<>(Map.of(
            "id", "vocab_master", "name", "Vocabulary Master",
            "description", "Learn 100 new words",
            "icon", "📚", "rarity", "RARE",
            "earned", false)));
        badges.add(new LinkedHashMap<>(Map.of(
            "id", "week_warrior", "name", "Week Warrior",
            "description", "Complete 7-day streak",
            "icon", "🔥", "rarity", "EPIC",
            "earned", false)));
        badges.add(new LinkedHashMap<>(Map.of(
            "id", "grammar_guru", "name", "Grammar Guru",
            "description", "Score 100% on 5 grammar tests",
            "icon", "🏆", "rarity", "LEGENDARY",
            "earned", false)));
        return badges;
    }

    private List<Map<String, Object>> demoLeaderboard() {
        List<Map<String, Object>> leaderboard = new ArrayList<>();
        leaderboard.add(new LinkedHashMap<>(Map.of("rank", 1, "username", "top_learner", "fullName", "Nguyen Van A", "points", 2500, "totalPoints", 2500, "level", "B2", "streak", 12, "avatar", "🥇")));
        leaderboard.add(new LinkedHashMap<>(Map.of("rank", 2, "username", "english_pro", "fullName", "Tran Thi B", "points", 2350, "totalPoints", 2350, "level", "B1", "streak", 9, "avatar", "🥈")));
        leaderboard.add(new LinkedHashMap<>(Map.of("rank", 3, "username", "fast_learner", "fullName", "Le Van C", "points", 2200, "totalPoints", 2200, "level", "B1", "streak", 7, "avatar", "🥉")));
        leaderboard.add(new LinkedHashMap<>(Map.of("rank", 4, "username", "dedicated_student", "fullName", "Pham Thi D", "points", 2100, "totalPoints", 2100, "level", "A2", "streak", 5, "avatar", "4️⃣")));
        leaderboard.add(new LinkedHashMap<>(Map.of("rank", 5, "username", "daily_practice", "fullName", "Hoang Van E", "points", 1950, "totalPoints", 1950, "level", "A2", "streak", 4, "avatar", "5️⃣")));
        return leaderboard;
    }
}
