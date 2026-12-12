package com.abcenglish.controller;

import com.abcenglish.entity.User;
import com.abcenglish.entity.UserLearningProfile;
import com.abcenglish.repository.UserLearningProfileRepository;
import com.abcenglish.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Onboarding survey: khảo sát người dùng NGAY SAU KHI ĐĂNG KÝ và TRƯỚC khi
 * làm bài kiểm tra đầu vào (placement test chuẩn TOEIC).
 *
 * Dữ liệu thu thập: trình độ tự đánh giá, trình độ mong muốn, mục đích học,
 * chủ đề quan tâm, thời lượng học mỗi ngày.
 */
@RestController
@RequestMapping("/api/onboarding")
@CrossOrigin(origins = "*")
public class OnboardingController {

    private final UserRepository userRepository;
    private final UserLearningProfileRepository profileRepository;

    public OnboardingController(UserRepository userRepository,
                                UserLearningProfileRepository profileRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    /** Danh mục lựa chọn cho form onboarding (FE render động). */
    @GetMapping("/options")
    public ResponseEntity<?> getOptions() {
        Map<String, Object> result = new LinkedHashMap<>();

        result.put("levels", List.of(
                Map.of("code", "A1", "label", "A1 - Beginner",
                        "description", "Mới bắt đầu, biết vài từ và câu chào hỏi cơ bản",
                        "toeic", "10 - 250", "icon", "seedling"),
                Map.of("code", "A2", "label", "A2 - Elementary",
                        "description", "Hiểu câu đơn giản, giao tiếp được chủ đề quen thuộc",
                        "toeic", "255 - 400", "icon", "book"),
                Map.of("code", "B1", "label", "B1 - Intermediate",
                        "description", "Xử lý được tình huống thường ngày, viết email đơn giản",
                        "toeic", "405 - 600", "icon", "book2"),
                Map.of("code", "B2", "label", "B2 - Upper Intermediate",
                        "description", "Giao tiếp tự tin, làm việc bằng tiếng Anh được",
                        "toeic", "605 - 780", "icon", "books"),
                Map.of("code", "C1", "label", "C1 - Advanced",
                        "description", "Thành thạo, thuyết trình và đàm phán bằng tiếng Anh",
                        "toeic", "785 - 990", "icon", "school"),
                Map.of("code", "C2", "label", "C2 - Proficiency",
                        "description", "Gần như bản ngữ, dùng tiếng Anh học thuật/chuyên sâu",
                        "toeic", "785 - 990", "icon", "trophy")
        ));

        result.put("purposes", List.of(
                Map.of("code", "WORK", "label", "Công việc", "description", "Email, họp, thuyết trình với đối tác", "icon", "briefcase"),
                Map.of("code", "EXAM", "label", "Thi cử", "description", "TOEIC, IELTS, chứng chỉ tốt nghiệp", "icon", "target"),
                Map.of("code", "STUDY", "label", "Học tập", "description", "Đại học, du học, nghiên cứu tài liệu", "icon", "school"),
                Map.of("code", "TRAVEL", "label", "Du lịch", "description", "Giao tiếp khi đi du lịch, hỏi đường, đặt phòng", "icon", "plane"),
                Map.of("code", "DAILY", "label", "Giao tiếp hằng ngày", "description", "Xem phim, đọc tin, trò chuyện tự tin hơn", "icon", "message")
        ));

        result.put("goals", List.of(
                Map.of("code", "COMMUNICATION", "label", "Giao tiếp tự nhiên", "icon", "message-circle"),
                Map.of("code", "TOEIC", "label", "Luyện thi TOEIC", "icon", "briefcase"),
                Map.of("code", "IELTS", "label", "Luyện thi IELTS", "icon", "target"),
                Map.of("code", "BUSINESS", "label", "Tiếng Anh công sở", "icon", "building")
        ));

        result.put("interests", List.of(
                Map.of("code", "TECHNOLOGY", "label", "Công nghệ", "icon", "laptop"),
                Map.of("code", "BUSINESS", "label", "Kinh doanh", "icon", "trending-up"),
                Map.of("code", "TRAVEL", "label", "Du lịch", "icon", "plane"),
                Map.of("code", "ENTERTAINMENT", "label", "Giải trí - Phim ảnh", "icon", "movie"),
                Map.of("code", "SCIENCE", "label", "Khoa học", "icon", "microscope"),
                Map.of("code", "SPORTS", "label", "Thể thao", "icon", "football"),
                Map.of("code", "FOOD", "label", "Ẩm thực", "icon", "soup"),
                Map.of("code", "EDUCATION", "label", "Giáo dục", "icon", "books")
        ));

        result.put("dailyCommitments", List.of(
                Map.of("minutes", 15, "label", "15 phút/ngày", "description", "Nhẹ nhàng, duy trì thói quen"),
                Map.of("minutes", 30, "label", "30 phút/ngày", "description", "Cân bằng - được khuyến nghị"),
                Map.of("minutes", 45, "label", "45 phút/ngày", "description", "Tăng tốc, mục tiêu rõ ràng"),
                Map.of("minutes", 60, "label", "60+ phút/ngày", "description", "Cấp tốc cho kỳ thi sắp tới")
        ));

        return ResponseEntity.ok(Map.of("success", true, "data", result));
    }

    /** Trạng thái onboarding của user hiện tại. */
    @GetMapping("/status")
    public ResponseEntity<?> getStatus(Authentication authentication) {
        User user = resolveUser(authentication);
        if (user == null) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Chưa đăng nhập"));
        }
        UserLearningProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("onboardingCompleted", profile != null && Boolean.TRUE.equals(profile.getOnboardingCompleted()));
        data.put("placementCompleted", profile != null && Boolean.TRUE.equals(profile.getPlacementCompleted()));
        if (profile != null) {
            data.put("selfAssessedLevel", profile.getSelfAssessedLevel());
            data.put("targetLevel", profile.getTargetLevel());
            data.put("targetGoal", profile.getTargetGoal());
            data.put("studyPurpose", profile.getStudyPurpose());
            data.put("interests", profile.getInterests());
            data.put("dailyTimeCommitment", profile.getDailyTimeCommitment());
            data.put("placementScore", profile.getPlacementScore());
            data.put("placementListeningScore", profile.getPlacementListeningScore());
            data.put("placementReadingScore", profile.getPlacementReadingScore());
        }
        return ResponseEntity.ok(Map.of("success", true, "data", data));
    }

