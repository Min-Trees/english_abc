package com.abcenglish.controller;

import com.abcenglish.dto.ApiResponse;
import com.abcenglish.entity.Notification;
import com.abcenglish.service.JwtService;
import com.abcenglish.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    private static final Logger log = LoggerFactory.getLogger(NotificationController.class);

    private final NotificationService notificationService;
    private final JwtService jwtService;

    public NotificationController(NotificationService notificationService, JwtService jwtService) {
        this.notificationService = notificationService;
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
     * Danh sách thông báo (phân trang). Trả về shape Page để frontend đọc data.content.
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getNotifications(HttpServletRequest request,
                                                               @RequestParam(defaultValue = "0") int page,
                                                               @RequestParam(defaultValue = "20") int size) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(emptyPage());
            }
            Page<Notification> result = notificationService.getNotifications(userId, page, size);
            Map<String, Object> body = new java.util.LinkedHashMap<>();
            body.put("content", result.getContent());
            body.put("totalElements", result.getTotalElements());
            body.put("totalPages", result.getTotalPages());
            body.put("number", result.getNumber());
            body.put("size", result.getSize());
            body.put("unreadCount", notificationService.getUnreadCount(userId));
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            log.error("Error getting notifications: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(emptyPage());
        }
    }

    /**
     * Endpoint tương thích cho NotificationBell: /api/notifications/unread/count
     */
    @GetMapping("/unread/count")
    public ResponseEntity<Map<String, Object>> getUnreadCount(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            long count = userId == null ? 0 : notificationService.getUnreadCount(userId);
            Map<String, Object> body = new java.util.LinkedHashMap<>();
            body.put("count", count);
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            log.error("Error getting unread count: {}", e.getMessage(), e);
            return ResponseEntity.ok(Map.of("count", 0));
        }
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Object>> getUnreadCountAlt(HttpServletRequest request) {
        return getUnreadCount(request);
    }

    @GetMapping("/recent")
    public ResponseEntity<ApiResponse<List<Notification>>> getRecent(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            List<Notification> list = userId == null ? List.of() : notificationService.getRecent(userId);
            return ResponseEntity.ok(ApiResponse.ok(list));
        } catch (Exception e) {
            log.error("Error getting recent notifications: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get notifications"));
        }
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Boolean>> markAsRead(HttpServletRequest request,
                                                          @PathVariable Long id) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(false));
            }
            boolean ok = notificationService.markAsRead(userId, id);
            return ResponseEntity.ok(ApiResponse.ok(ok));
        } catch (Exception e) {
            log.error("Error marking notification as read: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to mark as read"));
        }
    }

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<Integer>> markAllAsRead(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(0));
            }
            int count = notificationService.markAllAsRead(userId);
            return ResponseEntity.ok(ApiResponse.ok(count));
        } catch (Exception e) {
            log.error("Error marking all as read: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to mark all as read"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> delete(HttpServletRequest request,
                                                       @PathVariable Long id) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(ApiResponse.ok(false));
            }
            boolean ok = notificationService.delete(userId, id);
            return ResponseEntity.ok(ApiResponse.ok(ok));
        } catch (Exception e) {
            log.error("Error deleting notification: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to delete"));
        }
    }

    private Map<String, Object> emptyPage() {
        Map<String, Object> body = new java.util.LinkedHashMap<>();
        body.put("content", List.of());
        body.put("totalElements", 0);
        body.put("totalPages", 0);
        body.put("number", 0);
        body.put("size", 20);
        body.put("unreadCount", 0);
        return body;
    }
}
