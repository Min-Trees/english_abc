package com.abcenglish.service;

import com.abcenglish.dto.CourseDTO;
import com.abcenglish.dto.VocabDTO;
import com.abcenglish.entity.Course;
import com.abcenglish.entity.Lesson;
import com.abcenglish.entity.User;
import com.abcenglish.entity.UserProgress;
import com.abcenglish.entity.VocabularyWord;
import com.abcenglish.repository.CourseRepository;
import com.abcenglish.repository.LessonRepository;
import com.abcenglish.repository.UserProgressRepository;
import com.abcenglish.repository.VocabularyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final UserProgressRepository progressRepository;

    public CourseService(CourseRepository courseRepository, LessonRepository lessonRepository,
                         UserProgressRepository progressRepository) {
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.progressRepository = progressRepository;
    }

    public List<CourseDTO> getAllCourses() {
        List<Course> courses = courseRepository.findAll();
        List<CourseDTO> result = new ArrayList<CourseDTO>();
        for (Course course : courses) {
            result.add(CourseDTO.fromEntity(course));
        }
        return result;
    }

    public List<CourseDTO> getCoursesByLevel(String level) {
        try {
            User.Level lvl = User.Level.valueOf(level.toUpperCase());
            List<Course> courses = courseRepository.findByLevel(lvl);
            List<CourseDTO> result = new ArrayList<CourseDTO>();
            for (Course course : courses) {
                result.add(CourseDTO.fromEntity(course));
            }
            return result;
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    public List<CourseDTO> getFeaturedCourses() {
        List<Course> courses = courseRepository.findByFeaturedTrue();
        List<CourseDTO> result = new ArrayList<CourseDTO>();
        for (Course course : courses) {
            result.add(CourseDTO.fromEntity(course));
        }
        return result;
    }

    public CourseDTO getCourseById(Long id) {
        return courseRepository.findById(id).map(CourseDTO::fromEntity).orElse(null);
    }

    public List<Lesson> getLessonsByCourse(Long courseId) {
        return lessonRepository.findByCourseIdOrderByOrderIndex(courseId);
    }

    public Map<String, Object> getCourseProgress(Long courseId, Long userId) {
        List<UserProgress> progress = progressRepository.findByUserIdAndCourseId(userId, courseId);
        List<Lesson> lessons = lessonRepository.findByCourseIdOrderByOrderIndex(courseId);

        Map<String, Object> result = new HashMap<String, Object>();
        result.put("totalLessons", lessons.size());
        long completedCount = progress.stream().filter(UserProgress::isCompleted).count();
        result.put("completedLessons", completedCount);

        List<Map<String, Object>> lessonMaps = new ArrayList<Map<String, Object>>();
        for (Lesson l : lessons) {
            Map<String, Object> lessonMap = new HashMap<String, Object>();
            lessonMap.put("id", l.getId());
            lessonMap.put("title", l.getTitle());
            lessonMap.put("durationMinutes", l.getDurationMinutes());
            boolean isCompleted = false;
            for (UserProgress p : progress) {
                if (p.getLessonId() != null && p.getLessonId().equals(l.getId()) && p.isCompleted()) {
                    isCompleted = true;
                    break;
                }
            }
            lessonMap.put("completed", isCompleted);
            lessonMaps.add(lessonMap);
        }
        result.put("lessons", lessonMaps);
        return result;
    }

    /**
     * Tìm kiếm khóa học theo từ khoá (tiêu đề, mô tả, danh mục, giảng viên).
     */
    public List<CourseDTO> searchCourses(String query, String level) {
        String q = query == null ? "" : query.trim().toLowerCase();

        return courseRepository.findAll().stream()
                .filter(c -> level == null || level.isBlank()
                        || (c.getLevel() != null && c.getLevel().name().equalsIgnoreCase(level)))
                .filter(c -> q.isEmpty()
                        || contains(c.getTitle(), q)
                        || contains(c.getDescription(), q)
                        || contains(c.getCategory(), q)
                        || contains(c.getInstructor(), q))
                .map(CourseDTO::fromEntity)
                .collect(Collectors.toList());
    }

    private boolean contains(String source, String q) {
        return source != null && source.toLowerCase().contains(q);
    }

    /**
     * Các khóa học người dùng đã đăng ký / đang học.
     */
    public List<CourseDTO> getMyCourses(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }
        List<UserProgress> progressList = progressRepository.findByUserId(userId);
        Set<Long> courseIds = progressList.stream()
                .map(UserProgress::getCourseId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        List<CourseDTO> result = new ArrayList<>();
        for (Long courseId : courseIds) {
            courseRepository.findById(courseId)
                    .map(CourseDTO::fromEntity)
                    .ifPresent(result::add);
        }
        return result;
    }

    /**
     * Đăng ký khóa học.
     */
    @Transactional
    public Map<String, Object> enroll(Long courseId, Long userId) {
        Course course = courseRepository.findById(courseId).orElse(null);
        if (course == null) {
            throw new IllegalArgumentException("Không tìm thấy khóa học");
        }
        if (userId == null) {
            throw new IllegalStateException("Cần đăng nhập để đăng ký khóa học");
        }

        // Đã có tiến độ cho khóa học này chưa?
        boolean alreadyEnrolled = progressRepository.findByUserIdAndCourseId(userId, courseId).stream()
                .anyMatch(p -> p.getLessonId() == null);

        if (!alreadyEnrolled) {
            UserProgress progress = new UserProgress();
            progress.setUserId(userId);
            progress.setCourseId(courseId);
            progress.setCompleted(false);
            progressRepository.save(progress);
        }

        course.setEnrolledCount(course.getEnrolledCount() + 1);
        courseRepository.save(course);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Đăng ký khóa học thành công");
        result.put("courseId", courseId);
        result.put("alreadyEnrolled", alreadyEnrolled);
        return result;
    }

    /**
     * Duyệt khóa học (Admin): đưa khóa học lên hiển thị công khai.
     */
    @Transactional
    public Map<String, Object> approveCourse(Long courseId) {
        Course course = courseRepository.findById(courseId).orElse(null);
        if (course == null) {
            throw new IllegalArgumentException("Không tìm thấy khóa học");
        }
        course.setActive(true);
        courseRepository.save(course);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Đã duyệt khóa học");
        result.put("courseId", courseId);
        return result;
    }

    /**
     * Danh sách khóa học chờ duyệt.
     */
    public List<CourseDTO> getPendingCourses() {
        List<CourseDTO> result = new ArrayList<>();
        for (Course c : courseRepository.findAll()) {
            if (!c.isActive()) {
                result.add(CourseDTO.fromEntity(c));
            }
        }
        return result;
    }

    /**
     * Chia khóa học thành các chương (nhóm bài học).
     */
    public List<Map<String, Object>> getChapters(Long courseId) {
        List<Lesson> lessons = lessonRepository.findByCourseIdOrderByOrderIndex(courseId);
        List<Map<String, Object>> chapters = new ArrayList<>();

        // Gom theo nhóm 5 bài học
        int chapterSize = 5;
        int index = 0;
        int chapterNo = 1;
        while (index < lessons.size()) {
            int end = Math.min(index + chapterSize, lessons.size());
            List<Lesson> group = lessons.subList(index, end);

            Map<String, Object> chapter = new LinkedHashMap<>();
            chapter.put("id", courseId + "-" + chapterNo);
            chapter.put("chapterNumber", chapterNo);
            chapter.put("title", "Chương " + chapterNo + ": " + group.get(0).getTitle());
            chapter.put("lessonCount", group.size());

            List<Map<String, Object>> chapterLessons = new ArrayList<>();
            for (Lesson l : group) {
                Map<String, Object> lm = new LinkedHashMap<>();
                lm.put("id", l.getId());
                lm.put("title", l.getTitle());
                lm.put("orderIndex", l.getOrderIndex());
                lm.put("durationMinutes", l.getDurationMinutes());
                chapterLessons.add(lm);
            }
            chapter.put("lessons", chapterLessons);
            chapters.add(chapter);

            index = end;
            chapterNo++;
        }

        return chapters;
    }
}
