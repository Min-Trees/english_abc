package com.abcenglish.controller;

import com.abcenglish.dto.CourseDTO;
import com.abcenglish.entity.Lesson;
import com.abcenglish.service.CourseService;
import com.abcenglish.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = "*")
public class CourseController {

    private final CourseService courseService;
    private final JwtService jwtService;

    public CourseController(CourseService courseService, JwtService jwtService) {
        this.courseService = courseService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public ResponseEntity<List<CourseDTO>> getAllCourses() {
        return ResponseEntity.ok(courseService.getAllCourses());
    }

    @GetMapping("/featured")
    public ResponseEntity<List<CourseDTO>> getFeaturedCourses() {
        return ResponseEntity.ok(courseService.getFeaturedCourses());
    }

    @GetMapping("/level/{level}")
    public ResponseEntity<List<CourseDTO>> getCoursesByLevel(@PathVariable String level) {
        return ResponseEntity.ok(courseService.getCoursesByLevel(level));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseDTO> getCourseById(@PathVariable Long id) {
        CourseDTO course = courseService.getCourseById(id);
        if (course == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(course);
    }

    @GetMapping("/{courseId}/lessons")
    public ResponseEntity<List<Lesson>> getLessons(@PathVariable Long courseId) {
        return ResponseEntity.ok(courseService.getLessonsByCourse(courseId));
    }

    @GetMapping("/{courseId}/progress")
    public ResponseEntity<Map<String, Object>> getCourseProgress(
            @PathVariable Long courseId,
            @RequestParam Long userId
    ) {
        return ResponseEntity.ok(courseService.getCourseProgress(courseId, userId));
    }

    /**
     * Tìm kiếm khóa học.
     */
    @GetMapping("/search")
    public ResponseEntity<List<CourseDTO>> searchCourses(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String level
    ) {
        return ResponseEntity.ok(courseService.searchCourses(q, level));
    }

    /**
     * Khóa học người dùng đang học.
     */
    @GetMapping("/my")
    public ResponseEntity<List<CourseDTO>> getMyCourses(HttpServletRequest request) {
        Long userId = jwtService.extractUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(List.of());
        }
        return ResponseEntity.ok(courseService.getMyCourses(userId));
    }

    /**
     * Đăng ký khóa học.
     */
    @PostMapping("/{courseId}/enroll")
    public ResponseEntity<Map<String, Object>> enroll(@PathVariable Long courseId,
                                                      HttpServletRequest request) {
        Long userId = jwtService.extractUserId(request);
        try {
            return ResponseEntity.ok(courseService.enroll(courseId, userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(401).body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Danh sách chương của khóa học.
     */
    @GetMapping("/{courseId}/chapters")
    public ResponseEntity<List<Map<String, Object>>> getChapters(@PathVariable Long courseId) {
        return ResponseEntity.ok(courseService.getChapters(courseId));
    }

    /**
     * Duyệt khóa học (Admin).
     */
    @PostMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveCourse(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(courseService.approveCourse(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", e.getMessage()));
        }
    }
}
