package com.abcenglish.service;

import com.abcenglish.entity.ChatMessage;
import com.abcenglish.entity.Notification;
import com.abcenglish.entity.User;
import com.abcenglish.repository.ChatMessageRepository;
import com.abcenglish.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Nhắn tin 1-1 (mentor - học viên, hoặc học viên - học viên).
 */
@Service
public class ChatService {

    private static final Logger log = LoggerFactory.getLogger(ChatService.class);

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ChatService(ChatMessageRepository chatMessageRepository,
                       UserRepository userRepository,
                       NotificationService notificationService) {
        this.chatMessageRepository = chatMessageRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    /**
     * Gửi tin nhắn.
     */
    @Transactional
    public ChatMessage sendMessage(Long senderId, Long receiverId, String content) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Nội dung tin nhắn không được để trống");
        }
        if (receiverId == null) {
            throw new IllegalArgumentException("Thiếu người nhận");
        }
        if (receiverId.equals(senderId)) {
            throw new IllegalArgumentException("Không thể gửi tin nhắn cho chính mình");
        }
        User receiver = userRepository.findById(receiverId).orElse(null);
        if (receiver == null) {
            throw new IllegalArgumentException("Người nhận không tồn tại");
        }

        ChatMessage message = new ChatMessage(senderId, receiverId, content.trim());
        ChatMessage saved = chatMessageRepository.save(message);

        // Thông báo cho người nhận
        try {
            User sender = userRepository.findById(senderId).orElse(null);
            String senderName = sender != null
                    ? (sender.getFullName() != null ? sender.getFullName() : sender.getUsername())
                    : "Người dùng";
            notificationService.create(receiverId, Notification.NotificationType.MENTOR_MESSAGE,
                    "Tin nhắn mới từ " + senderName,
                    truncate(saved.getContent(), 120),
                    "/mentor");
        } catch (Exception e) {
            log.warn("Could not create chat notification: {}", e.getMessage());
        }

        return saved;
    }

    /**
     * Lấy hội thoại giữa người dùng hiện tại và người khác.
     */
    public Map<String, Object> getConversation(Long userId, Long otherUserId, int page, int size) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);

        Page<ChatMessage> result = chatMessageRepository.findConversation(
                userId, otherUserId, PageRequest.of(safePage, safeSize));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("content", result.getContent().stream().map(this::toMap).collect(java.util.stream.Collectors.toList()));
        body.put("totalElements", result.getTotalElements());
        body.put("totalPages", result.getTotalPages());
        body.put("number", result.getNumber());
        body.put("size", result.getSize());
        body.put("otherUser", getUserBrief(otherUserId));
        return body;
    }

    /**
     * Đánh dấu đã đọc các tin nhắn từ một người gửi cụ thể.
     */
    @Transactional
    public int markAsSeen(Long userId, Long senderId) {
        List<ChatMessage> unseen = chatMessageRepository.findByReceiverIdAndSenderIdAndSeenFalse(userId, senderId);
        for (ChatMessage m : unseen) {
            m.setSeen(true);
        }
        chatMessageRepository.saveAll(unseen);
        return unseen.size();
    }

    /**
     * Số tin nhắn chưa đọc.
     */
    public long getUnreadCount(Long userId) {
        return chatMessageRepository.countByReceiverIdAndSeenFalse(userId);
    }

    /**
     * Danh sách cuộc trò chuyện gần đây, gom theo người đối diện.
     */
    public List<Map<String, Object>> getRecentChats(Long userId) {
        List<ChatMessage> messages = chatMessageRepository.findAllInvolved(userId);

        // Gom theo đối diện, giữ tin nhắn mới nhất
        Map<Long, ChatMessage> latestByPeer = new LinkedHashMap<>();
        for (ChatMessage m : messages) {
            Long peerId = m.getSenderId().equals(userId) ? m.getReceiverId() : m.getSenderId();
            latestByPeer.merge(peerId, m, (a, b) -> a.getSentAt().isAfter(b.getSentAt()) ? a : b);
        }

        List<Map<String, Object>> chats = new ArrayList<>();
        for (Map.Entry<Long, ChatMessage> entry : latestByPeer.entrySet()) {
            Long peerId = entry.getKey();
            ChatMessage last = entry.getValue();

            long unseen = chatMessageRepository.findByReceiverIdAndSenderIdAndSeenFalse(userId, peerId).size();

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("user", getUserBrief(peerId));
            item.put("lastMessage", last.getContent());
            item.put("lastMessageAt", last.getSentAt());
            item.put("unreadCount", unseen);
            chats.add(item);
        }

        chats.sort(Comparator.comparing(
                (Map<String, Object> c) -> (LocalDateTime) c.get("lastMessageAt"),
                Comparator.nullsLast(Comparator.reverseOrder())));

        return chats;
    }

    /**
     * Tìm người dùng có thể nhắn tin (mentor, teacher, admin).
     */
    public List<Map<String, Object>> findContacts(Long userId, String query) {
        String q = (query == null || query.isBlank()) ? null : query.toLowerCase().trim();
        List<User> users = userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(userId))
                // Chỉ cho phép nhắn với giảng viên / mentor / quản trị viên
                .filter(u -> u.getRole() == User.Role.TEACHER
                        || u.getRole() == User.Role.ADMIN)
                .filter(u -> q == null
                        || u.getUsername().toLowerCase().contains(q)
                        || (u.getFullName() != null && u.getFullName().toLowerCase().contains(q)))
                .limit(50)
                .collect(java.util.stream.Collectors.toList());

        return users.stream().map(u -> getUserBrief(u.getId())).collect(java.util.stream.Collectors.toList());
    }

    // ── helpers ────────────────────────────────────────────────────────

    private Map<String, Object> getUserBrief(Long userId) {
        User u = userRepository.findById(userId).orElse(null);
        Map<String, Object> map = new LinkedHashMap<>();
        if (u == null) {
            map.put("id", userId);
            map.put("username", "unknown");
            map.put("fullName", "Người dùng");
            map.put("role", "STUDENT");
            map.put("avatarUrl", null);
            return map;
        }
        map.put("id", u.getId());
        map.put("username", u.getUsername());
        map.put("fullName", u.getFullName() != null ? u.getFullName() : u.getUsername());
        map.put("role", u.getRole() != null ? u.getRole().name() : "STUDENT");
        map.put("avatarUrl", u.getAvatarUrl());
        map.put("level", u.getLevel() != null ? u.getLevel().name() : null);
        return map;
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

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }
}
