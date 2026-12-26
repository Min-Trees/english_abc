package com.abcenglish.config;

import com.abcenglish.entity.*;
import com.abcenglish.repository.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;

import java.io.InputStream;
import java.util.*;

/**
 * SeedDataImporter — nạp bộ dữ liệu học tiếng Anh từ các nguồn mở
 * (đã gom & chuẩn hoá về seed/seed-data.json) vào database.
 *
 * Nguồn dữ liệu & giấy phép: xem seed['_meta'].sources trong seed-data.json
 *   - EnglishCue (CC BY 4.0)
 *   - Lexicon (MIT)
 *   - language-learning-dataset-structured (MIT)
 *   - TOEIC & Academic Reading/Writing Dataset (CC BY 4.0)
 *   - Elispeak common mistakes (MIT)
 *   - conversation-topics (CC BY 4.0)
 *   - HM.LearningEnglishScript
 *
 * Importer chạy SAU DataInitializer (@Order(2)) nên dữ liệu mở được bổ sung
 * vào các bảng đã có dữ liệu mẫu, không ghi đè.
 */
@Configuration
@Profile("!test")
@Slf4j
public class SeedDataImporter {

    private static final String RESOURCE = "seed/seed-data.json";
    private static final String TAG = "[seed-open-data]";

    @Bean
    @Order(2)
    CommandLineRunner importOpenDataset(
            CourseRepository courseRepository,
            LessonRepository lessonRepository,
            LessonContentRepository lessonContentRepository,
            LessonVocabularyRepository lessonVocabularyRepository,
            VocabularyRepository vocabularyRepository,
            ExerciseRepository exerciseRepository,
            ExerciseQuestionRepository exerciseQuestionRepository
    ) {
        return args -> {
            JsonNode root = read();
            if (root == null) {
                log.info("{} Không tìm thấy {}, bỏ qua.", TAG, RESOURCE);
                return;
            }

            importCourses(root.path("courses"), courseRepository, lessonRepository,
                    lessonContentRepository, lessonVocabularyRepository);
            importVocabulary(root.path("vocabulary"), vocabularyRepository);
            importExercises(root.path("exercises"), exerciseRepository,
                    exerciseQuestionRepository, root.path("vocabulary"));
        };
    }

