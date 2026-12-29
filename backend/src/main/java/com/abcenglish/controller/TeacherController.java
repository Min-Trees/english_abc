package com.abcenglish.controller;

import com.abcenglish.dto.ApiResponse;
import com.abcenglish.entity.Exercise;
import com.abcenglish.entity.ExerciseQuestion;
import com.abcenglish.entity.Lesson;
import com.abcenglish.entity.User;
import com.abcenglish.repository.UserRepository;
import com.abcenglish.service.TeacherContentService;
import com.abcenglish.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teacher")
@CrossOrigin(origins = "*")
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
public class TeacherController {

    private final TeacherContentService teacherService;
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public TeacherController(TeacherContentService teacherService, JwtService jwtService, UserRepository userRepository) {
        this.teacherService = teacherService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    private Long getUserId(HttpServletRequest request) {
        Long userId = jwtService.extractUserId(request);
        return userId;
    }

    // ─── Lessons ───────────────────────────────────────────────────────────────

    @PostMapping("/lessons")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createLesson(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Long userId = getUserId(request);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));

        Long courseId = parseLong(body.get("courseId"));
        String title = (String) body.get("title");
        String content = (String) body.get("content");
        String videoUrl = body.get("videoUrl") != null ? body.get("videoUrl").toString() : null;
        int orderIndex = body.get("orderIndex") != null ? ((Number) body.get("orderIndex")).intValue() : 0;
        int duration = body.get("durationMinutes") != null ? ((Number) body.get("durationMinutes")).intValue() : 15;

