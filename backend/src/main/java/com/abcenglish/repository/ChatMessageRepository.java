package com.abcenglish.repository;

import com.abcenglish.entity.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    /**
     * Lấy hội thoại giữa 2 người dùng (cả 2 chiều), sắp xếp tăng dần theo thời gian.
     */
    @Query("SELECT m FROM ChatMessage m WHERE (m.senderId = :userId AND m.receiverId = :otherId) "
            + "OR (m.senderId = :otherId AND m.receiverId = :userId) ORDER BY m.sentAt ASC")
    Page<ChatMessage> findConversation(@Param("userId") Long userId,
                                        @Param("otherId") Long otherId,
                                        Pageable pageable);

    /**
     * Danh sách tin nhắn có liên quan tới người dùng, sắp xếp giảm dần theo thời gian.
     */
    @Query("SELECT m FROM ChatMessage m WHERE m.senderId = :userId OR m.receiverId = :userId "
            + "ORDER BY m.sentAt DESC")
    List<ChatMessage> findAllInvolved(@Param("userId") Long userId);

    long countByReceiverIdAndSeenFalse(Long receiverId);

    List<ChatMessage> findByReceiverIdAndSenderIdAndSeenFalse(Long receiverId, Long senderId);

    Optional<ChatMessage> findTopBySenderIdOrReceiverIdOrderBySentAtDesc(Long senderId, Long receiverId);
}