    /** Lưu khảo sát onboarding. Người dùng bắt buộc đã đăng nhập. */
    @PostMapping("/submit")
    public ResponseEntity<?> submit(@RequestBody Map<String, Object> body, Authentication authentication) {
        User user = resolveUser(authentication);
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập"));
        }

        String selfLevel = str(body.get("selfAssessedLevel"));
        String targetLevel = str(body.get("targetLevel"));
        String targetGoal = str(body.get("targetGoal"));
        String purpose = str(body.get("studyPurpose"));
        Object interestsObj = body.get("interests");
        Integer daily = body.get("dailyCommitment") != null
                ? ((Number) body.get("dailyCommitment")).intValue() : 30;

        String interests = "";
        if (interestsObj instanceof List<?> list) {
            interests = String.join(",", list.stream().map(String::valueOf).toList());
        } else if (interestsObj != null) {
            interests = interestsObj.toString();
        }

        UserLearningProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    UserLearningProfile p = new UserLearningProfile();
                    p.setUserId(user.getId());
                    return p;
                });

        profile.setSelfAssessedLevel(selfLevel);
        profile.setTargetLevel(targetLevel);
        if (targetGoal != null && !targetGoal.isBlank()) profile.setTargetGoal(targetGoal);
        profile.setStudyPurpose(purpose);
        profile.setInterests(interests);
        profile.setDailyTimeCommitment(daily);
        profile.setOnboardingCompleted(true);
        profile.setUpdatedAt(LocalDateTime.now());
        profileRepository.save(profile);

        // Ghi nhận trình độ tự đánh giá vào user (sẽ được placement test hiệu chỉnh lại)
        if (selfLevel != null && !selfLevel.isBlank()) {
            try {
                user.setLevel(User.Level.valueOf(selfLevel));
                userRepository.save(user);
            } catch (Exception ignored) { }
        }

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("onboardingCompleted", true);
        data.put("selfAssessedLevel", selfLevel);
        data.put("targetLevel", targetLevel);
        data.put("targetGoal", profile.getTargetGoal());
        data.put("studyPurpose", purpose);
        data.put("interests", interests);
        data.put("dailyTimeCommitment", daily);
        data.put("nextStep", "/placement-test");

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Đã lưu khảo sát. Sẵn sàng làm bài kiểm tra đầu vào!",
                "data", data
        ));
    }

    private User resolveUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) return null;
        return userRepository.findByUsername(authentication.getName()).orElse(null);
    }

    private String str(Object o) {
        return o == null ? null : o.toString();
    }
}
