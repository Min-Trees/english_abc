package com.abcenglish.service;

import com.abcenglish.entity.Exercise;
import com.abcenglish.entity.ExerciseSubmission;
import com.abcenglish.entity.QuizResult;
import com.abcenglish.entity.SavedWord;
import com.abcenglish.entity.TestResult;
import com.abcenglish.entity.User;
import com.abcenglish.entity.UserProgress;
import com.abcenglish.repository.ExerciseRepository;
import com.abcenglish.repository.ExerciseSubmissionRepository;
import com.abcenglish.repository.QuizResultRepository;
import com.abcenglish.repository.SavedWordRepository;
import com.abcenglish.repository.TestResultRepository;
import com.abcenglish.repository.UserProgressRepository;
import com.abcenglish.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Phân tích tiến độ học tập: điểm theo kỹ năng, xu hướng điểm, điểm yếu, gợi ý AI.
 */
@Service
public class AnalyticsService {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsService.class);

    private static final DateTimeFormatter DAY_FMT = DateTimeFormatter.ofPattern("dd/MM");
    private static final double WEAK_THRESHOLD = 6.5;
    private static final double STRONG_THRESHOLD = 8.0;

    private final ExerciseSubmissionRepository submissionRepository;
    private final QuizResultRepository quizResultRepository;
    private final UserProgressRepository userProgressRepository;
    private final ExerciseRepository exerciseRepository;
    private final UserRepository userRepository;
    private final TestResultRepository testResultRepository;
    private final SavedWordRepository savedWordRepository;

    public AnalyticsService(ExerciseSubmissionRepository submissionRepository,
                            QuizResultRepository quizResultRepository,
                            UserProgressRepository userProgressRepository,
                            ExerciseRepository exerciseRepository,
                            UserRepository userRepository,
                            TestResultRepository testResultRepository,
                            SavedWordRepository savedWordRepository) {
        this.submissionRepository = submissionRepository;
        this.quizResultRepository = quizResultRepository;
        this.userProgressRepository = userProgressRepository;
        this.exerciseRepository = exerciseRepository;
        this.userRepository = userRepository;
        this.testResultRepository = testResultRepository;
        this.savedWordRepository = savedWordRepository;
    }

    /**
     * Dữ liệu phân tích tổng hợp cho trang "Thống Kê Học Tập".
     */
    public Map<String, Object> getMyAnalytics(Long userId) {
        List<ExerciseSubmission> submissions = submissionRepository.findByUserIdOrderBySubmittedAtDesc(userId);
        List<QuizResult> quizResults = quizResultRepository.findByUserIdOrderByCompletedAtDesc(userId);
        List<UserProgress> progressList = userProgressRepository.findByUserId(userId);

        Map<String, Object> result = new LinkedHashMap<>();

        // ── Tổng số bài đã làm ──────────────────────────────────────
        Set<Long> distinctExercises = new LinkedHashSet<>();
        submissions.forEach(s -> distinctExercises.add(s.getExerciseId()));
        int totalExercises = distinctExercises.size() + quizResults.size();

        // ── Điểm trung bình theo kỹ năng ────────────────────────────
        Map<String, List<Double>> skillScores = new LinkedHashMap<>();
        for (ExerciseSubmission s : submissions) {
            String skill = resolveSkill(s);
            double score = s.getAiScore() != null ? s.getAiScore()
                    : (s.isCorrect() ? 10.0 : 0.0);
            skillScores.computeIfAbsent(skill, k -> new ArrayList<>()).add(score);
        }
        for (QuizResult q : quizResults) {
            String skill = q.getQuizType() != null ? q.getQuizType() : "MIXED";
            double score = q.getTotalQuestions() > 0
                    ? (q.getCorrectAnswers() * 10.0) / q.getTotalQuestions()
                    : 0.0;
            skillScores.computeIfAbsent(skill, k -> new ArrayList<>()).add(score);
        }

        Map<String, Double> skillAverages = new LinkedHashMap<>();
        skillScores.forEach((skill, list) -> {
            double avg = list.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            skillAverages.put(skill, round1(avg));
        });

        // ── Điểm trung bình tổng ─────────────────────────────────────
        List<Double> allScores = skillScores.values().stream()
                .flatMap(List::stream)
                .collect(Collectors.toList());
        double overallAverage = allScores.isEmpty()
                ? 0.0
                : round1(allScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0));

        // ── Số ngày có hoạt động ─────────────────────────────────────
        Set<LocalDate> activeDates = new LinkedHashSet<>();
        submissions.forEach(s -> {
            if (s.getSubmittedAt() != null) activeDates.add(s.getSubmittedAt().toLocalDate());
        });
        quizResults.forEach(q -> {
            if (q.getCompletedAt() != null) activeDates.add(q.getCompletedAt().toLocalDate());
        });
        progressList.forEach(p -> {
            if (p.getCompletedAt() != null) activeDates.add(p.getCompletedAt().toLocalDate());
            if (p.getLastAccessedAt() != null) activeDates.add(p.getLastAccessedAt().toLocalDate());
        });

        // ── Xu hướng điểm 14 ngày gần nhất ──────────────────────────
        List<Map<String, Object>> scoreTrend = buildScoreTrend(submissions, quizResults);

        // ── Điểm yếu / mạnh ──────────────────────────────────────────
        List<String> weakSkills = skillAverages.entrySet().stream()
                .filter(e -> e.getValue() < WEAK_THRESHOLD)
                .sorted(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        List<String> strongSkills = skillAverages.entrySet().stream()
                .filter(e -> e.getValue() >= STRONG_THRESHOLD)
                .sorted(Comparator.comparingDouble((Map.Entry<String, Double> e) -> e.getValue()).reversed())
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        // ── Level hiện tại ───────────────────────────────────────────
        User user = userRepository.findById(userId).orElse(null);
        String currentLevel = user != null && user.getLevel() != null ? user.getLevel().name() : "A1";

        // ── Tổng điểm (XP): tính giống RankingService (quiz + test) ──
        double quizPoints = quizResults.stream().mapToDouble(QuizResult::getScore).sum();
        double testPoints = testResultRepository.findByUserId(userId).stream()
                .mapToDouble(TestResult::getScore).sum();
        int totalPoints = (int) (quizPoints + testPoints);

        result.put("totalExercises", totalExercises);
        result.put("totalSubmissions", submissions.size());
        result.put("overallAverage", overallAverage);
        result.put("activeDays", activeDates.size());
        result.put("currentLevel", currentLevel);
        result.put("totalPoints", totalPoints);
        result.put("skillAverages", skillAverages);
        result.put("scoreTrend", scoreTrend);
        result.put("weakSkills", weakSkills);
        result.put("strongSkills", strongSkills);
        result.put("completedLessons",
                progressList.stream().filter(UserProgress::isCompleted).count());
        result.put("recommendations", buildRecommendations(weakSkills, strongSkills, totalExercises, activeDates.size()));

        return result;
    }

    /**
     * Thống kê nhanh dùng cho dashboard.
     */
    public Map<String, Object> getStats(Long userId) {
        Map<String, Object> full = getMyAnalytics(userId);
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalExercises", full.get("totalExercises"));
        stats.put("overallAverage", full.get("overallAverage"));
        stats.put("activeDays", full.get("activeDays"));
        stats.put("currentLevel", full.get("currentLevel"));
        stats.put("totalPoints", full.get("totalPoints"));
        stats.put("completedLessons", full.get("completedLessons"));
        stats.put("skillAverages", full.get("skillAverages"));
        return stats;
    }

    /**
     * Điểm trung bình theo kỹ năng.
     */
    public Map<String, Double> getSkills(Long userId) {
        Object v = getMyAnalytics(userId).get("skillAverages");
        if (v instanceof Map) {
            @SuppressWarnings("unchecked")
            Map<String, Double> m = (Map<String, Double>) v;
            return m;
        }
        return Map.of();
    }

    /**
     * Tiến độ hoạt động theo ngày (dùng cho biểu đồ cột).
     */
    public List<Map<String, Object>> getProgress(Long userId, int days) {
        int window = Math.min(Math.max(days, 1), 365);
        LocalDate from = LocalDate.now().minusDays(window - 1L);

        Map<LocalDate, Integer> daily = new LinkedHashMap<>();
        for (int i = 0; i < window; i++) {
            daily.put(from.plusDays(i), 0);
        }

        for (ExerciseSubmission s : submissionRepository.findByUserIdOrderBySubmittedAtDesc(userId)) {
            if (s.getSubmittedAt() == null) continue;
            LocalDate d = s.getSubmittedAt().toLocalDate();
            if (!d.isBefore(from)) {
                daily.merge(d, 1, Integer::sum);
            }
        }
        for (QuizResult q : quizResultRepository.findByUserIdOrderByCompletedAtDesc(userId)) {
            if (q.getCompletedAt() == null) continue;
            LocalDate d = q.getCompletedAt().toLocalDate();
            if (!d.isBefore(from)) {
                daily.merge(d, 1, Integer::sum);
            }
        }

        List<Map<String, Object>> out = new ArrayList<>();
        daily.forEach((date, count) -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("date", date.format(DAY_FMT));
            item.put("count", count);
            out.add(item);
        });
        return out;
    }

    /**
     * Danh sách hoạt động gần đây.
     */
    public List<Map<String, Object>> getActivity(Long userId, int limit) {
        int max = Math.min(Math.max(limit, 1), 100);
        List<Map<String, Object>> items = new ArrayList<>();

        List<ExerciseSubmission> submissions = submissionRepository.findByUserIdOrderBySubmittedAtDesc(userId);
        for (int i = 0; i < Math.min(submissions.size(), max); i++) {
            ExerciseSubmission s = submissions.get(i);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("type", "EXERCISE");
            item.put("title", "Hoàn thành bài tập #" + s.getExerciseId());
            item.put("score", s.getAiScore() != null ? s.getAiScore() : (s.isCorrect() ? 10 : 0));
            item.put("correct", s.isCorrect());
            item.put("at", s.getSubmittedAt());
            items.add(item);
        }

        List<QuizResult> quizzes = quizResultRepository.findByUserIdOrderByCompletedAtDesc(userId);
        for (int i = 0; i < Math.min(quizzes.size(), max); i++) {
            QuizResult q = quizzes.get(i);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("type", "QUIZ");
            item.put("title", "Hoàn thành " + (q.getQuizType() != null ? q.getQuizType() : "bài kiểm tra"));
            item.put("score", q.getScore());
            item.put("correct", q.getTotalQuestions() > 0
                    && q.getCorrectAnswers() == q.getTotalQuestions());
            item.put("at", q.getCompletedAt());
            items.add(item);
        }

        items.sort(Comparator.comparing(
                (Map<String, Object> m) -> (LocalDateTime) m.get("at"),
                Comparator.nullsLast(Comparator.reverseOrder())));

        return items.size() > max ? items.subList(0, max) : items;
    }

    /**
     * Phân tích từ vựng: số từ đã lưu, đã học, lượt ôn tập và độ chính xác.
     */
    public Map<String, Object> getVocabAnalytics(Long userId) {
        List<SavedWord> savedWords = savedWordRepository.findByUserIdOrderBySavedAtDesc(userId);
        int totalSaved = savedWords.size();
        int totalLearned = (int) savedWords.stream().filter(SavedWord::isLearned).count();
        int totalReviews = savedWords.stream().mapToInt(SavedWord::getReviewCount).sum();
        int totalCorrect = savedWords.stream().mapToInt(SavedWord::getCorrectCount).sum();
        double accuracy = totalReviews > 0
                ? Math.round((totalCorrect * 100.0 / totalReviews) * 10.0) / 10.0
                : 0.0;

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("totalSaved", totalSaved);
        map.put("totalLearned", totalLearned);
        map.put("totalReviews", totalReviews);
        map.put("totalCorrect", totalCorrect);
        map.put("accuracy", accuracy);
        return map;
    }

    /**
     * Dữ liệu rỗng khi chưa đăng nhập.
     */
    public static Map<String, Object> emptyAnalytics() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalExercises", 0);
        result.put("totalSubmissions", 0);
        result.put("overallAverage", 0.0);
        result.put("activeDays", 0);
        result.put("currentLevel", "A1");
        result.put("totalPoints", 0);
        result.put("skillAverages", new LinkedHashMap<String, Double>());
        result.put("scoreTrend", new ArrayList<>());
        result.put("weakSkills", new ArrayList<>());
        result.put("strongSkills", new ArrayList<>());
        result.put("completedLessons", 0);
        result.put("recommendations", List.of(
                "Đăng nhập để xem phân tích tiến độ học tập của bạn."));
        return result;
    }

    // ── helpers ────────────────────────────────────────────────────────

    private String resolveSkill(ExerciseSubmission s) {
        if (s.getQuestionType() != null && !s.getQuestionType().isBlank()) {
            return normalizeSkill(s.getQuestionType());
        }
        Exercise ex = exerciseRepository.findById(s.getExerciseId()).orElse(null);
        if (ex != null && ex.getType() != null) {
            return normalizeSkill(ex.getType().name());
        }
        return "GENERAL";
    }

    private String normalizeSkill(String raw) {
        String v = raw.toUpperCase().replace(' ', '_');
        switch (v) {
            case "LISTENING_QUESTION":
            case "LISTENING":
                return "LISTENING";
            case "READING_QUESTION":
            case "READING":
                return "READING";
            case "WRITING_QUESTION":
            case "WRITING":
                return "WRITING";
            case "SPEAKING_QUESTION":
            case "SPEAKING":
                return "SPEAKING";
            default:
                return v;
        }
    }

    private List<Map<String, Object>> buildScoreTrend(List<ExerciseSubmission> submissions,
                                                      List<QuizResult> quizResults) {
        // Gom điểm theo ngày
        Map<LocalDate, List<Double>> byDate = new LinkedHashMap<>();

        for (ExerciseSubmission s : submissions) {
            if (s.getSubmittedAt() == null) continue;
            double score = s.getAiScore() != null ? s.getAiScore() : (s.isCorrect() ? 10.0 : 0.0);
            byDate.computeIfAbsent(s.getSubmittedAt().toLocalDate(), k -> new ArrayList<>()).add(score);
        }
        for (QuizResult q : quizResults) {
            if (q.getCompletedAt() == null) continue;
            double score = q.getTotalQuestions() > 0
                    ? (q.getCorrectAnswers() * 10.0) / q.getTotalQuestions()
                    : 0.0;
            byDate.computeIfAbsent(q.getCompletedAt().toLocalDate(), k -> new ArrayList<>()).add(score);
        }

        LocalDate from = LocalDate.now().minusDays(13L);
        List<Map<String, Object>> trend = new ArrayList<>();
        byDate.entrySet().stream()
                .filter(e -> !e.getKey().isBefore(from))
                .sorted(Map.Entry.comparingByKey())
                .forEach(e -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("date", e.getKey().format(DAY_FMT));
                    item.put("score", round1(e.getValue().stream()
                            .mapToDouble(Double::doubleValue).average().orElse(0.0)));
                    item.put("attempts", e.getValue().size());
                    trend.add(item);
                });
        return trend;
    }

    private List<String> buildRecommendations(List<String> weakSkills, List<String> strongSkills,
                                              int totalExercises, int activeDays) {
        List<String> recs = new ArrayList<>();

        if (weakSkills.isEmpty() && totalExercises > 0) {
            recs.add("Điểm các kỹ năng đều ổn. Hãy thử thách bản thân với các bài luyện nâng cao hơn.");
        } else if (!weakSkills.isEmpty()) {
            recs.add("Kỹ năng cần cải thiện: " + String.join(", ", weakSkills)
                    + ". Hãy dành thêm 10 phút mỗi ngày cho các phần này.");
        }

        if (!strongSkills.isEmpty()) {
            recs.add("Bạn đang rất tốt ở " + String.join(", ", strongSkills)
                    + ". Hãy tiếp tục duy trì để nâng cao điểm tổng.");
        }

        if (totalExercises == 0) {
            recs.add("Bạn chưa làm bài tập nào. Hãy bắt đầu với bài kiểm tra trình độ để có lộ trình phù hợp.");
        } else if (activeDays < 3) {
            recs.add("Hãy cố gắng học đều đặn mỗi ngày — mục tiêu tối thiểu 15 phút/ngày.");
        } else if (activeDays < 7) {
            recs.add("Tốt lắm! Hãy duy trì đều đặn để đạt mục tiêu 7 ngày học liên tiếp.");
        } else {
            recs.add("Bạn đã duy trì thói quen học rất tốt. Hãy thử các bài tập AI để đẩy điểm lên cao hơn.");
        }

        return recs;
    }

    private double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}
