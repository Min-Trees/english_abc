package com.abcenglish.service;

import com.abcenglish.entity.Exercise;
import com.abcenglish.entity.QuizResult;
import com.abcenglish.entity.User;
import com.abcenglish.entity.UserLearningProfile;
import com.abcenglish.entity.UserProgress;
import com.abcenglish.repository.CourseRepository;
import com.abcenglish.repository.ExerciseRepository;
import com.abcenglish.repository.QuizResultRepository;
import com.abcenglish.repository.UserLearningProfileRepository;
import com.abcenglish.repository.UserProgressRepository;
import com.abcenglish.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Sinh lộ trình học cá nhân hóa dựa trên level hiện tại, tiến độ và điểm yếu.
 */
@Service
public class LearningPathService {

    private static final Logger log = LoggerFactory.getLogger(LearningPathService.class);

    private static final User.Level[] LEVEL_ORDER = {
            User.Level.A1, User.Level.A2, User.Level.B1,
            User.Level.B2, User.Level.C1, User.Level.C2
    };

    private final UserRepository userRepository;
    private final UserProgressRepository userProgressRepository;
    private final UserLearningProfileRepository profileRepository;
    private final ExerciseRepository exerciseRepository;
    private final CourseRepository courseRepository;
    private final QuizResultRepository quizResultRepository;
    private final AnalyticsService analyticsService;
    private final GamificationService gamificationService;

    public LearningPathService(UserRepository userRepository,
                               UserProgressRepository userProgressRepository,
                               UserLearningProfileRepository profileRepository,
                               ExerciseRepository exerciseRepository,
                               CourseRepository courseRepository,
                               QuizResultRepository quizResultRepository,
                               AnalyticsService analyticsService,
                               GamificationService gamificationService) {
        this.userRepository = userRepository;
        this.userProgressRepository = userProgressRepository;
        this.profileRepository = profileRepository;
        this.exerciseRepository = exerciseRepository;
        this.courseRepository = courseRepository;
        this.quizResultRepository = quizResultRepository;
        this.analyticsService = analyticsService;
        this.gamificationService = gamificationService;
    }

    /**
     * Lộ trình học đầy đủ cho người dùng.
     */
    public Map<String, Object> getLearningPath(Long userId) {
        Map<String, Object> result = new LinkedHashMap<>();

        User user = userId == null ? null : userRepository.findById(userId).orElse(null);
        User.Level currentLevel = user != null && user.getLevel() != null ? user.getLevel() : User.Level.A1;
        User.Level nextLevel = nextLevel(currentLevel);

        List<UserProgress> progressList = userId == null
                ? List.of()
                : userProgressRepository.findByUserId(userId);

        // ── Level hiện tại / level tiếp theo ────────────────────────────
        Map<String, Object> nextLevelInfo = new LinkedHashMap<>();
        nextLevelInfo.put("nextLevel", nextLevel != null ? nextLevel.name() : "C2");
        nextLevelInfo.put("currentLevel", currentLevel.name());
        nextLevelInfo.put("requirements", buildRequirements(currentLevel, nextLevel, progressList));

        // ── Mốc quan trọng (milestones) ─────────────────────────────────
        List<Map<String, Object>> milestones = buildMilestones(userId, currentLevel, progressList);

        // ── Bài tập gợi ý ───────────────────────────────────────────────
        List<Map<String, Object>> suggested = buildSuggestedExercises(userId, currentLevel);

        // ── Ước tính thời gian ──────────────────────────────────────────
        int estimatedWeeks = estimateWeeks(currentLevel, progressList);

        result.put("currentLevel", currentLevel.name());
        result.put("ageGroup", user != null && user.getAgeGroup() != null ? user.getAgeGroup().name() : "ADULT");
        result.put("nextLevel", nextLevelInfo);
        result.put("milestones", milestones);
        result.put("suggestedExercises", suggested);
        result.put("estimatedWeeks", estimatedWeeks);
        result.put("completedLessons", progressList.stream().filter(UserProgress::isCompleted).count());
        result.put("totalLessons", progressList.size());

        // ── Hồ sơ học tập ───────────────────────────────────────────────
        if (userId != null) {
            UserLearningProfile profile = profileRepository.findByUserId(userId).orElse(null);
            if (profile != null) {
                result.put("targetGoal", profile.getTargetGoal());
                result.put("dailyTimeCommitment", profile.getDailyTimeCommitment());
            }
        }

        return result;
    }

    /**
     * Sinh lại lộ trình (hiện tại tính tức thì từ dữ liệu mới nhất).
     */
    public Map<String, Object> regenerate(Long userId) {
        return getLearningPath(userId);
    }

    /**
     * Đánh dấu bắt đầu một mục trong lộ trình (ghi nhận tiến độ).
     */
    @Transactional
    public Map<String, Object> startItem(Long userId, String itemId) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("itemId", itemId);

        if (userId == null) {
            result.put("success", false);
            result.put("message", "Cần đăng nhập để bắt đầu mục lộ trình");
            return result;
        }

