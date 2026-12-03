package com.abcenglish.service;

import com.abcenglish.entity.ChatMessage;
import com.abcenglish.entity.MentorAssignment;
import com.abcenglish.entity.Notification;
import com.abcenglish.entity.User;
import com.abcenglish.repository.ChatMessageRepository;
import com.abcenglish.repository.MentorAssignmentRepository;
import com.abcenglish.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Quản lý phân công mentor và hội thoại mentor - học viên.
 */
@Service
public class MentorService {

    private static final Logger log = LoggerFactory.getLogger(MentorService.class);

    private final MentorAssignmentRepository assignmentRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public MentorService(MentorAssignmentRepository assignmentRepository,
                         ChatMessageRepository chatMessageRepository,
                         UserRepository userRepository,
                         NotificationService notificationService) {
        this.assignmentRepository = assignmentRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    /**
     * Danh sách học viên được phân công cho mentor hiện tại.
     */
    public List<Map<String, Object>> getStudents(Long mentorId) {
        List<MentorAssignment> assignments = assignmentRepository
                .findByMentorIdAndStatus(mentorId, MentorAssignment.Status.ACTIVE);

        List<Map<String, Object>> result = new ArrayList<>();
        for (MentorAssignment a : assignments) {
            User student = userRepository.findById(a.getStudentId()).orElse(null);
            if (student == null) continue;

            long unread = chatMessageRepository
                    .findByReceiverIdAndSenderIdAndSeenFalse(a.getStudentId(), mentorId).size();

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", a.getId());
            item.put("student", userBrief(student));
            item.put("learningGoal", a.getLearningGoal());
            item.put("unreadMessages", unread);
            item.put("assignedAt", a.getAssignedAt());
            item.put("status", a.getStatus() != null ? a.getStatus().name() : "ACTIVE");
            result.add(item);
        }
        return result;
    }

    /**
     * Thông tin mentor của học viên hiện tại.
     */
    public Map<String, Object> getMyMentor(Long studentId) {
        Optional<MentorAssignment> opt = assignmentRepository
                .findFirstByStudentIdAndStatus(studentId, MentorAssignment.Status.ACTIVE);

        Map<String, Object> result = new LinkedHashMap<>();
        if (opt.isEmpty()) {
            result.put("hasMentor", false);
            result.put("id", null);
            result.put("mentor", null);
            result.put("learningGoal", null);
            return result;
        }

        MentorAssignment assignment = opt.get();
        User mentor = userRepository.findById(assignment.getMentorId()).orElse(null);

        result.put("hasMentor", mentor != null);
        result.put("id", assignment.getId());
        result.put("mentor", mentor != null ? userBrief(mentor) : null);
        result.put("learningGoal", assignment.getLearningGoal());
        result.put("assignedAt", assignment.getAssignedAt());
        return result;
    }

    /**
     * Yêu cầu được phân công mentor. Nếu đã có mentor thì trả về mentor hiện tại.
     */
    @Transactional
    public Map<String, Object> requestMentor(Long studentId, String learningGoal) {
        Optional<MentorAssignment> existing = assignmentRepository
                .findFirstByStudentIdAndStatus(studentId, MentorAssignment.Status.ACTIVE);
        if (existing.isPresent()) {
            return getMyMentor(studentId);
        }

        // Chọn mentor ít học viên nhất để phân bổ đều
        User mentor = pickAvailableMentor();
        if (mentor == null) {
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("hasMentor", false);
            result.put("id", null);
            result.put("mentor", null);
            result.put("learningGoal", learningGoal);
            result.put("message", "Hiện chưa có mentor khả dụng. Bạn vẫn có thể dùng AI Mentor 24/7.");
            return result;
        }

        MentorAssignment assignment = new MentorAssignment(studentId, mentor.getId(), learningGoal);
        assignmentRepository.save(assignment);

        notificationService.create(mentor.getId(), Notification.NotificationType.MENTOR_MESSAGE,
                "Bạn có học viên mới",
                "Học viên " + studentId + " vừa được phân công cho bạn.",
                "/mentor");

        return getMyMentor(studentId);
    }

    /**
     * Tự phân công mentor (dùng cho admin/teacher).
     */
    @Transactional
    public Map<String, Object> assign(Long studentId, Long mentorId, String learningGoal) {
        User mentor = userRepository.findById(mentorId).orElse(null);
        if (mentor == null) {
            throw new IllegalArgumentException("Không tìm thấy mentor");
        }
        // Huỷ phân công cũ nếu có
        assignmentRepository.findByStudentId(studentId).forEach(a -> {
            if (a.getStatus() == MentorAssignment.Status.ACTIVE) {
                a.setStatus(MentorAssignment.Status.CANCELLED);
                assignmentRepository.save(a);
            }
        });

        MentorAssignment assignment = new MentorAssignment(studentId, mentorId, learningGoal);
        assignmentRepository.save(assignment);
        return getMyMentor(studentId);
    }

    /**
     * Lấy danh sách tin nhắn của một assignment.
     */
    public List<Map<String, Object>> getMessages(Long assignmentId, Long currentUserId) {
        MentorAssignment assignment = assignmentRepository.findById(assignmentId).orElse(null);
        if (assignment == null) {
            return List.of();
        }

        // Xác định "đối phương" để lấy đúng hội thoại
        Long otherUserId = assignment.getMentorId().equals(currentUserId)
                ? assignment.getStudentId()
                : assignment.getMentorId();

        List<ChatMessage> messages = chatMessageRepository.findConversation(
                currentUserId, otherUserId,
                org.springframework.data.domain.PageRequest.of(0, 200)).getContent();

        List<Map<String, Object>> result = new ArrayList<>();
        for (ChatMessage m : messages) {
            Map<String, Object> item = new LinkedHashMap<>();
            User sender = userRepository.findById(m.getSenderId()).orElse(null);
            item.put("id", m.getId());
            item.put("sender", sender != null ? userBrief(sender) : null);
            item.put("senderId", m.getSenderId());
            item.put("receiverId", m.getReceiverId());
            item.put("content", m.getContent());
            item.put("seen", m.isSeen());
            item.put("sentAt", m.getSentAt());
            result.add(item);
        }
        return result;
    }

    /**
     * Gửi tin nhắn trong assignment.
     */
    @Transactional
    public Map<String, Object> sendMessage(Long assignmentId, Long senderId, String content) {
        MentorAssignment assignment = assignmentRepository.findById(assignmentId).orElse(null);
        if (assignment == null) {
            throw new IllegalArgumentException("Không tìm thấy phiên hỗ trợ");
        }
        if (!assignment.getMentorId().equals(senderId) && !assignment.getStudentId().equals(senderId)) {
            throw new IllegalStateException("Bạn không có quyền gửi tin nhắn trong phiên này");
        }

        Long receiverId = assignment.getMentorId().equals(senderId)
                ? assignment.getStudentId()
                : assignment.getMentorId();

        ChatMessage message = chatMessageRepository.save(new ChatMessage(senderId, receiverId, content));

        User sender = userRepository.findById(senderId).orElse(null);
        String senderName = sender != null
                ? (sender.getFullName() != null ? sender.getFullName() : sender.getUsername())
                : "Người dùng";
        notificationService.create(receiverId, Notification.NotificationType.MENTOR_MESSAGE,
                "Tin nhắn mới từ " + senderName,
                content != null && content.length() > 120 ? content.substring(0, 120) + "..." : content,
                "/mentor");

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", message.getId());
        result.put("senderId", message.getSenderId());
        result.put("receiverId", message.getReceiverId());
        result.put("content", message.getContent());
        result.put("seen", message.isSeen());
        result.put("sentAt", message.getSentAt());
        return result;
    }

    // ── helpers ────────────────────────────────────────────────────────

    private User pickAvailableMentor() {
        List<User> mentors = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.TEACHER || u.getRole() == User.Role.ADMIN)
                .filter(User::isEnabled)
                .collect(java.util.stream.Collectors.toList());

        if (mentors.isEmpty()) {
            return null;
        }
        // Ưu tiên mentor có ít học viên nhất
        return mentors.stream()
                .min((a, b) -> Long.compare(
                        assignmentRepository.countByMentorIdAndStatus(a.getId(), MentorAssignment.Status.ACTIVE),
                        assignmentRepository.countByMentorIdAndStatus(b.getId(), MentorAssignment.Status.ACTIVE)))
                .orElse(null);
    }

    private Map<String, Object> userBrief(User u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", u.getId());
        map.put("username", u.getUsername());
        map.put("fullName", u.getFullName() != null ? u.getFullName() : u.getUsername());
        map.put("avatarUrl", u.getAvatarUrl());
        map.put("level", u.getLevel() != null ? u.getLevel().name() : null);
        map.put("role", u.getRole() != null ? u.getRole().name() : "STUDENT");
        return map;
    }
}
