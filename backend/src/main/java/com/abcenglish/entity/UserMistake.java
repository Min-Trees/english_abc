package com.abcenglish.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_mistakes")
public class UserMistake {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    private String questionType; // GRAMMAR, VOCABULARY, LISTENING, SPEAKING, READING, WRITING

    @Column(columnDefinition = "TEXT")
    private String questionContent;

    @Column(columnDefinition = "TEXT")
    private String userWrongAnswer;

    @Column(columnDefinition = "TEXT")
    private String correctAnswer;

    @Column(columnDefinition = "TEXT")
    private String aiExplanation;

    private String errorTag; // e.g. "PAST_TENSE", "PREPOSITION", "PRONUNCIATION_ENDING_S"

    private int consecutiveCorrectCount = 0;
    private boolean resolved = false;

    private LocalDateTime createdAt;
    private LocalDateTime lastReviewedAt;

    public UserMistake() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        lastReviewedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getQuestionType() { return questionType; }
    public void setQuestionType(String questionType) { this.questionType = questionType; }
    public String getQuestionContent() { return questionContent; }
    public void setQuestionContent(String questionContent) { this.questionContent = questionContent; }
    public String getUserWrongAnswer() { return userWrongAnswer; }
    public void setUserWrongAnswer(String userWrongAnswer) { this.userWrongAnswer = userWrongAnswer; }
    public String getCorrectAnswer() { return correctAnswer; }
    public void setCorrectAnswer(String correctAnswer) { this.correctAnswer = correctAnswer; }
    public String getAiExplanation() { return aiExplanation; }
    public void setAiExplanation(String aiExplanation) { this.aiExplanation = aiExplanation; }
    public String getErrorTag() { return errorTag; }
    public void setErrorTag(String errorTag) { this.errorTag = errorTag; }
    public int getConsecutiveCorrectCount() { return consecutiveCorrectCount; }
    public void setConsecutiveCorrectCount(int consecutiveCorrectCount) { this.consecutiveCorrectCount = consecutiveCorrectCount; }
    public boolean isResolved() { return resolved; }
    public void setResolved(boolean resolved) { this.resolved = resolved; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getLastReviewedAt() { return lastReviewedAt; }
    public void setLastReviewedAt(LocalDateTime lastReviewedAt) { this.lastReviewedAt = lastReviewedAt; }
}
