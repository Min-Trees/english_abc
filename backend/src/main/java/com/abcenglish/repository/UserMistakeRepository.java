package com.abcenglish.repository;

import com.abcenglish.entity.UserMistake;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserMistakeRepository extends JpaRepository<UserMistake, Long> {
    List<UserMistake> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<UserMistake> findByUserIdAndResolvedFalseOrderByCreatedAtDesc(Long userId);
    List<UserMistake> findByUserIdAndQuestionType(Long userId, String questionType);
    long countByUserIdAndResolvedFalse(Long userId);
}
