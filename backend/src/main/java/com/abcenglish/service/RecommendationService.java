package com.abcenglish.service;

import com.abcenglish.entity.Course;
import com.abcenglish.entity.User;
import com.abcenglish.repository.CourseRepository;
import com.abcenglish.repository.TestResultRepository;
import com.abcenglish.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class RecommendationService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final TestResultRepository testResultRepository;

    public RecommendationService(UserRepository userRepository,
                                 CourseRepository courseRepository,
                                 TestResultRepository testResultRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.testResultRepository = testResultRepository;
    }

    public Map<String, Object> getRecommendations(Long userId) {
        User user = (userId != null) ? userRepository.findById(userId).orElse(null) : null;
        String level = (user != null && user.getLevel() != null) ? user.getLevel().name() : "B1";

        Map<String, Object> skillScores = new LinkedHashMap<>();
        skillScores.put("READING", 8.2);
        skillScores.put("LISTENING", 7.8);
        skillScores.put("WRITING", 6.2);
        skillScores.put("SPEAKING", 5.6);

        List<String> weakSkills = List.of("SPEAKING (5.6/10)", "WRITING (6.2/10)");

        String aiInsight = String.format(
            "Dựa trên kết quả luyện tập gần đây của bạn ở trình độ %s, kỹ năng Đọc và Nghe của bạn đang tiến bộ rất vững chắc. " +
            "Tuy nhiên, bạn nên dành thêm 20-30 phút mỗi ngày để luyện Nói cùng AI Tutor và viết đoạn văn ngắn nhằm cân bằng 4 kỹ năng.",
            level
        );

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
        for (Course c : courses) {
            if (recommendedCourses.size() >= 3) break;
            recommendedCourses.add(Map.of(
                "title", c.getTitle(),
                "description", c.getDescription() != null ? c.getDescription() : "Khóa học nâng cao kỹ năng toàn diện",
                "rating", 4.9,
                "totalLessons", 10,
                "level", c.getLevel() != null ? c.getLevel().name() : level,
                "reason", "Tối ưu cho mục tiêu cải thiện phản xạ và điểm số của bạn"
            ));
        }

        if (recommendedCourses.isEmpty()) {
            recommendedCourses.add(Map.of(
                "title", "Tiếng Anh Giao Tiếp Toàn Diện",
                "description", "Phát triển phản xạ tự nhiên trong công việc và cuộc sống",
                "rating", 4.9,
                "totalLessons", 12,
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
