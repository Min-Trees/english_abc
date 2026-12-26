package com.abcenglish.service;

import com.abcenglish.entity.QuizResult;
import com.abcenglish.entity.UserProgress;
import com.abcenglish.repository.QuizResultRepository;
import com.abcenglish.repository.UserBadgeRepository;
import com.abcenglish.repository.UserProgressRepository;
import com.abcenglish.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for GamificationService streak calculation.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class GamificationServiceTest {

    @Mock private UserBadgeRepository userBadgeRepository;
    @Mock private QuizResultRepository quizResultRepository;
    @Mock private UserProgressRepository userProgressRepository;
    @Mock private UserRepository userRepository;

    private GamificationService gamificationService;

    @BeforeEach
    void setUp() {
        gamificationService = new GamificationService(
                userBadgeRepository, quizResultRepository, userProgressRepository, userRepository);
    }

    private QuizResult quizOn(LocalDate day) {
        QuizResult r = new QuizResult();
        r.setUserId(1L);
        r.setScore(10.0);
        r.setCompletedAt(day.atTime(10, 0));
        return r;
    }

    @Test
    void getStreak_withNoActivity_shouldReturnZeros() {
        when(quizResultRepository.findByUserId(1L)).thenReturn(List.of());

        Map<String, Object> streak = gamificationService.getStreak(1L);

        assertEquals(0, streak.get("currentStreak"));
        assertEquals(0, streak.get("longestStreak"));
        assertEquals(0, streak.get("totalDays"));
        assertNull(streak.get("lastActivityDate"));
        assertEquals(false, streak.get("todayCompleted"));
    }

    @Test
    void getStreak_withConsecutiveDaysIncludingToday_shouldCountCurrentStreak() {
        LocalDate today = LocalDate.now();
        when(quizResultRepository.findByUserId(1L)).thenReturn(List.of(
                quizOn(today.minusDays(2)),
                quizOn(today.minusDays(1)),
                quizOn(today)));

        Map<String, Object> streak = gamificationService.getStreak(1L);

        assertEquals(3, streak.get("currentStreak"));
        assertEquals(3, streak.get("longestStreak"));
        assertEquals(3, streak.get("totalDays"));
        assertEquals(today.toString(), streak.get("lastActivityDate"));
        assertEquals(true, streak.get("todayCompleted"));
    }

    @Test
    void getStreak_withGapInHistory_shouldKeepLongestButResetCurrent() {
        LocalDate today = LocalDate.now();
        when(quizResultRepository.findByUserId(1L)).thenReturn(List.of(
                // Chuỗi cũ 4 ngày
                quizOn(today.minusDays(20)),
                quizOn(today.minusDays(19)),
                quizOn(today.minusDays(18)),
                quizOn(today.minusDays(17)),
                // Chuỗi hiện tại 2 ngày
                quizOn(today.minusDays(1)),
                quizOn(today)));

        Map<String, Object> streak = gamificationService.getStreak(1L);

        assertEquals(2, streak.get("currentStreak"));
        assertEquals(4, streak.get("longestStreak"));
        assertEquals(6, streak.get("totalDays"));
    }

    @Test
    void getStreak_withLastActivityYesterday_shouldStillCountCurrentStreak() {
        LocalDate today = LocalDate.now();
        when(quizResultRepository.findByUserId(1L)).thenReturn(List.of(
                quizOn(today.minusDays(2)),
                quizOn(today.minusDays(1))));

        Map<String, Object> streak = gamificationService.getStreak(1L);

        assertEquals(2, streak.get("currentStreak"));
        assertEquals(false, streak.get("todayCompleted"));
    }

    @Test
    void getStreak_withStaleActivity_shouldResetCurrentStreakButKeepLongest() {
        LocalDate today = LocalDate.now();
        when(quizResultRepository.findByUserId(1L)).thenReturn(List.of(
                quizOn(today.minusDays(10)),
                quizOn(today.minusDays(9)),
                quizOn(today.minusDays(8))));

        Map<String, Object> streak = gamificationService.getStreak(1L);

        assertEquals(0, streak.get("currentStreak"));
        assertEquals(3, streak.get("longestStreak"));
    }
}