        Long lessonId = parseItemId(itemId);
        if (lessonId == null) {
            result.put("success", false);
            result.put("message", "Mục lộ trình không hợp lệ");
            return result;
        }

        // Ghi nhận (hoặc cập nhật) thời điểm truy cập gần nhất cho bài học này
        UserProgress progress = userProgressRepository.findByUserIdAndLessonId(userId, lessonId)
                .orElseGet(() -> {
                    UserProgress p = new UserProgress();
                    p.setUserId(userId);
                    p.setLessonId(lessonId);
                    return p;
                });
        progress.setLastAccessedAt(java.time.LocalDateTime.now());
        userProgressRepository.save(progress);

        result.put("success", true);
        result.put("status", progress.isCompleted() ? "COMPLETED" : "IN_PROGRESS");
        result.put("lessonId", lessonId);
        result.put("message", "Đã bắt đầu mục lộ trình");
        return result;
    }

    /**
     * Đánh dấu hoàn thành một mục trong lộ trình (ghi nhận tiến độ).
     */
    @Transactional
    public Map<String, Object> completeItem(Long userId, String itemId) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("itemId", itemId);

        if (userId == null) {
            result.put("success", false);
            result.put("message", "Cần đăng nhập để hoàn thành mục lộ trình");
            return result;
        }

        Long lessonId = parseItemId(itemId);
        if (lessonId == null) {
            result.put("success", false);
            result.put("message", "Mục lộ trình không hợp lệ");
            return result;
        }

        UserProgress progress = userProgressRepository.findByUserIdAndLessonId(userId, lessonId)
                .orElseGet(() -> {
                    UserProgress p = new UserProgress();
                    p.setUserId(userId);
                    p.setLessonId(lessonId);
                    return p;
                });

        boolean alreadyCompleted = progress.isCompleted();
        progress.setCompleted(true);
        if (!alreadyCompleted) {
            progress.setCompletedAt(java.time.LocalDateTime.now());
        }
        progress.setLastAccessedAt(java.time.LocalDateTime.now());
        userProgressRepository.save(progress);

        // Ghi nhận lượt hoàn thành vào kết quả học tập để tính XP/streak/analytics
        if (!alreadyCompleted) {
            QuizResult quizResult = new QuizResult();
            quizResult.setUserId(userId);
            quizResult.setLessonId(lessonId);
            quizResult.setTotalQuestions(1);
            quizResult.setCorrectAnswers(1);
            quizResult.setScore(10.0);
            quizResult.setQuizType("LEARNING_PATH");
            quizResultRepository.save(quizResult);

            try {
                gamificationService.checkAndAwardBadges(userId);
            } catch (Exception e) {
                log.warn("Could not award badges for user {}: {}", userId, e.getMessage());
            }
        }

        result.put("success", true);
        result.put("status", "COMPLETED");
        result.put("lessonId", lessonId);
        result.put("completedAt", progress.getCompletedAt() != null
                ? progress.getCompletedAt().toString() : java.time.LocalDateTime.now().toString());
        result.put("message", alreadyCompleted
                ? "Mục lộ trình đã hoàn thành trước đó"
                : "Đã hoàn thành mục lộ trình");
        return result;
    }

    /**
     * itemId có dạng "<lessonId>" hoặc "weak-<n>" / "path-<lessonId>"; chỉ các mục
     * gắn với bài học thật mới có thể ghi nhận tiến độ.
     */
    private Long parseItemId(String itemId) {
        if (itemId == null || itemId.isBlank()) return null;
        String digits = itemId.replaceAll("\\D+", "");
        if (digits.isEmpty()) return null;
        try {
            return Long.parseLong(digits);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    // ── helpers ────────────────────────────────────────────────────────

    private User.Level nextLevel(User.Level current) {
        for (int i = 0; i < LEVEL_ORDER.length; i++) {
            if (LEVEL_ORDER[i] == current) {
                return i + 1 < LEVEL_ORDER.length ? LEVEL_ORDER[i + 1] : null;
            }
        }
        return null;
    }

    private String buildRequirements(User.Level current, User.Level next, List<UserProgress> progress) {
        long completed = progress.stream().filter(UserProgress::isCompleted).count();
        if (next == null) {
            return "Bạn đã đạt trình độ cao nhất. Hãy tiếp tục luyện tập để thành thạo!";
        }
        int target = 5;
        return String.format(
                "Hoàn thành thêm %d bài học và nâng điểm trung bình lên 8/10 để lên %s. "
                        + "Hiện tại bạn đã hoàn thành %d bài.",
                Math.max(0, target - completed), next.name(), completed);
    }

    private List<Map<String, Object>> buildMilestones(Long userId, User.Level level,
                                                       List<UserProgress> progress) {
        List<Map<String, Object>> milestones = new ArrayList<>();
        long completed = progress.stream().filter(UserProgress::isCompleted).count();
        long total = progress.size();
        double avg = avgScore(progress);

        // Mốc 1: hoàn thành nền tảng level hiện tại
        milestones.add(milestone(1L, "Nắm vững nền tảng " + level.name(),
                "Hoàn thành tất cả bài học của level " + level.name(),
                total > 0 && completed >= total, avg));

        // Mốc 2: điểm trung bình đạt 7/10
        milestones.add(milestone(2L, "Đạt điểm trung bình 7/10",
                "Chữa lỗi sơ hở, nâng điểm trung bình lên 7/10",
                avg >= 7.0, avg));

        // Mốc 3: điểm trung bình đạt 8.5/10
        milestones.add(milestone(3L, "Đạt điểm trung bình 8.5/10",
                "Hoàn thiện kỹ năng ở mức thành thạo",
                avg >= 8.5, avg));

        // Mốc 4: duy trì streak 7 ngày
        int streak = currentStreak(userId);
        milestones.add(milestone(4L, "Duy trì streak 7 ngày",
                "Học đều đặn 7 ngày liên tiếp để giữ chuỗi học tập",
                streak >= 7, streak));

        return milestones;
    }

    private Map<String, Object> milestone(Long id, String title, String description,
                                          boolean completed, double score) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("title", title);
        m.put("description", description);
        m.put("completed", completed);
        m.put("score", Math.round(score * 10.0) / 10.0);
        return m;
    }

    private List<Map<String, Object>> buildSuggestedExercises(Long userId, User.Level level) {
        List<Map<String, Object>> suggestions = new ArrayList<>();

        // Ưu tiên bài tập khớp level hiện tại, sắp xếp theo độ khó tăng dần
        List<Exercise> exercises = exerciseRepository.findAll().stream()
                .filter(Exercise::isActive)
                .filter(e -> e.getLevel() == level)
                .sorted(Comparator.comparingInt(Exercise::getMaxScore))
                .limit(6)
                .collect(Collectors.toList());

        int priority = 1;
        for (Exercise ex : exercises) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", ex.getId());
            item.put("skill", skillLabel(ex.getType() != null ? ex.getType().name() : "GENERAL"));
            item.put("level", ex.getLevel() != null ? ex.getLevel().name() : level.name());
            item.put("description", ex.getDescription() != null && !ex.getDescription().isBlank()
                    ? ex.getDescription()
                    : "Luyện " + skillLabel(ex.getType() != null ? ex.getType().name() : "GENERAL")
                    + " ở trình độ " + level.name());
            item.put("priority", priority <= 2 ? "HIGH" : "MEDIUM");
            item.put("route", "/exercises");
            suggestions.add(item);
            priority++;
        }

        // Bổ sung gợi ý theo điểm yếu nếu chưa đủ
        if (suggestions.size() < 3 && userId != null) {
            Map<String, Object> weak = analyticsService.getMyAnalytics(userId);
            Object weakSkills = weak.get("weakSkills");
            if (weakSkills instanceof List) {
                for (Object w : (List<?>) weakSkills) {
                    if (suggestions.size() >= 5) break;
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", "weak-" + suggestions.size());
                    item.put("skill", skillLabel(String.valueOf(w)));
                    item.put("level", level.name());
                    item.put("description", "Luyện tập bù đắp kỹ năng " + skillLabel(String.valueOf(w))
                            + " để cân bằng 4 kỹ năng.");
                    item.put("priority", "HIGH");
                    item.put("route", "/recommendations");
                    suggestions.add(item);
                }
            }
        }

        return suggestions;
    }

    private int estimateWeeks(User.Level level, List<UserProgress> progress) {
        long completed = progress.stream().filter(UserProgress::isCompleted).count();
        int perLevel = 6;
        int remaining = Math.max(0, perLevel - (int) completed);
        // Ước tính mỗi tuần hoàn thành 2 bài
        return Math.max(1, (int) Math.ceil(remaining / 2.0));
    }

    private double avgScore(List<UserProgress> progress) {
        return progress.stream()
                .filter(UserProgress::isCompleted)
                .mapToInt(UserProgress::getScore)
                .average()
                .orElse(0.0);
    }

    /**
     * Lấy streak hiện tại từ GamificationService.
     */
    private int currentStreak(Long userId) {
        if (userId == null) return 0;
        try {
            Map<String, Object> streak = gamificationService.getStreak(userId);
            Object v = streak.get("currentStreak");
            return v instanceof Number ? ((Number) v).intValue() : 0;
        } catch (Exception e) {
            return 0;
        }
    }

    private String skillLabel(String raw) {
        String v = raw == null ? "GENERAL" : raw.toUpperCase().replace('_', ' ');
        switch (v) {
            case "LISTENING":
                return "Nghe";
            case "READING":
                return "Đọc";
            case "WRITING":
                return "Viết";
            case "SPEAKING":
                return "Nói";
            case "GRAMMAR":
                return "Ngữ pháp";
            case "VOCAB QUIZ":
                return "Từ vựng";
            case "MIXED":
                return "Tổng hợp";
            default:
                return v.charAt(0) + v.substring(1).toLowerCase();
        }
    }
}