    // ══════════════════════════════════════════════════════════════════════════
    private JsonNode read() {
        try (InputStream in = new ClassPathResource(RESOURCE).getInputStream()) {
            ObjectMapper om = new ObjectMapper();
            return om.readTree(in);
        } catch (Exception e) {
            log.warn("{} Không đọc được {}: {}", TAG, RESOURCE, e.getMessage());
            return null;
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // COURSES + LESSONS
    // ══════════════════════════════════════════════════════════════════════════
    private void importCourses(JsonNode courses, CourseRepository courseRepo,
                               LessonRepository lessonRepo,
                               LessonContentRepository contentRepo,
                               LessonVocabularyRepository vocabRepo) {
        int newCourses = 0, newLessons = 0, newLessonWords = 0;

        for (JsonNode c : courses) {
            String title = text(c, "title");
            if (title == null) continue;

            Course course = courseRepo.findAll().stream()
                    .filter(x -> title.equals(x.getTitle()))
                    .findFirst().orElse(null);
            if (course == null) {
                course = new Course();
                course.setTitle(title);
                course.setDescription(text(c, "description"));
                course.setLevel(level(text(c, "level"), User.Level.B1));
                course.setCategory(text(c, "category"));
                course.setInstructor(text(c, "instructor"));
                course.setRating(c.path("rating").asDouble(4.5));
                course.setFeatured(c.path("featured").asBoolean(false));
                course.setActive(true);
                course.setThumbnailUrl(null);
                course.setInstructorAvatar(null);
                course = courseRepo.save(course);
                newCourses++;
            }

            int order = 0;
            final Long courseId = course.getId();
            for (JsonNode l : c.path("lessons")) {
                String ltitle = text(l, "title");
                if (ltitle == null) continue;

                Lesson lesson = lessonRepo.findAll().stream()
                        .filter(x -> courseId.equals(x.getCourseId()) && ltitle.equals(x.getTitle()))
                        .findFirst().orElse(null);

                boolean isNew = false;
                if (lesson == null) {
                    lesson = new Lesson();
                    lesson.setTitle(ltitle);
                    lesson.setContent(text(l, "content"));
                    lesson.setCourseId(courseId);
                    lesson.setLevel(level(text(l, "level"), course.getLevel()));
                    lesson.setOrderIndex(l.path("orderIndex").asInt(order));
                    lesson.setDurationMinutes(l.path("durationMinutes").asInt(25));
                    lesson.setActive(true);
                    lesson = lessonRepo.save(lesson);
                    newLessons++;
                    isNew = true;
                }
                order++;

                // LessonContent (nội dung chi tiết) — chỉ tạo 1 lần
                if (isNew) {
                    LessonContent lc = new LessonContent();
                    lc.setLessonId(lesson.getId());
                    lc.setTextContent(text(l, "content"));
                    // Lưu danh sách từ vựng dạng JSON cho frontend parse
                    JsonNode vocabNode = l.get("vocabulary");
                    if (vocabNode != null && vocabNode.isArray() && vocabNode.size() > 0) {
                        lc.setVocabulary(vocabNode.toString());
                    }
                    try {
                        contentRepo.save(lc);
                    } catch (Exception ignore) {
                        log.debug("{} Bỏ qua LessonContent cho lesson {}", TAG, ltitle);
                    }
                }

                // Từ vựng gắn với bài học (hỗ trợ cả dạng string lẫn object)
                // Bổ sung nếu bài học đã tồn tại nhưng chưa có từ vựng.
                if (isNew || vocabRepo.findByLessonIdOrderByOrderIndex(lesson.getId()).isEmpty()) {
                    int vo = 0;
                    for (JsonNode w : l.path("vocabulary")) {
                        String word = w.isTextual() ? text(w, "") : text(w, "word");
                        if (word == null) continue;
                        LessonVocabulary lv = new LessonVocabulary();
                        lv.setLessonId(lesson.getId());
                        lv.setWord(word);
                        if (!w.isTextual()) {
                            lv.setTranslation(text(w, "translation"));
                            lv.setPronunciation(text(w, "pronunciation"));
                            lv.setDefinition(text(w, "definition"));
                        }
                        lv.setOrderIndex(vo++);
                        vocabRepo.save(lv);
                        newLessonWords++;
                    }
                }
            }

            // Cập nhật tổng số bài học của khóa
            final Long cid = course.getId();
            long lessonCount = lessonRepo.findAll().stream()
                    .filter(x -> cid.equals(x.getCourseId()))
                    .count();
            if (course.getTotalLessons() != lessonCount) {
                course.setTotalLessons((int) lessonCount);
                courseRepo.save(course);
            }
        }

        log.info("{} Đã nạp {} khóa học, {} bài học, {} từ vựng gắn bài học.",
                TAG, newCourses, newLessons, newLessonWords);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // VOCABULARY
    // ══════════════════════════════════════════════════════════════════════════
    private void importVocabulary(JsonNode vocab, VocabularyRepository repo) {
        List<VocabularyWord> batch = new ArrayList<>();
        int skipped = 0;

        // Lấy danh sách word đã có để tránh trùng
        Set<String> existing = new HashSet<>();
        for (VocabularyWord v : repo.findAll()) {
            existing.add(v.getWord().toLowerCase() + "|" + v.getLevel());
        }

        for (JsonNode v : vocab) {
            String word = text(v, "word");
            User.Level lvl = level(text(v, "level"), null);
            if (word == null || lvl == null) { skipped++; continue; }

            String key = word.toLowerCase() + "|" + lvl.name();
            if (!existing.add(key)) { skipped++; continue; }

            // translation là NOT NULL trong DB → bắt buộc có nghĩa tiếng Việt
            String translation = text(v, "translation");
            if (translation == null) {
                translation = "(cần bổ sung nghĩa)";
            }

            VocabularyWord vw = new VocabularyWord();
            vw.setWord(word);
            vw.setLevel(lvl);
            vw.setTranslation(translation);
            vw.setDefinition(text(v, "definition"));
            vw.setExample(text(v, "example"));
            vw.setExampleTranslation(text(v, "exampleTranslation"));
            vw.setPronunciation(text(v, "pronunciation"));
            vw.setCategory(text(v, "category"));
            vw.setTimesReviewed(0);
            vw.setTimesCorrect(0);
            batch.add(vw);
        }

        // Lưu theo lô để tránh quá nhiều SQL statement
        int saved = 0;
        for (int i = 0; i < batch.size(); i += 500) {
            List<VocabularyWord> slice = batch.subList(i, Math.min(i + 500, batch.size()));
            repo.saveAll(slice);
            saved += slice.size();
        }
        if (saved > 0) {
            log.info("{} Đã nạp {} từ vựng (bỏ qua {} trùng/không hợp lệ).", TAG, saved, skipped);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // EXERCISES + QUESTIONS
    // ══════════════════════════════════════════════════════════════════════════
    private void importExercises(JsonNode exercises, ExerciseRepository exerciseRepo,
                                 ExerciseQuestionRepository questionRepo,
                                 JsonNode vocab) {
        int newEx = 0, newQ = 0;
        Set<String> existingTitles = new HashSet<>();
        for (Exercise e : exerciseRepo.findAll()) {
            existingTitles.add(e.getTitle());
        }

        for (JsonNode x : exercises) {
            String title = text(x, "title");
            if (title == null || existingTitles.contains(title)) continue;

            Exercise ex = new Exercise();
            ex.setTitle(title);
            ex.setDescription(text(x, "description"));
            ex.setType(exerciseType(text(x, "type")));
            ex.setLevel(level(text(x, "level"), User.Level.B1));
            ex.setTopic(text(x, "topic"));
            ex.setCategory(text(x, "category"));
            ex.setContent(text(x, "content"));
            ex.setInstructions(text(x, "instructions"));
            ex.setDurationMinutes(x.path("durationMinutes").asInt(15));
            ex.setMaxScore(x.path("maxScore").asInt(10));
            ex.setActive(true);
            ex = exerciseRepo.save(ex);
            newEx++;
            existingTitles.add(title);

            int order = 0;
            for (JsonNode q : x.path("questions")) {
                String qtext = text(q, "question");
                if (qtext == null) continue;

                ExerciseQuestion eq = new ExerciseQuestion();
                eq.setExerciseId(ex.getId());
                eq.setQuestion(qtext);
                eq.setType(questionType(text(q, "type")));
                eq.setContent(text(q, "content"));
                eq.setOptions(optionsJson(q.get("options")));
                eq.setCorrectAnswer(text(q, "correctAnswer"));
                eq.setExplanation(text(q, "explanation"));
                eq.setOrderIndex(order++);
                eq.setPoints(1);
                questionRepo.save(eq);
                newQ++;
            }
        }

        // Bổ sung câu hỏi cho các bài tập còn trống (tạo bởi DataInitializer)
        backfillEmptyExercises(exerciseRepo, questionRepo, vocab);

        if (newEx > 0) {
            log.info("{} Đã nạp {} bài tập với {} câu hỏi.", TAG, newEx, newQ);
        }
    }

    /**
     * Một số bài tập mẫu trong DataInitializer không kèm câu hỏi.
     * Sinh câu hỏi từ kho từ vựng đã nạp (MCQ 4 lựa chọn) để không bỏ trống.
     */
    private void backfillEmptyExercises(ExerciseRepository exerciseRepo,
                                        ExerciseQuestionRepository questionRepo,
                                        JsonNode vocab) {
        // Gom từ vựng theo level để sinh câu hỏi đúng trình độ
        Map<String, List<String[]>> byLevel = new HashMap<>();
        for (JsonNode v : vocab) {
            String word = text(v, "word");
            String tr = text(v, "translation");
            String lvl = text(v, "level");
            if (word == null || tr == null || lvl == null) continue;
            if (tr.startsWith("(cần bổ sung")) continue;
            byLevel.computeIfAbsent(lvl, k -> new ArrayList<>())
                   .add(new String[]{word, tr});
        }

        int filled = 0;
        for (Exercise ex : exerciseRepo.findAll()) {
            long count = questionRepo.findAll().stream()
                    .filter(q -> ex.getId().equals(q.getExerciseId()))
                    .count();
            if (count > 0) continue;

            String lvl = ex.getLevel() != null ? ex.getLevel().name() : "B1";
            List<String[]> pool = byLevel.get(lvl);
            if (pool == null || pool.size() < 8) {
                pool = byLevel.getOrDefault("B1", List.of());
            }
            if (pool.size() < 8) continue;

            List<String[]> shuffled = new ArrayList<>(pool);
            Collections.shuffle(shuffled, new Random(ex.getId()));

            int order = 0;
            for (int i = 0; i < 10 && i < shuffled.size(); i++) {
                String[] target = shuffled.get(i);

                // 4 lựa chọn: 1 đúng + 3 nhiễu cùng level
                List<String> options = new ArrayList<>();
                options.add(target[1]);
                int guard = 0;
                while (options.size() < 4 && guard++ < 200) {
                    String[] cand = shuffled.get((i + guard) % shuffled.size());
                    if (!cand[1].equalsIgnoreCase(target[1])
                            && !options.contains(cand[1])) {
                        options.add(cand[1]);
                    }
                }
                if (options.size() < 4) continue;
                Collections.shuffle(options, new Random(ex.getId() + i));

                ExerciseQuestion eq = new ExerciseQuestion();
                eq.setExerciseId(ex.getId());
                eq.setQuestion("What does '" + target[0] + "' mean?");
                eq.setType(ExerciseQuestion.QuestionType.MULTIPLE_CHOICE);
                eq.setOptions(options.toString());
                eq.setCorrectAnswer(String.valueOf(options.indexOf(target[1])));
                eq.setExplanation("'" + target[0] + "' được dịch là \"" + target[1] + "\".");
                eq.setOrderIndex(order++);
                eq.setPoints(1);
                questionRepo.save(eq);
                filled++;
            }
        }
        if (filled > 0) {
            log.info("{} Đã bổ sung {} câu hỏi cho các bài tập còn trống.", TAG, filled);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // HELPERS
    // ══════════════════════════════════════════════════════════════════════════
    private static String text(JsonNode node, String field) {
        if (node == null) return null;
        JsonNode v = node.get(field);
        if (v == null || v.isNull()) return null;
        String s = v.isTextual() ? v.asText() : v.toString();
        s = s.trim();
        return s.isEmpty() ? null : s;
    }

    private static User.Level level(String raw, User.Level fallback) {
        if (raw == null) return fallback;
        try {
            return User.Level.valueOf(raw.trim().toUpperCase());
        } catch (Exception e) {
            return fallback;
        }
    }

    private static Exercise.ExerciseType exerciseType(String raw) {
        if (raw == null) return Exercise.ExerciseType.MIXED;
        try {
            return Exercise.ExerciseType.valueOf(raw.trim().toUpperCase());
        } catch (Exception e) {
            return Exercise.ExerciseType.MIXED;
        }
    }

    private static ExerciseQuestion.QuestionType questionType(String raw) {
        if (raw == null) return ExerciseQuestion.QuestionType.MULTIPLE_CHOICE;
        try {
            return ExerciseQuestion.QuestionType.valueOf(raw.trim().toUpperCase());
        } catch (Exception e) {
            return ExerciseQuestion.QuestionType.MULTIPLE_CHOICE;
        }
    }

    /** options là mảng JSON → lưu dạng JSON array string để frontend parse được */
    private static String optionsJson(JsonNode options) {
        if (options == null || options.isNull()) return null;
        if (options.isArray() && options.size() == 0) return null;
        return options.toString();
    }
}
