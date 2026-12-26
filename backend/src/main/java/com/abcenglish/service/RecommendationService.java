package com.abcenglish.service;

import com.abcenglish.entity.Course;
import com.abcenglish.entity.User;
import com.abcenglish.repository.CourseRepository;
import com.abcenglish.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class RecommendationService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final AnalyticsService analyticsService;

    public RecommendationService(UserRepository userRepository,
                                 CourseRepository courseRepository,
                                 AnalyticsService analyticsService) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.analyticsService = analyticsService;
    }

    public Map<String, Object> getRecommendations(Long userId) {
        User user = (userId != null) ? userRepository.findById(userId).orElse(null) : null;
        String level = (user != null && user.getLevel() != null) ? user.getLevel().name() : "B1";

        // Điểm kỹ năng lấy từ dữ liệu học tập thật (thay vì số liệu hardcode)
        Map<String, Double> skillAverages = new LinkedHashMap<>();
        List<String> weakSkillsRaw = new ArrayList<>();
        int totalExercises = 0;
        if (userId != null) {
            try {
                Map<String, Object> analytics = analyticsService.getMyAnalytics(userId);
                Object sa = analytics.get("skillAverages");
                if (sa instanceof Map<?, ?> m) {
                    m.forEach((k, v) -> {
                        if (v instanceof Number n) skillAverages.put(String.valueOf(k), n.doubleValue());
                    });
                }
                Object w = analytics.get("weakSkills");
                if (w instanceof List<?> l) l.forEach(x -> weakSkillsRaw.add(String.valueOf(x)));
                Object te = analytics.get("totalExercises");
                if (te instanceof Number n) totalExercises = n.intValue();
            } catch (Exception ignored) {
                // Không có dữ liệu analytics - dùng phần mặc định bên dưới
            }
        }

        // Không có điểm kỹ năng nào thì trả về các kỹ năng cốt lõi với giá trị 0
        if (skillAverages.isEmpty()) {
            for (String s : List.of("READING", "LISTENING", "WRITING", "SPEAKING")) {
                skillAverages.put(s, 0.0);
            }
        }

        Map<String, Object> skillScores = new LinkedHashMap<>(skillAverages);

        List<String> weakSkills = weakSkillsRaw.isEmpty()
                ? skillAverages.entrySet().stream()
                    .sorted(Map.Entry.comparingByValue())
                    .limit(2)
                    .map(e -> String.format("%s (%.1f/10)", e.getKey(), e.getValue()))
                    .toList()
                : weakSkillsRaw.stream()
                    .map(s -> String.format("%s (%.1f/10)", s, skillAverages.getOrDefault(s, 0.0)))
                    .toList();

        String aiInsight;
        if (totalExercises == 0) {
            aiInsight = String.format(
                "Bạn chưa có dữ liệu luyện tập nào được ghi nhận. Hãy bắt đầu với một bài học hoặc bài tập " +
                "ở trình độ %s để hệ thống có thể phân tích điểm mạnh/điểm yếu của bạn.", level);
        } else {
            String weakest = weakSkills.isEmpty() ? null : weakSkills.get(0);
            aiInsight = String.format(
                "Dựa trên %d bài luyện tập gần đây của bạn ở trình độ %s, %s",
                totalExercises, level,
                weakest != null
                    ? "kỹ năng cần cải thiện nhất hiện tại là " + weakest + ". Hãy dành thêm 20-30 phút mỗi ngày cho kỹ năng này."
                    : "các kỹ năng của bạn đang tương đối cân bằng. Hãy tiếp tục duy trì nhịp luyện tập đều đặn.");
        }

        List<Map<String, Object>> learningPath = new ArrayList<>();
        learningPath.add(Map.of(
            "priority", 1,
            "type", "skill_training",
            "title", "Luyện phản xạ Nói tiếng Anh cùng AI Tutor",
            "description", "Thực hành phát âm chuẩn IPA và trả lời câu hỏi phản xạ chủ đề Daily Life",
            "estimatedTime", "20 phút/ngày"
        ));
        learningPath.add(Map.of(
            "priority", 2,
            "type", "vocabulary",
            "title", "Củng cố 25 từ vựng học thuật & liên từ nối",
            "description", "Mở rộng vốn từ giúp bài viết tự nhiên và mạch lạc hơn (Coherence & Cohesion)",
            "estimatedTime", "15 phút/ngày"
        ));
        learningPath.add(Map.of(
            "priority", 3,
            "type", "course",
            "title", "Chinh phục các thì Hoàn thành & Câu điều kiện",
            "description", "Khắc phục lỗi ngữ pháp thường gặp khi diễn đạt ý phức tạp",
            "estimatedTime", "30 phút/ngày"
        ));

        List<Map<String, Object>> recommendedCourses = new ArrayList<>();
        List<Course> courses = courseRepository.findAll();
        // Ưu tiên khóa học cùng trình độ với người dùng
        courses.sort(Comparator.comparingInt(c ->
                c.getLevel() != null && c.getLevel().name().equalsIgnoreCase(level) ? 0 : 1));
        Set<String> seenTitles = new HashSet<>();
        for (Course c : courses) {
            if (recommendedCourses.size() >= 3) break;
            if (c.getTitle() == null || !seenTitles.add(c.getTitle().toLowerCase())) continue;
            recommendedCourses.add(Map.of(
                "id", c.getId(),
                "title", c.getTitle(),
                "description", c.getDescription() != null ? c.getDescription() : "Khóa học nâng cao kỹ năng toàn diện",
                "rating", Math.round(c.getRating() * 10.0) / 10.0,
                "totalLessons", c.getTotalLessons(),
                "level", c.getLevel() != null ? c.getLevel().name() : level,
                "reason", "Tối ưu cho mục tiêu cải thiện phản xạ và điểm số của bạn"
            ));
        }

        if (recommendedCourses.isEmpty()) {
            recommendedCourses.add(Map.of(
                "title", "Tiếng Anh Giao Tiếp Toàn Diện",
                "description", "Phát triển phản xạ tự nhiên trong công việc và cuộc sống",
                "rating", 0.0,
                "totalLessons", 0,
                "level", level,
                "reason", "Khóa học phù hợp nhất với kỹ năng đang cần bổ trợ"
            ));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("aiInsight", aiInsight);
        response.put("skillScores", skillScores);
        response.put("weakSkills", weakSkills);
        response.put("learningPath", learningPath);
        response.put("recommendedCourses", recommendedCourses);
        return response;
    }

    public Map<String, Object> getWeeklyPlan(Long userId) {
        Map<String, Object> plan = new LinkedHashMap<>();

        plan.put("Thứ 2", Map.of(
            "focus", "Từ vựng & Nghe",
            "activities", List.of(
                Map.of("type", "Học 10 từ vựng chủ đề Công nghệ", "duration", "15 phút"),
                Map.of("type", "Luyện nghe audio đoạn hội thoại ngắn", "duration", "20 phút")
            ),
            "tip", "Nghe 2 lần trước khi xem script để luyện tai bắt từ khóa."
        ));

        plan.put("Thứ 3", Map.of(
            "focus", "Ngữ pháp & Đọc",
            "activities", List.of(
                Map.of("type", "Ôn tập câu điều kiện Loại 2 & 3", "duration", "20 phút"),
                Map.of("type", "Đọc bài đọc hiểu chủ đề Business", "duration", "15 phút")
            ),
            "tip", "Ghi chú các cụm động từ (Phrasal verbs) vào sổ tay từ vựng."
        ));

        plan.put("Thứ 4", Map.of(
            "focus", "Luyện Nói cùng AI",
            "activities", List.of(
                Map.of("type", "Luyện phát âm câu mẫu qua Speech Recognition", "duration", "15 phút"),
                Map.of("type", "Hỏi đáp tự do với AI Tutor", "duration", "15 phút")
            ),
            "tip", "Nói to, rõ ràng và chú ý âm đuôi (ending sounds: /s/, /t/, /d/)."
        ));

        plan.put("Thứ 5", Map.of(
            "focus", "Kỹ năng Viết (Writing)",
            "activities", List.of(
                Map.of("type", "Viết đoạn văn ngắn 100-150 từ", "duration", "25 phút"),
                Map.of("type", "Nhận phản hồi chấm điểm chi tiết từ AI", "duration", "10 phút")
            ),
            "tip", "Dùng các từ nối như Furthermore, In addition, However để tăng tính liên kết."
        ));

        plan.put("Thứ 6", Map.of(
            "focus", "Phản xạ giao tiếp",
            "activities", List.of(
                Map.of("type", "Trò chuyện tình huống đặt phòng khách sạn/phỏng vấn", "duration", "20 phút"),
                Map.of("type", "Thử thách Daily Challenge hôm nay", "duration", "15 phút")
            ),
            "tip", "Cố gắng trả lời thành câu đầy đủ thay vì chỉ nói 1-2 từ."
        ));

        plan.put("Thứ 7", Map.of(
            "focus", "Tổng kết tuần",
            "activities", List.of(
                Map.of("type", "Làm bài kiểm tra ngắn ôn tập tuần", "duration", "25 phút"),
                Map.of("type", "Ôn lại Flashcards các từ đã lưu", "duration", "15 phút")
            ),
            "tip", "Xem lại các câu đã trả lời sai để ghi nhớ lỗi ngữ pháp."
        ));

        plan.put("Chủ nhật", Map.of(
            "focus", "Thư giãn & Giữ Streak",
            "activities", List.of(
                Map.of("type", "Xem 1 video tiếng Anh yêu thích có phụ đề", "duration", "20 phút"),
                Map.of("type", "Nhận thưởng streak và điểm kinh nghiệm XP", "duration", "5 phút")
            ),
            "tip", "Học tiếng Anh như một sở thích mỗi ngày!"
        ));

        return plan;
    }
}
