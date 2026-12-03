package com.abcenglish.controller;

import com.abcenglish.service.JwtService;
import com.abcenglish.service.MentorService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mentor")
@CrossOrigin(origins = "*")
public class MentorController {

    private static final Logger log = LoggerFactory.getLogger(MentorController.class);

    private final MentorService mentorService;
    private final JwtService jwtService;

    public MentorController(MentorService mentorService, JwtService jwtService) {
        this.mentorService = mentorService;
        this.jwtService = jwtService;
    }

    private Long extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return jwtService.extractUserIdFromToken(authHeader.substring(7));
        }
        return null;
    }

    /**
     * Danh sách học viên (dành cho mentor/teacher/admin).
     */
    @GetMapping("/students")
    public ResponseEntity<List<Map<String, Object>>> getStudents(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(List.of());
            }
            return ResponseEntity.ok(mentorService.getStudents(userId));
        } catch (Exception e) {
            log.error("Error getting mentor students: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(List.of());
        }
    }

    /**
     * Mentor của học viên hiện tại.
     */
    @GetMapping("/my-mentor")
    public ResponseEntity<Map<String, Object>> getMyMentor(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            return ResponseEntity.ok(mentorService.getMyMentor(userId));
        } catch (Exception e) {
            log.error("Error getting my mentor: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to get mentor"));
        }
    }

    /**
     * Yêu cầu phân công mentor.
     */
    @PostMapping("/request")
    public ResponseEntity<Map<String, Object>> requestMentor(HttpServletRequest request,
                                                              @RequestBody(required = false) Map<String, Object> body) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            String goal = body != null && body.get("learningGoal") != null
                    ? body.get("learningGoal").toString() : null;
            return ResponseEntity.ok(mentorService.requestMentor(userId, goal));
        } catch (Exception e) {
            log.error("Error requesting mentor: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to request mentor"));
        }
    }

    /**
     * Danh sách tin nhắn của một phiên hỗ trợ.
     */
    @GetMapping("/messages/{assignmentId}")
    public ResponseEntity<List<Map<String, Object>>> getMessages(HttpServletRequest request,
                                                                @PathVariable Long assignmentId) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(List.of());
            }
            return ResponseEntity.ok(mentorService.getMessages(assignmentId, userId));
        } catch (Exception e) {
            log.error("Error getting mentor messages: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(List.of());
        }
    }

    /**
     * Gửi tin nhắn trong phiên hỗ trợ.
     */
    @PostMapping("/messages/{assignmentId}")
    public ResponseEntity<Map<String, Object>> sendMessage(HttpServletRequest request,
                                                           @PathVariable Long assignmentId,
                                                           @RequestBody Map<String, Object> body) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            String content = body.get("content") == null ? null : body.get("content").toString();
            return ResponseEntity.ok(mentorService.sendMessage(assignmentId, userId, content));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(403).body(error(e.getMessage()));
        } catch (Exception e) {
            log.error("Error sending mentor message: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to send message"));
        }
    }

    /**
     * Mentor phân công trực tiếp cho học viên (teacher/admin).
     */
    @PostMapping("/assign")
    public ResponseEntity<Map<String, Object>> assign(HttpServletRequest request,
                                                      @RequestBody Map<String, Object> body) {
        try {
            Long mentorId = body.get("mentorId") == null ? null
                    : Long.valueOf(body.get("mentorId").toString());
            Long studentId = body.get("studentId") == null ? null
                    : Long.valueOf(body.get("studentId").toString());
            String goal = body.get("learningGoal") == null ? null : body.get("learningGoal").toString();

            if (mentorId == null || studentId == null) {
                return ResponseEntity.badRequest().body(error("Thiếu mentorId hoặc studentId"));
            }
            return ResponseEntity.ok(mentorService.assign(studentId, mentorId, goal));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        } catch (Exception e) {
            log.error("Error assigning mentor: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to assign mentor"));
        }
    }

    private Map<String, Object> error(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", message);
        return body;
    }
}
