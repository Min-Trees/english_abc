package com.abcenglish.service;

import com.abcenglish.entity.SavedWord;
import com.abcenglish.repository.SavedWordRepository;
import com.abcenglish.repository.VocabularyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.quality.Strictness;
import org.mockito.junit.jupiter.MockitoSettings;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Unit tests for FlashcardService review scheduling, focussing on the
 * "again" (forgotten) path: the card must be re-queued for today instead
 * of being pushed to tomorrow.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class FlashcardServiceTest {

    @Mock private SavedWordRepository savedWordRepository;
    @Mock private VocabularyRepository vocabularyRepository;

    private FlashcardService flashcardService;

    @BeforeEach
    void setUp() {
        flashcardService = new FlashcardService(savedWordRepository, vocabularyRepository);
    }

    private SavedWord sampleWord() {
        SavedWord word = new SavedWord();
        word.setId(1L);
        word.setUserId(7L);
        word.setVocabularyId(42L);
        word.setWord("apple");
        word.setTranslation("quả táo");
        word.setIntervalDays(4);
        word.setCorrectCount(3);
        word.setReviewCount(5);
        word.setNextReviewDate(LocalDate.now());
        return word;
    }

    @Test
    void reviewCard_whenAgain_shouldRequeueForTodayAndResetStreak() {
        SavedWord word = sampleWord();
        when(savedWordRepository.findByUserIdOrderBySavedAtDesc(7L)).thenReturn(List.of(word));
        when(savedWordRepository.save(any(SavedWord.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> result = flashcardService.reviewCard(7L, 42L, "again");

        ArgumentCaptor<SavedWord> captor = ArgumentCaptor.forClass(SavedWord.class);
        org.mockito.Mockito.verify(savedWordRepository).save(captor.capture());
        SavedWord saved = captor.getValue();

        // Forgotten cards come back today (requeue), not tomorrow.
        assertEquals(LocalDate.now(), saved.getNextReviewDate());
        assertEquals(0, saved.getIntervalDays());
        assertEquals(0, saved.getCorrectCount());
        assertEquals(6, saved.getReviewCount());
        assertFalse(saved.isLearned());

        assertEquals(Boolean.TRUE, result.get("success"));
        assertEquals(Boolean.TRUE, result.get("requeue"));
        assertEquals(LocalDate.now().toString(), result.get("nextReviewDate"));
        assertEquals(0, result.get("intervalDays"));
    }

    @Test
    void reviewCard_whenGood_shouldScheduleInFutureAndKeepStreak() {
        SavedWord word = sampleWord();
        when(savedWordRepository.findByUserIdOrderBySavedAtDesc(7L)).thenReturn(List.of(word));
        when(savedWordRepository.save(any(SavedWord.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> result = flashcardService.reviewCard(7L, 42L, "good");

        assertEquals(Boolean.FALSE, result.getOrDefault("requeue", Boolean.FALSE));
        assertEquals(8, result.get("intervalDays")); // 4 * 2
        assertEquals(4, result.get("correctCount"));
        assertEquals(LocalDate.now().plusDays(8).toString(), result.get("nextReviewDate"));
    }

    @Test
    void getTodayCards_shouldIncludeCardForgottenEarlierToday() {
        SavedWord forgotten = sampleWord();
        forgotten.setIntervalDays(0);
        forgotten.setNextReviewDate(LocalDate.now()); // re-queued for today
        when(savedWordRepository.findByUserIdOrderBySavedAtDesc(7L)).thenReturn(List.of(forgotten));

        List<Map<String, Object>> cards = flashcardService.getTodayCards(7L);

        assertEquals(1, cards.size());
        assertEquals(42L, cards.get(0).get("vocabularyId"));
    }
}