        Lesson lesson = teacherService.createLessonForApproval(courseId, title, content, videoUrl, orderIndex, duration, userId);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("id", lesson.getId(), "title", lesson.getTitle())));
    }

    @PostMapping("/lessons/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateLesson(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String title = (String) body.get("title");
        String content = (String) body.get("content");
        String videoUrl = body.get("videoUrl") != null ? body.get("videoUrl").toString() : null;
        int orderIndex = body.get("orderIndex") != null ? ((Number) body.get("orderIndex")).intValue() : -1;
        int duration = body.get("durationMinutes") != null ? ((Number) body.get("durationMinutes")).intValue() : 0;

        Lesson lesson = teacherService.createLessonForApproval(null, title, content, videoUrl, orderIndex, duration, null);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("id", id)));
    }

    // ─── Exercises ─────────────────────────────────────────────────────────────

    @PostMapping("/exercises")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createExercise(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Long userId = getUserId(request);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));

        Long courseId = parseLong(body.get("courseId"));
        Long lessonId = parseLong(body.get("lessonId"));
        String title = (String) body.get("title");
        String description = (String) body.get("description");
        String type = body.get("type") != null ? body.get("type").toString() : "MIXED";
        String level = body.get("level") != null ? body.get("level").toString() : "A1";
        String topic = body.get("topic") != null ? body.get("topic").toString() : null;
        String content = body.get("content") != null ? body.get("content").toString() : null;
        // Frontend cũ gửi lessonId qua field content dạng "lesson_<id>" — chuẩn hoá về category ở service.
        if (lessonId == null && content != null && content.startsWith("lesson_")) {
            lessonId = parseLong(content.substring(7));
            content = null;
        }
        int duration = body.get("durationMinutes") != null ? ((Number) body.get("durationMinutes")).intValue() : 15;
        int maxScore = body.get("maxScore") != null ? ((Number) body.get("maxScore")).intValue() : 10;

        try {
            Exercise exercise = teacherService.createExercise(courseId, lessonId, title, description, type, level, topic, content, duration, maxScore, userId);
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("id", exercise.getId());
            result.put("title", exercise.getTitle());
            result.put("active", exercise.isActive());
            result.put("category", exercise.getCategory());
            return ResponseEntity.ok(ApiResponse.ok(result));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/exercises/{id}/questions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addQuestion(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String question = (String) body.get("question");
        String type = body.get("type") != null ? body.get("type").toString() : "MULTIPLE_CHOICE";
        List<String> options = body.get("options") != null ? (List<String>) body.get("options") : null;
        String correctAnswer = body.get("correctAnswer") != null ? body.get("correctAnswer").toString() : null;
        String explanation = body.get("explanation") != null ? body.get("explanation").toString() : null;
        int points = body.get("points") != null ? ((Number) body.get("points")).intValue() : 1;
        int orderIndex = body.get("orderIndex") != null ? ((Number) body.get("orderIndex")).intValue() : 0;

        try {
            ExerciseQuestion q = teacherService.addQuestion(id, question, type, options, correctAnswer, explanation, points, orderIndex);
            return ResponseEntity.ok(ApiResponse.ok(Map.of("id", q.getId())));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/exercises/mine")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyExercises(HttpServletRequest request) {
        Long userId = getUserId(request);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        List<Map<String, Object>> result = new ArrayList<>();
        for (Exercise e : teacherService.getMyExercises(userId)) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", e.getId());
            m.put("title", e.getTitle());
            m.put("description", e.getDescription());
            m.put("type", e.getType() != null ? e.getType().name() : null);
            m.put("level", e.getLevel() != null ? e.getLevel().name() : null);
            m.put("topic", e.getTopic());
            m.put("category", e.getCategory());
            m.put("content", e.getContent());
            m.put("durationMinutes", e.getDurationMinutes());
            m.put("maxScore", e.getMaxScore());
            m.put("active", e.isActive());
            m.put("createdAt", e.getCreatedAt() != null ? e.getCreatedAt().toString() : null);
            result.add(m);
        }
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @PostMapping("/exercises/{id}/approve")
    public ResponseEntity<ApiResponse<Map<String, Object>>> approveExercise(@PathVariable Long id, HttpServletRequest request) {
        Long userId = getUserId(request);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        boolean isAdmin = userRepository.findById(userId).map(u -> u.getRole() == User.Role.ADMIN).orElse(false);
        try {
            Exercise e = teacherService.approveExercise(id, userId, isAdmin);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", e.getId());
            m.put("active", e.isActive());
            m.put("message", "Đã duyệt bài tập. Học viên có thể nhìn thấy bài này trong bài học liên kết.");
            return ResponseEntity.ok(ApiResponse.ok(m));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error(e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/exercises/save-generated")
    @SuppressWarnings("unchecked")
    public ResponseEntity<ApiResponse<Map<String, Object>>> saveGeneratedExercise(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Long userId = getUserId(request);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        Long courseId = parseLong(body.get("courseId"));
        Long lessonId = parseLong(body.get("lessonId"));
        String title = body.get("title") != null ? body.get("title").toString() : null;
        String description = body.get("description") != null ? body.get("description").toString() : null;
        String type = body.get("type") != null ? body.get("type").toString() : "MIXED";
        String level = body.get("level") != null ? body.get("level").toString() : "A1";
        String topic = body.get("topic") != null ? body.get("topic").toString() : null;
        String content = body.get("content") != null ? body.get("content").toString() : null;
        List<Map<String, Object>> questions = body.get("questions") instanceof List ? (List<Map<String, Object>>) body.get("questions") : List.of();
        try {
            Exercise saved = teacherService.saveGeneratedExercise(courseId, lessonId, title, description, type, level, topic, content, questions, userId);
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("id", saved.getId());
            result.put("exerciseId", saved.getId());
            result.put("title", saved.getTitle());
            result.put("active", saved.isActive());
            result.put("category", saved.getCategory());
            result.put("maxScore", saved.getMaxScore());
            result.put("questionCount", questions.size());
            return ResponseEntity.ok(ApiResponse.ok(result));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ─── AI Generation ─────────────────────────────────────────────────────────

    @PostMapping("/generate-exercises")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateExercises(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Long userId = getUserId(request);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));

        String type = body.get("type") != null ? body.get("type").toString() : "GRAMMAR";
        String level = body.get("level") != null ? body.get("level").toString() : "A1";
        String topic = body.get("topic") != null ? body.get("topic").toString() : "General English";
        if (topic.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Chủ đề không được trống."));
        }

        List<Map<String, Object>> questions;
        try {
            questions = teacherService.generateExercisesWithAI(null, type, level, topic);
        } catch (IllegalStateException | IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(ApiResponse.error(e.getMessage()));
        }

        Long courseId = parseLong(body.get("courseId"));
        Long lessonId = parseLong(body.get("lessonId"));
        String title = body.get("title") != null ? body.get("title").toString() : topic + " - " + type;
        String description = body.get("description") != null ? body.get("description").toString() : null;
        String content = body.get("content") != null ? body.get("content").toString() : null;

        Exercise saved = null;
        if (Boolean.TRUE.equals(body.get("save"))) {
            try {
                saved = teacherService.saveGeneratedExercise(courseId, lessonId, title, description, type, level, topic, content, questions, userId);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("questions", questions);
        result.put("topic", topic);
        result.put("level", level);
        result.put("type", type);
        if (saved != null) {
            result.put("exerciseId", saved.getId());
            result.put("id", saved.getId());
            result.put("savedExerciseTitle", saved.getTitle());
            result.put("category", saved.getCategory());
            result.put("active", saved.isActive());
        }

        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @PostMapping("/generate-from-content")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateFromContent(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Long userId = getUserId(request);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));

        String content = (String) body.get("content");
        String level = body.get("level") != null ? body.get("level").toString() : "A1";
        String topic = body.get("topic") != null ? body.get("topic").toString() : "Lesson Content";
        int count = body.get("count") != null ? ((Number) body.get("count")).intValue() : 5;

        try {
            List<Map<String, Object>> questions = teacherService.generateQuestionsFromContent(content, level, topic, count);
            return ResponseEntity.ok(ApiResponse.ok(Map.of("questions", questions, "topic", topic, "level", level)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(ApiResponse.error(e.getMessage()));
        }
    }

    // ─── Submissions ────────────────────────────────────────────────────────────

    @GetMapping("/submissions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSubmissions(HttpServletRequest request) {
        Long userId = getUserId(request);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getPendingApprovals(userId)));
    }

    @GetMapping("/submissions/exercise/{exerciseId}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getExerciseSubmissions(
            @PathVariable Long exerciseId) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getStudentSubmissions(exerciseId)));
    }

    private Long parseLong(Object obj) {
        if (obj == null) return null;
        if (obj instanceof Number) return ((Number) obj).longValue();
        try { return Long.parseLong(obj.toString()); } catch (Exception e) { return null; }
    }
}
