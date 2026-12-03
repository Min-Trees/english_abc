package com.abcenglish.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Phân công mentor (giảng viên) cho học viên.
 */
@Entity
@Table(name = "mentor_assignments", indexes = {
        @Index(name = "idx_mentor_student", columnList = "studentId"),
        @Index(name = "idx_mentor_teacher", columnList = "mentorId")
})
public class MentorAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Học viên được phân công mentor */
    @Column(nullable = false)
    private Long studentId;

    /** Mentor / giảng viên phụ trách */
    @Column(nullable = false)
    private Long mentorId;

    /** Mục tiêu học tập của học viên */
    @Column(length = 500)
    private String learningGoal;

    @Enumerated(EnumType.STRING)
    private Status status = Status.ACTIVE;

    private LocalDateTime assignedAt;

    public MentorAssignment() {}

    public MentorAssignment(Long studentId, Long mentorId, String learningGoal) {
        this.studentId = studentId;
        this.mentorId = mentorId;
        this.learningGoal = learningGoal;
        this.status = Status.ACTIVE;
    }

    @PrePersist
    protected void onCreate() {
        assignedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public Long getMentorId() { return mentorId; }
    public void setMentorId(Long mentorId) { this.mentorId = mentorId; }
    public String getLearningGoal() { return learningGoal; }
    public void setLearningGoal(String learningGoal) { this.learningGoal = learningGoal; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }

    public enum Status {
        ACTIVE,
        COMPLETED,
        CANCELLED
    }
}
