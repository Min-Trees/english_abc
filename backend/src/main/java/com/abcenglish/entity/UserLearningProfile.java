package com.abcenglish.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_learning_profiles")
public class UserLearningProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private Long userId;

    private String targetGoal = "COMMUNICATION"; // IELTS, TOEIC, COMMUNICATION, BUSINESS
    private Double targetScore = 7.0;
    private Integer dailyTimeCommitment = 20; // minutes per day
    private String preferredStudyTime = "EVENING"; // MORNING, AFTERNOON, EVENING

    private Double listeningScore = 6.0;
    private Double readingScore = 6.5;
    private Double writingScore = 5.5;
    private Double speakingScore = 5.0;

    private String currentCefrLevel = "B1";

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public UserLearningProfile() {}

    public UserLearningProfile(Long userId) {
        this.userId = userId;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTargetGoal() { return targetGoal; }
    public void setTargetGoal(String targetGoal) { this.targetGoal = targetGoal; }
    public Double getTargetScore() { return targetScore; }
    public void setTargetScore(Double targetScore) { this.targetScore = targetScore; }
    public Integer getDailyTimeCommitment() { return dailyTimeCommitment; }
    public void setDailyTimeCommitment(Integer dailyTimeCommitment) { this.dailyTimeCommitment = dailyTimeCommitment; }
    public String getPreferredStudyTime() { return preferredStudyTime; }
    public void setPreferredStudyTime(String preferredStudyTime) { this.preferredStudyTime = preferredStudyTime; }
    public Double getListeningScore() { return listeningScore; }
    public void setListeningScore(Double listeningScore) { this.listeningScore = listeningScore; }
    public Double getReadingScore() { return readingScore; }
    public void setReadingScore(Double readingScore) { this.readingScore = readingScore; }
    public Double getWritingScore() { return writingScore; }
    public void setWritingScore(Double writingScore) { this.writingScore = writingScore; }
    public Double getSpeakingScore() { return speakingScore; }
    public void setSpeakingScore(Double speakingScore) { this.speakingScore = speakingScore; }
    public String getCurrentCefrLevel() { return currentCefrLevel; }
    public void setCurrentCefrLevel(String currentCefrLevel) { this.currentCefrLevel = currentCefrLevel; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
