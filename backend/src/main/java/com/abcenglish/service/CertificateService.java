package com.abcenglish.service;

import com.abcenglish.entity.Certificate;
import com.abcenglish.entity.Course;
import com.abcenglish.entity.Lesson;
import com.abcenglish.entity.User;
import com.abcenglish.entity.UserProgress;
import com.abcenglish.repository.CertificateRepository;
import com.abcenglish.repository.CourseRepository;
import com.abcenglish.repository.LessonRepository;
import com.abcenglish.repository.UserProgressRepository;
import com.abcenglish.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/**
 * Quản lý chứng chỉ tốt nghiệp. Chứng chỉ được cấp khi người dùng đã hoàn thành
 * toàn bộ bài học của khóa học (hoặc đạt tỷ lệ hoàn thành tối thiểu).
 */
@Service
public class CertificateService {

    private static final Logger log = LoggerFactory.getLogger(CertificateService.class);

    /** Tỷ lệ bài học tối thiểu để được cấp chứng chỉ */
    private static final double MIN_COMPLETION_RATIO = 1.0;

    private final CertificateRepository certificateRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final UserProgressRepository userProgressRepository;
    private final UserRepository userRepository;

    public CertificateService(CertificateRepository certificateRepository,
                              CourseRepository courseRepository,
                              LessonRepository lessonRepository,
                              UserProgressRepository userProgressRepository,
                              UserRepository userRepository) {
        this.certificateRepository = certificateRepository;
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.userProgressRepository = userProgressRepository;
        this.userRepository = userRepository;
    }

    /**
     * Danh sách chứng chỉ của người dùng, kèm trạng thái các khóa học có thể cấp chứng chỉ.
     */
    public List<Map<String, Object>> getMyCertificates(Long userId) {
        List<Certificate> certificates = certificateRepository.findByUserIdOrderByIssuedAtDesc(userId);
        return certificates.stream().map(this::toMap).collect(java.util.stream.Collectors.toList());
    }

    /**
     * Chi tiết chứng chỉ theo khóa học.
     */
    public Optional<Map<String, Object>> getCertificate(Long userId, Long courseId) {
        return certificateRepository.findByUserIdAndCourseId(userId, courseId).map(this::toMap);
    }

    /**
     * Cấp chứng chỉ cho khóa học nếu người dùng đủ điều kiện.
     */
    @Transactional
    public Map<String, Object> generateCertificate(Long userId, Long courseId) {
        Optional<Certificate> existing = certificateRepository.findByUserIdAndCourseId(userId, courseId);
        if (existing.isPresent()) {
            return toMap(existing.get());
        }

        Course course = courseRepository.findById(courseId).orElse(null);
        if (course == null) {
            throw new IllegalArgumentException("Không tìm thấy khóa học");
        }

        Eligibility eligibility = checkEligibility(userId, courseId);
        if (!eligibility.eligible) {
            throw new IllegalStateException(eligibility.reason);
        }

        User user = userRepository.findById(userId).orElse(null);
        Certificate cert = new Certificate();
        cert.setUserId(userId);
        cert.setCourseId(courseId);
        cert.setCourseTitle(course.getTitle());
        cert.setLevel(course.getLevel());
        cert.setFinalScore(eligibility.averageScore);
        cert.setTotalLessons(eligibility.totalLessons);
        cert.setCertificateCode(generateCode(userId, course));

        Certificate saved = certificateRepository.save(cert);
        log.info("Issued certificate {} to user {} for course {}", saved.getCertificateCode(), userId, courseId);

        return toMap(saved);
    }

    /**
     * Tải chứng chỉ dưới dạng văn bản (HTML để in ra PDF).
     */
    public Map<String, Object> getCertificateForDownload(Long userId, Long courseId) {
        Optional<Certificate> opt = certificateRepository.findByUserIdAndCourseId(userId, courseId);
        if (opt.isEmpty()) {
            throw new IllegalStateException("Bạn chưa có chứng chỉ cho khóa học này");
        }
        Certificate cert = opt.get();
        User user = userRepository.findById(userId).orElse(null);

        Map<String, Object> data = toMap(cert);
        data.put("recipientName", user != null && user.getFullName() != null
                ? user.getFullName() : (user != null ? user.getUsername() : "Học viên"));
        data.put("instructor", courseRepository.findById(courseId).map(Course::getInstructor).orElse("ABC English"));
        return data;
    }

