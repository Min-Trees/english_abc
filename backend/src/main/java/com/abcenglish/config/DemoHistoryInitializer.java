package com.abcenglish.config;

import com.abcenglish.entity.*;
import com.abcenglish.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Nạp dữ liệu lịch sử học mẫu cho 8 tài khoản học viên seed
 * để các trang Tiến độ / Thống kê / Thử thách có dữ liệu ngay khi khởi chạy
 * trên máy mới (tương đương database/seed_history.sql, nhưng chạy tự động).
 * Chạy @Order(3) sau DataInitializer (1) và SeedDataImporter (2).
 * Idempotent: chỉ thêm bản ghi khi chưa tồn tại.
 */
@Configuration
@Profile("!test")
@Slf4j
public class DemoHistoryInitializer {

    private static final String TAG = "[demo-history]";
    private static final List<String> STUDENTS = List.of(
            "student", "linda_lee", "david_chen", "emma_watson",
            "alex_kim", "minhpham", "lisa_nguyen", "tom_hardy");

    @Bean
    @Order(3)
    CommandLineRunner seedDemoHistory(
            UserRepository userRepository,
            CourseRepository courseRepository,
            LessonRepository lessonRepository,
            ExerciseRepository exerciseRepository,
            ExerciseQuestionRepository questionRepository,
            ExerciseSubmissionRepository submissionRepository,
            UserProgressRepository userProgressRepository,
            SavedWordRepository savedWordRepository,
            VocabularyRepository vocabularyRepository,
            UserStoryProgressRepository storyProgressRepository,
            StoryStepRepository storyStepRepository
    ) {
        return args -> {
            List<User> students = userRepository.findAll().stream()
                    .filter(u -> STUDENTS.contains(u.getUsername()))
                    .toList();
            if (students.isEmpty()) return;

            List<Course> courses = courseRepository.findAll();
            List<Exercise> exercises = exerciseRepository.findAll();
            List<Lesson> lessons = lessonRepository.findAll();
            List<StoryStep> steps = storyStepRepository.findAll();
            List<VocabularyWord> vocab = vocabularyRepository.findAll();

            if (exercises.isEmpty() && lessons.isEmpty() && vocab.isEmpty()) {
                log.info("{} No learning content available, skip.", TAG);
                return;
            }

            int idx = 0;
            for (User u : students) {
                idx++;
                int n = idx;
                LocalDateTime base = LocalDateTime.now().minusDays(30);

                // 1) Lịch sử nộp bài tập (~12 bài / học viên, ~80% đúng)
                if (!exercises.isEmpty()) {
                    for (int k = 0; k < Math.min(12, exercises.size()); k++) {
                        Exercise ex = exercises.get((k + n) % exercises.size());
                        LocalDateTime at = base.plusDays(k * 2L).plusHours((n % 6) + 8);
                        boolean exists = submissionRepository.findAll().stream()
                                .anyMatch(s -> Objects.equals(s.getUserId(), u.getId())
                                        && Objects.equals(s.getExerciseId(), ex.getId())
                                        && s.getSubmittedAt() != null
                                        && Math.abs(s.getSubmittedAt().toLocalDate().compareTo(at.toLocalDate())) <= 1);
                        if (exists) continue;
                        boolean correct = (k + n) % 5 != 0;
                        ExerciseSubmission sub = new ExerciseSubmission();
                        sub.setUserId(u.getId());
                        sub.setExerciseId(ex.getId());
                        sub.setQuestionType("MULTIPLE_CHOICE");
                        sub.setUserAnswer(correct ? "A" : "B");
                        sub.setCorrectAnswer("A");
                        sub.setCorrect(correct);
                        sub.setPointsEarned(correct ? 8 : 3);
                        sub.setMaxPoints(10);
                        sub.setSubmittedAt(at);
                        try { submissionRepository.save(sub); } catch (Exception ignored) {}
                    }
                }

                // 2) Tiến độ bài học trên các khóa học đã đăng ký
                for (Course c : courses) {
                    List<Lesson> courseLessons = lessons.stream()
                            .filter(l -> Objects.equals(l.getCourseId(), c.getId()))
                            .toList();
                    if (courseLessons.isEmpty()) continue;
                    int done = Math.min(courseLessons.size(), Math.max(1, courseLessons.size() - (n % 3)));
                    for (int k = 0; k < done; k++) {
                        Lesson lesson = courseLessons.get(k);
                        boolean exists = userProgressRepository.findByUserIdAndCourseId(u.getId(), c.getId())
                                .stream().anyMatch(p -> Objects.equals(p.getLessonId(), lesson.getId()));
                        if (exists) continue;
                        UserProgress p = new UserProgress();
                        p.setUserId(u.getId());
                        p.setCourseId(c.getId());
                        p.setLessonId(lesson.getId());
                        p.setCompleted(true);
                        p.setScore(70 + ((k * 7 + n * 3) % 30));
                        p.setCompletedAt(base.plusDays(k * 2L));
                        try { userProgressRepository.save(p); } catch (Exception ignored) {}
                    }
                }

                // 3) Từ vựng đã lưu (tối đa 25 từ / học viên)
                if (!vocab.isEmpty()) {
                    int count = 0;
                    for (int k = 0; k < vocab.size() && count < 25; k++) {
                        VocabularyWord w = vocab.get((k * 13 + n * 37) % vocab.size());
                        if (savedWordRepository.existsByUserIdAndVocabularyId(u.getId(), w.getId())) continue;
                        SavedWord sw = new SavedWord();
                        sw.setUserId(u.getId());
                        sw.setVocabularyId(w.getId());
                        sw.setWord(w.getWord());
                        sw.setTranslation(w.getTranslation());
                        sw.setPronunciation(w.getPronunciation());
                        sw.setLevel(w.getLevel() != null ? w.getLevel().name() : "A1");
                        sw.setSavedAt(base.plusDays(k % 20));
                        try { savedWordRepository.save(sw); count++; } catch (Exception ignored) {}
                    }
                }

                // 4) Tiến độ Story Mode (theo storyId)
                if (!steps.isEmpty()) {
                    int doneSteps = Math.min(steps.size(), 1 + (n % 4));
                    for (int k = 0; k < doneSteps; k++) {
                        StoryStep step = steps.get(k);
                        Story story = step.getStory();
                        if (story == null || story.getId() == null) continue;
                        boolean exists = storyProgressRepository.findAll().stream()
                                .anyMatch(p -> Objects.equals(p.getUserId(), u.getId())
                                        && Objects.equals(p.getStoryId(), story.getId()));
                        if (exists) continue;
                        UserStoryProgress p = new UserStoryProgress();
                        p.setUserId(u.getId());
                        p.setStoryId(story.getId());
                        p.setCurrentStep(step.getStepOrder());
                        p.setTotalSteps((int) steps.stream()
                                .filter(s -> s.getStory() != null && Objects.equals(s.getStory().getId(), story.getId())).count());
                        p.setCorrectCount(doneSteps);
                        p.setScore(70 + (n % 4) * 5);
                        p.setCompleted(doneSteps >= steps.size());
                        p.setCompletedAt(base.plusDays(doneSteps));
                        try { storyProgressRepository.save(p); } catch (Exception ignored) {}
                    }
                }
            }
            log.info("{} Demo learning history ready for {} students.", TAG, students.size());
        };
    }
}
