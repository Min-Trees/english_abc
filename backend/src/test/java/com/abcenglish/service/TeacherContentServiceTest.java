package com.abcenglish.service;

import com.abcenglish.entity.ExerciseSubmission;
import com.abcenglish.entity.User;
import com.abcenglish.repository.CourseRepository;
import com.abcenglish.repository.ExerciseQuestionRepository;
import com.abcenglish.repository.ExerciseRepository;
import com.abcenglish.repository.ExerciseSubmissionRepository;
import com.abcenglish.repository.LessonRepository;
import com.abcenglish.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for TeacherContentService student submission listing.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class TeacherContentServiceTest {

    @Mock private LessonRepository lessonRepository;
    @Mock private ExerciseRepository exerciseRepository;
    @Mock private ExerciseQuestionRepository questionRepository;
    @Mock private CourseRepository courseRepository;
    @Mock private ExerciseSubmissionRepository submissionRepository;
    @Mock private UserRepository userRepository;
    @Mock private AIService aiService;

    private TeacherContentService teacherContentService;

    @BeforeEach
    void setUp() {
        teacherContentService = new TeacherContentService(
                lessonRepository, exerciseRepository, questionRepository,
                courseRepository, submissionRepository, userRepository, aiService);
    }

    @Test
    void getStudentSubmissions_withNoSubmissions_shouldReturnEmptyList() {
        when(submissionRepository.findByExerciseIdOrderBySubmittedAtDesc(7L)).thenReturn(List.of());

        List<Map<String, Object>> result = teacherContentService.getStudentSubmissions(7L);

        assertTrue(result.isEmpty());
    }

    @Test
    void getStudentSubmissions_shouldMapSubmissionWithStudentName() {
        ExerciseSubmission s = new ExerciseSubmission();
        s.setId(1L);
        s.setUserId(9L);
        s.setExerciseId(7L);
        s.setQuestionId(3L);
        s.setQuestionType("MULTIPLE_CHOICE");
        s.setUserAnswer("B");
        s.setCorrectAnswer("B");
        s.setCorrect(true);
        s.setPointsEarned(1);
        s.setMaxPoints(1);
        s.setSubmittedAt(LocalDateTime.now());

        User student = new User();
        student.setId(9L);
        student.setUsername("minh");
        student.setFullName("Nguyen Minh");

        when(submissionRepository.findByExerciseIdOrderBySubmittedAtDesc(7L)).thenReturn(List.of(s));
        when(userRepository.findById(9L)).thenReturn(Optional.of(student));

        List<Map<String, Object>> result = teacherContentService.getStudentSubmissions(7L);

        assertEquals(1, result.size());
        Map<String, Object> item = result.get(0);
        assertEquals("Nguyen Minh", item.get("studentName"));
        assertEquals("B", item.get("userAnswer"));
        assertEquals(true, item.get("correct"));
        assertEquals(1, item.get("pointsEarned"));
        verify(userRepository, times(1)).findById(9L);
    }

    @Test
    void getStudentSubmissions_shouldFallbackToUsernameWhenFullNameMissing() {
        ExerciseSubmission s = new ExerciseSubmission();
        s.setId(2L);
        s.setUserId(10L);
        s.setExerciseId(7L);

        User student = new User();
        student.setId(10L);
        student.setUsername("lan");

        when(submissionRepository.findByExerciseIdOrderBySubmittedAtDesc(7L)).thenReturn(List.of(s));
        when(userRepository.findById(10L)).thenReturn(Optional.of(student));

        List<Map<String, Object>> result = teacherContentService.getStudentSubmissions(7L);

        assertEquals("lan", result.get(0).get("studentName"));
    }
}