    /**
     * Kiểm tra điều kiện cấp chứng chỉ.
     */
    public Map<String, Object> checkCertificateEligibility(Long userId, Long courseId) {
        Eligibility e = checkEligibility(userId, courseId);
        Map<String, Object> result = new java.util.LinkedHashMap<>();
        result.put("eligible", e.eligible);
        result.put("reason", e.reason);
        result.put("completedLessons", e.completedLessons);
        result.put("totalLessons", e.totalLessons);
        result.put("completionRatio", e.totalLessons > 0
                ? Math.round((e.completedLessons * 100.0 / e.totalLessons) * 10.0) / 10.0
                : 0.0);
        result.put("averageScore", Math.round(e.averageScore * 10.0) / 10.0);
        result.put("alreadyIssued", certificateRepository.findByUserIdAndCourseId(userId, courseId).isPresent());
        return result;
    }

    // ── helpers ────────────────────────────────────────────────────────

    private static class Eligibility {
        boolean eligible;
        String reason;
        int completedLessons;
        int totalLessons;
        double averageScore;
    }

    private Eligibility checkEligibility(Long userId, Long courseId) {
        Eligibility e = new Eligibility();

        List<Lesson> lessons = lessonRepository.findByCourseIdOrderByOrderIndex(courseId);
        e.totalLessons = lessons.size();

        List<UserProgress> progress = userProgressRepository.findByUserIdAndCourseId(userId, courseId);
        e.completedLessons = (int) progress.stream().filter(UserProgress::isCompleted).count();

        e.averageScore = progress.stream()
                .filter(UserProgress::isCompleted)
                .mapToInt(UserProgress::getScore)
                .average()
                .orElse(0.0);

        if (e.totalLessons == 0) {
            e.eligible = false;
            e.reason = "Khóa học chưa có bài học nào.";
            return e;
        }

        double ratio = (double) e.completedLessons / e.totalLessons;
        if (ratio < MIN_COMPLETION_RATIO) {
            e.eligible = false;
            e.reason = String.format(
                    "Bạn đã hoàn thành %d/%d bài học (%.0f%%). Cần hoàn thành toàn bộ để được cấp chứng chỉ.",
                    e.completedLessons, e.totalLessons, ratio * 100);
            return e;
        }

        e.eligible = true;
        e.reason = "Bạn đã đủ điều kiện nhận chứng chỉ!";
        return e;
    }

    private String generateCode(Long userId, Course course) {
        String level = course.getLevel() != null ? course.getLevel().name() : "A1";
        String year = LocalDateTime.now().getYear() + "";
        String suffix = String.format("%06d", (userId * 7919 + course.getId() * 104729) % 1000000);
        return "ABC-" + level + "-" + year + "-" + suffix;
    }

    private Map<String, Object> toMap(Certificate cert) {
        Map<String, Object> map = new java.util.LinkedHashMap<>();
        map.put("id", cert.getId());
        map.put("courseId", cert.getCourseId());
        map.put("courseTitle", cert.getCourseTitle());
        map.put("level", cert.getLevel() != null ? cert.getLevel().name() : null);
        map.put("certificateCode", cert.getCertificateCode());
        map.put("finalScore", Math.round(cert.getFinalScore() * 10.0) / 10.0);
        map.put("totalLessons", cert.getTotalLessons());
        map.put("issuedAt", cert.getIssuedAt() != null
                ? cert.getIssuedAt().format(DateTimeFormatter.ISO_LOCAL_DATE) : null);
        map.put("issuedAtLabel", cert.getIssuedAt() != null
                ? cert.getIssuedAt().format(DateTimeFormatter.ofPattern("dd/MM/yyyy", Locale.forLanguageTag("vi"))) : "");
        return map;
    }
}
