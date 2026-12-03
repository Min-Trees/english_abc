package com.abcenglish.controller;

import com.abcenglish.entity.ChatMessage;
import com.abcenglish.service.ChatService;
import com.abcenglish.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    private static final Logger log = LoggerFactory.getLogger(ChatController.class);

    private final ChatService chatService;
    private final JwtService jwtService;

    public ChatController(ChatService chatService, JwtService jwtService) {
        this.chatService = chatService;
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
     * Gửi tin nhắn. Body: { "receiverId": 2, "content": "..." }
     */
    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> send(HttpServletRequest request,
                                                    @RequestBody Map<String, Object> body) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            Long receiverId = body.get("receiverId") == null ? null
                    : Long.valueOf(body.get("receiverId").toString());
            String content = body.get("content") == null ? null : body.get("content").toString();

            ChatMessage message = chatService.sendMessage(userId, receiverId, content);
            return ResponseEntity.ok(toMap(message));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        } catch (Exception e) {
            log.error("Error sending chat message: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to send message"));
        }
    }

    /**
     * Hội thoại với một người khác.
     */
    @GetMapping("/conversation/{otherUserId}")
    public ResponseEntity<Map<String, Object>> getConversation(HttpServletRequest request,
                                                               @PathVariable Long otherUserId,
                                                               @RequestParam(defaultValue = "0") int page,
                                                               @RequestParam(defaultValue = "50") int size) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            return ResponseEntity.ok(chatService.getConversation(userId, otherUserId, page, size));
        } catch (Exception e) {
            log.error("Error getting conversation: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to get conversation"));
        }
    }

    /**
     * Đánh dấu đã đọc tin nhắn từ một người gửi.
     */
    @PostMapping("/conversation/{senderId}/seen")
    public ResponseEntity<Map<String, Object>> markAsSeen(HttpServletRequest request,
                                                          @PathVariable Long senderId) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.status(401).body(error("Chưa đăng nhập"));
            }
            int count = chatService.markAsSeen(userId, senderId);
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("marked", count);
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            log.error("Error marking chat as seen: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(error("Failed to mark as seen"));
        }
    }

    /**
     * Số tin nhắn chưa đọc.
     */
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Object>> getUnreadCount(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            long count = userId == null ? 0 : chatService.getUnreadCount(userId);
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("count", count);
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            log.error("Error getting chat unread count: {}", e.getMessage(), e);
            return ResponseEntity.ok(Map.of("count", 0));
        }
    }

    /**
     * Danh sách cuộc trò chuyện gần đây.
     */
    @GetMapping("/recent")
    public ResponseEntity<List<Map<String, Object>>> getRecentChats(HttpServletRequest request) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(List.of());
            }
            return ResponseEntity.ok(chatService.getRecentChats(userId));
        } catch (Exception e) {
            log.error("Error getting recent chats: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(List.of());
        }
    }

    /**
     * Tìm người dùng để bắt đầu cuộc trò chuyện.
     */
    @GetMapping("/contacts")
    public ResponseEntity<List<Map<String, Object>>> getContacts(HttpServletRequest request,
                                                                @RequestParam(required = false) String q) {
        try {
            Long userId = extractUserId(request);
            if (userId == null) {
                return ResponseEntity.ok(List.of());
            }
            return ResponseEntity.ok(chatService.findContacts(userId, q));
        } catch (Exception e) {
            log.error("Error getting contacts: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(List.of());
        }
    }

    private Map<String, Object> toMap(ChatMessage m) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("senderId", m.getSenderId());
        map.put("receiverId", m.getReceiverId());
        map.put("content", m.getContent());
        map.put("seen", m.isSeen());
        map.put("sentAt", m.getSentAt());
        return map;
    }

    private Map<String, Object> error(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", message);
        return body;
    }
}
