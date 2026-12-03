package com.abcenglish.service;

import com.abcenglish.entity.Notification;
import com.abcenglish.entity.Notification.NotificationType;
import com.abcenglish.entity.User;
import com.abcenglish.entity.UserBadge;
import com.abcenglish.repository.NotificationRepository;
import com.abcenglish.repository.UserBadgeRepository;
import com.abcenglish.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final UserBadgeRepository userBadgeRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               UserBadgeRepository userBadgeRepository,
                               UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userBadgeRepository = userBadgeRepository;
        this.userRepository = userRepository;
    }

    public Page<Notification> getNotifications(Long userId, int page, int size) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(safePage, safeSize));
    }

    public List<Notification> getRecent(Long userId) {
        return notificationRepository.findTop20ByUserIdOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public boolean markAsRead(Long userId, Long notificationId) {
        Notification n = notificationRepository.findById(notificationId).orElse(null);
        if (n == null || !n.getUserId().equals(userId)) {
            return false;
        }
        n.setRead(true);
        notificationRepository.save(n);
        return true;
    }

    @Transactional
    public int markAllAsRead(Long userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalse(userId);
        for (Notification n : unread) {
            n.setRead(true);
        }
        notificationRepository.saveAll(unread);
        return unread.size();
    }

    @Transactional
    public boolean delete(Long userId, Long notificationId) {
        Notification n = notificationRepository.findById(notificationId).orElse(null);
        if (n == null || !n.getUserId().equals(userId)) {
            return false;
        }
        notificationRepository.delete(n);
        return true;
    }

    @Transactional
    public Notification create(Long userId, NotificationType type, String title, String message, String link) {
        Notification n = new Notification(userId, type, title, message, link);
        return notificationRepository.save(n);
    }

    /**
     * Gửi thông báo khi người dùng nhận được badge mới.
     */
    @Transactional
    public void notifyBadgeEarned(Long userId, String badgeName, String badgeIcon) {
        String title = "Bạn vừa nhận được huy hiệu mới!";
        String message = (badgeIcon != null ? badgeIcon + " " : "") + badgeName
                + " đã được thêm vào bộ sưu tập huy hiệu của bạn.";
        // Tránh tạo trùng thông báo badge
        boolean alreadyNotified = notificationRepository.findTop20ByUserIdOrderByCreatedAtDesc(userId).stream()
                .anyMatch(n -> n.getTitle().equals(title) && n.getMessage().equals(message));
        if (!alreadyNotified) {
            create(userId, NotificationType.BADGE_EARNED, title, message, "/gamification");
        }
    }

    /**
     * Gửi thông báo khi người dùng lên level.
     */
    @Transactional
    public void notifyLevelUp(Long userId, String level) {
        create(userId, NotificationType.LEVEL_UP,
                "Chúc mừng! Bạn đã lên level " + level,
                "Bạn đã đạt trình độ " + level + ". Tiếp tục để mở khóa các bài học nâng cao hơn!",
                "/gamification");
    }

    /**
     * Gửi thông báo nhắc nhở học tập nếu chưa học trong 2 ngày.
     */
    @Transactional
    public void sendStudyReminderIfIdle(Long userId) {
        List<Notification> recent = notificationRepository.findTop20ByUserIdOrderByCreatedAtDesc(userId);
        LocalDateTime threshold = LocalDateTime.now().minusDays(2);
        boolean alreadyReminded = recent.stream()
                .anyMatch(n -> n.getType() == NotificationType.STUDY_REMINDER
                        && n.getCreatedAt() != null
                        && n.getCreatedAt().isAfter(threshold));
        if (alreadyReminded) {
            return;
        }
        User user = userRepository.findById(userId).orElse(null);
        String name = user != null && user.getFullName() != null ? user.getFullName() : "bạn";
        create(userId, NotificationType.STUDY_REMINDER,
                "Nhắc nhở học tập",
                "Chào " + name + ", bạn đã không học trong 2 ngày. Hãy quay lại với 10 phút ôn tập mỗi ngày nhé!",
                "/dashboard");
    }

    /**
     * Tạo thông báo chào mừng cho người dùng mới.
     */
    @Transactional
    public void sendWelcome(Long userId, String username) {
        create(userId, NotificationType.SYSTEM,
                "Chào mừng " + username + " đến với ABC English!",
                "Bắt đầu bằng việc kiểm tra trình độ để nhận lộ trình học cá nhân hóa.",
                "/placement-test");
    }

    public Map<String, Object> summary(Long userId) {
        Map<String, Object> map = new java.util.LinkedHashMap<>();
        map.put("unread", getUnreadCount(userId));
        map.put("total", notificationRepository.countByUserId(userId));
        return map;
    }
}
