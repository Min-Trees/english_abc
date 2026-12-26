package com.abcenglish.service;

import com.abcenglish.entity.QuizResult;
import com.abcenglish.entity.UserProgress;
import com.abcenglish.repository.CourseRepository;
import com.abcenglish.repository.ExerciseRepository;
import com.abcenglish.repository.QuizResultRepository;
import com.abcenglish.repository.UserLearningProfileRepository;
import com.abcenglish.repository.UserProgressRepository;
import com.abcenglish.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for LearningPathService progress tracking (start/complete item).
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class LearningPathServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private UserProgressRepository userProgressRepository;
    @Mock private UserLearningProfileRepository profileRepository;
    @Mock private ExerciseRepository exerciseRepository;
    @Mock private CourseRepository courseRepository;
    @Mock private QuizResultRepository quizResultRepository;
    @Mock private AnalyticsService analyticsService;
    @Mock private GamificationService gamificationService;

    private LearningPathService learningPathService;

    @BeforeEach
    void setUp() {
        learningPathService = new LearningPathService(
                userRepository, userProgressRepository, profileRepository,
                exerciseRepository, courseRepository, quizResultRepository,
                analyticsService, gamificationService);
    }

    @Test
    void startItem_withoutUser_shouldFail() {
        Map<String, Object> result = learningPathService.startItem(null, "12");

        assertEquals(false, result.get("success"));
        verify(userProgressRepository, never()).save(any());
    }

    @Test
    void startItem_withNewLesson_shouldCreateProgressRecord() {
        when(userProgressRepository.findByUserIdAndLessonId(5L, 12L)).thenReturn(Optional.empty());

        Map<String, Object> result = learningPathService.startItem(5L, "12");

        assertEquals(true, result.get("success"));
        assertEquals("IN_PROGRESS", result.get("status"));

        ArgumentCaptor<UserProgress> captor = ArgumentCaptor.forClass(UserProgress.class);
        verify(userProgressRepository).save(captor.capture());
        UserProgress saved = captor.getValue();
        assertEquals(5L, saved.getUserId());
        assertEquals(12L, saved.getLessonId());
        assertFalse(saved.isCompleted());
        assertNotNull(saved.getLastAccessedAt());
    }

    @Test
    void completeItem_shouldMarkProgressAndRecordQuizResult() {
        UserProgress progress = new UserProgress();
        progress.setUserId(5L);
        progress.setLessonId(12L);
        when(userProgressRepository.findByUserIdAndLessonId(5L, 12L)).thenReturn(Optional.of(progress));

        Map<String, Object> result = learningPathService.completeItem(5L, "12");

        assertEquals(true, result.get("success"));
        assertEquals("COMPLETED", result.get("status"));
        assertTrue(progress.isCompleted());
        assertNotNull(progress.getCompletedAt());

        ArgumentCaptor<QuizResult> quizCaptor = ArgumentCaptor.forClass(QuizResult.class);
        verify(quizResultRepository).save(quizCaptor.capture());
        QuizResult saved = quizCaptor.getValue();
        assertEquals(5L, saved.getUserId());
        assertEquals(12L, saved.getLessonId());
        assertEquals("LEARNING_PATH", saved.getQuizType());
        verify(gamificationService).checkAndAwardBadges(5L);
    }

    @Test
    void completeItem_whenAlreadyCompleted_shouldNotDuplicateQuizResult() {
        UserProgress progress = new UserProgress();
        progress.setUserId(5L);
        progress.setLessonId(12L);
        progress.setCompleted(true);
        when(userProgressRepository.findByUserIdAndLessonId(5L, 12L)).thenReturn(Optional.of(progress));

        Map<String, Object> result = learningPathService.completeItem(5L, "12");

        assertEquals(true, result.get("success"));
        verify(quizResultRepository, never()).save(any());
        verify(gamificationService, never()).checkAndAwardBadges(anyLong());
    }

    @Test
    void completeItem_withInvalidItemId_shouldFail() {
        Map<String, Object> result = learningPathService.completeItem(5L, "weak-abc");

        assertEquals(false, result.get("success"));
        verify(userProgressRepository, never()).save(any());
    }
}
