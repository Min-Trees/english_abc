package com.abcenglish.repository;

import com.abcenglish.entity.MentorAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MentorAssignmentRepository extends JpaRepository<MentorAssignment, Long> {

    Optional<MentorAssignment> findFirstByStudentIdAndStatus(Long studentId, MentorAssignment.Status status);

    List<MentorAssignment> findByMentorIdAndStatus(Long mentorId, MentorAssignment.Status status);

    List<MentorAssignment> findByMentorId(Long mentorId);

    List<MentorAssignment> findByStudentId(Long studentId);

    long countByMentorIdAndStatus(Long mentorId, MentorAssignment.Status status);
}
