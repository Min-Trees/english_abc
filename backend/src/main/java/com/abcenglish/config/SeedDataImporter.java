package com.abcenglish.config;

import com.abcenglish.entity.*;
import com.abcenglish.repository.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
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
            ExerciseQuestionRepository exerciseQuestionRepository,
            LessonTestRepository lessonTestRepository,
            TestQuestionRepository testQuestionRepository,
            MiniTestRepository miniTestRepository,
            MiniTestQuestionRepository miniTestQuestionRepository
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
            importLessonAssessments(root, courseRepository, lessonRepository,
                    lessonContentRepository, lessonTestRepository, testQuestionRepository,
                    miniTestRepository, miniTestQuestionRepository,
                    exerciseRepository, exerciseQuestionRepository);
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

                // LessonContent (nội dung chi tiết) — luôn làm giàu nếu nội dung hiện tại
                // chỉ là template ngắn / thiếu ngữ pháp & điểm chính
                JsonNode vocabNode = l.get("vocabulary");
                LessonContent lc = contentRepo.findByLessonId(lesson.getId()).orElse(null);
                boolean isRich = lc != null && lc.getTextContent() != null
                        && lc.getTextContent().length() >= 600
                        && lc.getGrammarRules() != null && lc.getKeyPoints() != null;
                if (isRich) {
                    // Giữ nội dung có sẵn (đã được biên soạn kỹ), chỉ bổ sung phần còn thiếu
                    boolean changed = false;
                    if (lc.getVocabulary() == null && vocabNode != null && vocabNode.isArray() && vocabNode.size() > 0) {
                        lc.setVocabulary(vocabNode.toString());
                        changed = true;
                    }
                    if (changed) {
                        try { contentRepo.save(lc); } catch (Exception ignore) {}
                    }
                } else if (text(l, "content") != null && text(l, "content").length() >= 600) {
                    if (lc == null) {
                        lc = new LessonContent();
                        lc.setLessonId(lesson.getId());
                    }
                    lc.setTextContent(text(l, "content"));
                    lc.setGrammarRules(jsonOf(l.get("grammarRules")));
                    lc.setKeyPoints(jsonOf(l.get("keyPoints")));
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
    // LESSON-LINKED EXERCISES + MINI TESTS + LESSON TESTS
    // ══════════════════════════════════════════════════════════════════════════
    /**
     * Sinh dữ liệu bài tập & bài kiểm tra cho TỪNG bài học dựa trên kho từ vựng/ngữ pháp
     * đã có, gắn bằng category="lesson_<lessonId>" / lessonId thật.
     * Chạy cho cả bài học mới lẫn bài học cũ trong DB → không bài học nào bị trống.
     */
    private void importLessonAssessments(
            JsonNode root,
            CourseRepository courseRepo,
            LessonRepository lessonRepo,
            LessonContentRepository contentRepo,
            LessonTestRepository lessonTestRepo,
            TestQuestionRepository testQuestionRepo,
            MiniTestRepository miniTestRepo,
            MiniTestQuestionRepository miniTestQuestionRepo,
            ExerciseRepository exerciseRepo,
            ExerciseQuestionRepository exerciseQuestionRepo) {
        this.exerciseRepositoryHolder = exerciseRepo;
        this.exerciseQuestionRepositoryHolder = exerciseQuestionRepo;
        this.lessonRepositoryHolder = lessonRepo;
        this.lessonContentRepositoryHolder = contentRepo;
        this.fallbackVocabHolder = root.path("vocabulary");


        List<Lesson> allLessons = lessonRepo.findAll();
        Map<Long, String> lessonKeys = new HashMap<>();
        for (Lesson l : allLessons) {
            String cTitle = l.getCourseId() != null
                    ? courseRepo.findById(l.getCourseId()).map(Course::getTitle).orElse("")
                    : "";
            lessonKeys.put(l.getId(), "lesson::" + cTitle + "::" + l.getTitle());
        }

        Map<String, List<Exercise>> exercisesByKey = new HashMap<>();
        Map<Long, List<Exercise>> exercisesByLessonId = new HashMap<>();
        for (Exercise e : exerciseRepo.findAll()) {
            if (e.getCategory() != null) {
                if (e.getCategory().startsWith("lesson::")) {
                    exercisesByKey.computeIfAbsent(e.getCategory(), k -> new ArrayList<>()).add(e);
                } else if (e.getCategory().startsWith("lesson_")) {
                    try {
                        Long lid = Long.parseLong(e.getCategory().substring("lesson_".length()));
                        exercisesByLessonId.computeIfAbsent(lid, k -> new ArrayList<>()).add(e);
                    } catch (NumberFormatException ignore) {}
                }
            }
        }
        Map<String, List<JsonNode>> lessonExercisesSeed = new HashMap<>();
        for (JsonNode e : root.path("lessonExercises")) {
            String cat = text(e, "category");
            if (cat != null) lessonExercisesSeed.computeIfAbsent(cat, k -> new ArrayList<>()).add(e);
        }
        Map<String, JsonNode> miniTestsSeed = indexBy(root.path("miniTests"), "categoryKey");
        Map<String, JsonNode> lessonTestsSeed = indexBy(root.path("lessonTests"), "categoryKey");
        ObjectMapper objectMapper = MAPPER;
        JsonNode miniSpecSeed, testSpecSeed;

        int createdExercises = 0, createdQuestions = 0, createdMiniTests = 0, createdLessonTests = 0;

        for (Lesson lesson : allLessons) {
            String key = lessonKeys.get(lesson.getId());
            if (key == null) continue;
            User.Level lvl = lesson.getLevel() != null ? lesson.getLevel() : User.Level.B1;
            String cat = "lesson_" + lesson.getId();

            List<Exercise> existing = exercisesByKey.getOrDefault(key, List.of());
            if (existing.isEmpty()) existing = exercisesByLessonId.getOrDefault(lesson.getId(), List.of());
            // Chuẩn hoá category cũ "lesson::<course>::<lesson>" về "lesson_<id>"
            // để mọi API tìm bài tập theo lessonId đều thấy (kể cả DB/dump cũ).
            for (Exercise ex : existing) {
                if (!cat.equals(ex.getCategory())) {
                    ex.setCategory(cat);
                    exerciseRepo.save(ex);
                }
            }
            List<JsonNode> specs = lessonExercisesSeed.getOrDefault(key, List.of());
            for (int i = 0; i < specs.size(); i++) {
                if (existing.size() > i && !exerciseQuestionRepo.findByExerciseId(existing.get(i).getId()).isEmpty()) continue;
                JsonNode spec = specs.get(i);

                Exercise ex;
                if (i < existing.size()) {
                    ex = existing.get(i);
                } else {
                    ex = new Exercise();
                    ex.setTitle(text(spec, "title"));
                    ex.setDescription(text(spec, "description"));
                    ex.setType(exerciseType(text(spec, "type")));
                    ex.setLevel(lvl);
                    ex.setTopic(text(spec, "topic"));
                    ex.setCategory(cat);
                    ex.setContent(text(spec, "content"));
                    ex.setInstructions(text(spec, "instructions"));
                    ex.setDurationMinutes(spec.path("durationMinutes").asInt(10));
                    ex.setMaxScore(spec.path("maxScore").asInt(10));
                    ex.setActive(true);
                    ex = exerciseRepo.save(ex);
                    createdExercises++;
                }
                if (exerciseQuestionRepo.findByExerciseId(ex.getId()).isEmpty()) {
                    int order = 0;
                    for (JsonNode q : spec.path("questions")) {
                        if (saveExerciseQuestion(ex.getId(), q, order++)) createdQuestions++;
                    }
                }
            }

            // Nếu không có spec theo key (bài học tự tạo / bài cũ không nằm trong seed),
            // tự sinh đủ nội dung + bài tập + mini test + bài kiểm tra từ dữ liệu có sẵn.
            if (specs.isEmpty()) {
                List<Map<String, String>> fallbackWords =
                        deriveFallbackVocab(lesson, contentRepo, root.path("vocabulary"));
                ensureFallbackContent(lesson, contentRepo, lvl, fallbackWords);
                // Chỉ sinh bài tập bổ sung khi bài chưa có bài tập nào — tránh tạo trùng mỗi lần khởi động.
                if (existing.isEmpty()) {
                    Exercise auto = buildAutoExercise(lesson, contentRepo, cat, lvl);
                    if (auto != null) {
                        exerciseRepo.save(auto);
                        createdExercises++;
                    }
                    Exercise ex = buildFallbackExercise(lesson, cat, lvl, fallbackWords);
                    if (ex != null) {
                        exerciseRepo.save(ex);
                        createdExercises++;
                        createdQuestions += exerciseQuestionRepo.findByExerciseId(ex.getId()).size();
                    }
                }
            }

            miniSpecSeed = miniTestsSeed.get(key);
            testSpecSeed = lessonTestsSeed.get(key);

            if (miniTestRepo.findByLessonId(lesson.getId()).isEmpty()
                    && (miniSpecSeed != null || specs.isEmpty())) {
                JsonNode spec = miniSpecSeed != null ? miniSpecSeed : buildFallbackMiniTestSpec(lesson, lvl);
                MiniTest mt = new MiniTest();
                mt.setLessonId(lesson.getId());
                mt.setTitle(text(spec, "title"));
                mt.setDescription(text(spec, "description"));
                mt.setDurationMinutes(spec.path("durationMinutes").asInt(10));
                mt.setPassingScore(spec.path("passingScore").asInt(60));
                mt.setMaxScore(spec.path("maxScore").asInt(100));
                mt.setActive(true);
                mt = miniTestRepo.save(mt);
                createdMiniTests++;
                int order = 0;
                for (JsonNode q : spec.path("questions")) {
                    MiniTestQuestion mq = new MiniTestQuestion();
                    mq.setTestId(mt.getId());
                    mq.setQuestion(text(q, "question"));
                    mq.setType(miniQuestionType(text(q, "type")));
                    mq.setContent(text(q, "content"));
                    mq.setOptions(optionsJson(q.get("options")));
                    mq.setCorrectAnswer(text(q, "correctAnswer"));
                    mq.setExplanation(text(q, "explanation"));
                    mq.setOrderIndex(order++);
                    mq.setPoints(q.path("points").asInt(10));
                    miniTestQuestionRepo.save(mq);
                }
            }

            if (!lessonTestRepo.findFirstByLessonIdAndActiveTrue(lesson.getId()).isPresent()
                    && (testSpecSeed != null || specs.isEmpty())) {
                JsonNode spec = testSpecSeed != null ? testSpecSeed : buildFallbackTestSpec(lesson, lvl);
                LessonTest lt = new LessonTest();
                lt.setLessonId(lesson.getId());
                lt.setTitle(text(spec, "title"));
                lt.setDescription(text(spec, "description"));
                lt.setDurationMinutes(spec.path("durationMinutes").asInt(15));
                lt.setPassingScore(spec.path("passingScore").asInt(6));
                lt.setMaxScore(spec.path("maxScore").asInt(100));
                lt.setActive(true);
                lt = lessonTestRepo.save(lt);
                createdLessonTests++;
                int order = 0;
                for (JsonNode q : spec.path("questions")) {
                    TestQuestion tq = new TestQuestion();
                    tq.setTestId(lt.getId());
                    tq.setLessonId(lesson.getId());
                    tq.setQuestion(text(q, "question"));
                    tq.setType(testQuestionType(text(q, "type")));
                    tq.setContent(text(q, "content"));
                    tq.setOptions(optionsJson(q.get("options")));
                    tq.setCorrectAnswer(text(q, "correctAnswer"));
                    tq.setExplanation(text(q, "explanation"));
                    tq.setOrderIndex(order++);
                    tq.setPoints(q.path("points").asInt(10));
                    testQuestionRepo.save(tq);
                }
            }
        }

        log.info("{} Đã bổ sung {} bài tập, {} câu hỏi, {} mini test, {} bài kiểm tra cho {} bài học.",
                TAG, createdExercises, createdQuestions, createdMiniTests, createdLessonTests, allLessons.size());
    }

    private boolean saveExerciseQuestion(Long exerciseId, JsonNode q, int order) {
        String qtext = text(q, "question");
        if (qtext == null) return false;
        ExerciseQuestion eq = new ExerciseQuestion();
        eq.setExerciseId(exerciseId);
        eq.setQuestion(qtext);
        eq.setType(questionType(text(q, "type")));
        eq.setContent(text(q, "content"));
        eq.setOptions(optionsJson(q.get("options")));
        eq.setCorrectAnswer(text(q, "correctAnswer"));
        eq.setExplanation(text(q, "explanation"));
        eq.setOrderIndex(order);
        eq.setPoints(1);
        exerciseQuestionRepositoryHolder.save(eq);
        return true;
    }

    private Exercise buildAutoExercise(Lesson lesson, LessonContentRepository contentRepo,
                                       String category, User.Level lvl) {
        List<String[]> pairs = new ArrayList<>();
        contentRepo.findByLessonId(lesson.getId()).ifPresent(lc -> {
            try {
                JsonNode arr = new ObjectMapper().readTree(lc.getVocabulary());
                if (arr.isArray()) {
                    for (JsonNode v : arr) {
                        String w = text(v, "word"), tr = text(v, "translation");
                        if (w != null && tr != null) pairs.add(new String[]{w, tr});
                    }
                }
            } catch (Exception ignore) {}
        });
        if (pairs.size() < 2) return null;

        Exercise ex = new Exercise();
        ex.setTitle("Từ vựng: " + lesson.getTitle());
        ex.setDescription("Luyện từ vựng chủ đề " + lesson.getTitle());
        ex.setType(Exercise.ExerciseType.VOCAB_QUIZ);
        ex.setLevel(lvl);
        ex.setTopic(lesson.getTitle());
        ex.setCategory(category);
        ex.setInstructions("Chọn nghĩa đúng cho mỗi từ.");
        ex.setDurationMinutes(10);
        ex.setMaxScore(Math.min(pairs.size(), 8));
        ex.setActive(true);
        ex = exerciseRepositoryHolder.save(ex);

        int order = 0;
        for (int i = 0; i < Math.min(pairs.size(), 8); i++) {
            List<String> opts = new ArrayList<>();
            opts.add(pairs.get(i)[1]);
            for (int j = 0; j < pairs.size() && opts.size() < 4; j++) {
                if (!pairs.get(j)[1].equals(pairs.get(i)[1]) && !opts.contains(pairs.get(j)[1])) {
                    opts.add(pairs.get(j)[1]);
                }
            }
            if (opts.size() < 4) break;
            Collections.shuffle(opts, new Random(lesson.getId() + i));
            ExerciseQuestion eq = new ExerciseQuestion();
            eq.setExerciseId(ex.getId());
            eq.setQuestion("What does '" + pairs.get(i)[0] + "' mean?");
            eq.setType(ExerciseQuestion.QuestionType.MULTIPLE_CHOICE);
            eq.setOptions(opts.toString());
            eq.setCorrectAnswer(String.valueOf(opts.indexOf(pairs.get(i)[1])));
            eq.setExplanation("'" + pairs.get(i)[0] + "' = " + pairs.get(i)[1]);
            eq.setOrderIndex(order++);
            eq.setPoints(1);
            exerciseQuestionRepositoryHolder.save(eq);
        }
        return ex;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // FALLBACK CHO CÁC BÀI HỌC KHÔNG CÓ TRONG seed-data.json
    // (bài mẫu ban đầu, bài tự tạo của giáo viên) — vẫn đảm bảo đầy đủ
    // nội dung, từ vựng, bài tập, mini test và bài kiểm tra cuối bài.
    // ══════════════════════════════════════════════════════════════════════════
    private static final String[][] FALLBACK_GRAMMAR = {
            {"Cấu trúc câu cơ bản", "S + V + (O): Chủ ngữ đứng trước động từ, tân ngữ đứng sau. Ví dụ: She studies English every day."},
            {"Thì hiện tại đơn", "S + V(s/es) cho ngôi thứ ba số ít. Dùng cho thói quen và sự thật: He works in a bank."},
            {"Thì quá khứ đơn", "S + V-ed / V bất quy tắc, dùng cho hành động đã kết thúc trong quá khứ: I visited London last year."},
            {"Câu điều kiện", "If + present, will + V (điều kiện có thật); If + past, would + V (giả định): If I had time, I would read more."},
            {"Câu bị động", "S + be + V3 (+ by ...): nhấn mạnh hành động/tân ngữ. English is spoken worldwide."},
            {"Câu tường thuật", "Chuyển thì và đại từ khi tường thuật lại lời nói: She said (that) she was tired."},
            {"Động từ khuyết thiếu", "must / should / can / could + V nguyên mẫu, diễn tả nghĩa vụ, lời khuyên, khả năng."},
            {"Liên từ kết nối ý", "however, moreover, therefore, although, whereas giúp đoạn văn mạch lạc và học thuật hơn."},
    };

    private List<Map<String, String>> deriveFallbackVocab(
            Lesson lesson, LessonContentRepository contentRepo, JsonNode globalVocab) {
        List<Map<String, String>> out = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        contentRepo.findByLessonId(lesson.getId()).ifPresent(lc -> {
            try {
                JsonNode arr = new ObjectMapper().readTree(lc.getVocabulary());
                if (arr != null && arr.isArray()) {
                    for (JsonNode v : arr) {
                        String w = text(v, "word"), tr = text(v, "translation");
                        if (w != null && tr != null && seen.add(w.toLowerCase())) {
                            Map<String, String> m = new LinkedHashMap<>();
                            m.put("word", w);
                            m.put("translation", tr);
                            m.put("pronunciation", text(v, "pronunciation"));
                            m.put("example", text(v, "example"));
                            out.add(m);
                        }
                    }
                }
            } catch (Exception ignore) {}
        });
        String lvl = lesson.getLevel() != null ? lesson.getLevel().name() : "A1";
        List<JsonNode> pool = new ArrayList<>();
        globalVocab.forEach(pool::add);
        Collections.shuffle(pool, new Random(lesson.getId() * 31L + 7));
        for (JsonNode v : pool) {
            if (out.size() >= 8) break;
            String w = text(v, "word"), tr = text(v, "translation");
            if (w == null || tr == null) continue;
            String vl = text(v, "level");
            if (vl != null && !vl.equals(lvl) && !lvl.equals("A1")) continue;
            if (!seen.add(w.toLowerCase())) continue;
            Map<String, String> m = new LinkedHashMap<>();
            m.put("word", w);
            m.put("translation", tr);
            m.put("pronunciation", text(v, "pronunciation"));
            m.put("example", text(v, "example"));
            out.add(m);
        }
        return out;
    }

    private void ensureFallbackContent(Lesson lesson, LessonContentRepository contentRepo,
                                       User.Level lvl, List<Map<String, String>> words) {
        LessonContent lc = contentRepo.findByLessonId(lesson.getId()).orElse(null);
        boolean thin = lc == null || lc.getTextContent() == null
                || lc.getTextContent().length() < 600 || lc.getGrammarRules() == null
                || lc.getKeyPoints() == null;
        if (!thin) return;
        if (lc == null) {
            lc = new LessonContent();
            lc.setLessonId(lesson.getId());
        }
        String title = lesson.getTitle();
        String levelName = lvl != null ? lvl.name() : "B1";
        int idx = lesson.getId() != null ? lesson.getId().intValue() : 0;
        StringBuilder text = new StringBuilder();
        text.append("# ").append(title).append(" (").append(levelName).append(")\n\n");
        text.append("## 1. Mục tiêu bài học\nSau bài học này, bạn có thể sử dụng từ vựng và cấu trúc ")
                .append("ngữ pháp liên quan đến \"").append(title)
                .append("\" trong giao tiếp và viết ở trình độ ").append(levelName).append(".\n\n");
        text.append("## 2. Từ vựng trọng tâm\n");
        for (Map<String, String> w : words.subList(0, Math.min(words.size(), 8))) {
            text.append("**").append(w.get("word")).append("**");
            if (w.get("pronunciation") != null) {
                text.append(" /").append(w.get("pronunciation").replaceAll("^/|/$", "")).append("/");
            }
            text.append(" — ").append(w.get("translation"));
            if (w.get("example") != null) text.append("\n  → *").append(w.get("example")).append("*");
            text.append("\n");
        }
        text.append("\n## 3. Ngữ pháp và cấu trúc\n");
        List<Map<String, String>> rules = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            String[] g = FALLBACK_GRAMMAR[(idx + i) % FALLBACK_GRAMMAR.length];
            rules.add(Map.of("title", g[0], "explanation", g[1],
                    "example", "Chủ đề " + title + ": áp dụng cấu trúc này khi viết và nói về "
                            + title.toLowerCase() + "."));
            text.append("- **").append(g[0]).append("**: ").append(g[1]).append("\n");
        }
        String sample = words.isEmpty() ? "topic, practice, example"
                : words.get(0).get("word") + ", " + words.get(Math.min(1, words.size() - 1)).get("word");
        text.append("\n## 4. Hội thoại mẫu\n")
                .append("A: Could you tell me more about ").append(title.toLowerCase()).append("?\n")
                .append("B: Certainly. In this lesson we focus on ").append(sample)
                .append(" and how to use them accurately at ").append(levelName).append(" level.\n")
                .append("A: That makes sense. Can you give me an example?\n")
                .append("B: Sure — try to build your own sentence with ")
                .append(words.isEmpty() ? "this topic" : words.get(0).get("word"))
                .append(" first, then compare it with the model answers in the exercises.\n\n")
                .append("## 5. Luyện tập\nĐọc kỹ phần trên, sau đó làm bài tập Từ vựng / Ngữ pháp / Kỹ năng ")
                .append("và Bài kiểm tra cuối bài để kiểm tra mức độ nắm bắt.");

        lc.setTextContent(text.toString());
        lc.setGrammarRules(jsonOf(MAPPER.valueToTree(rules)));
        lc.setKeyPoints(jsonOf(MAPPER.valueToTree(List.of(
                Map.of("point", "Nắm chắc nghĩa và cách phát âm của các từ vựng chủ đề " + title + "."),
                Map.of("point", "Vận dụng cấu trúc \"" + rules.get(0).get("title") + "\" khi viết câu về "
                        + title.toLowerCase() + "."),
                Map.of("point", "Luyện tập đặt câu hỏi và trả lời tự nhiên ở trình độ " + levelName + "."),
                Map.of("point", "Hoàn thành bài tập và đạt tối thiểu 60% trong bài kiểm tra để hoàn thành bài học.")))));
        if (!words.isEmpty()) {
            lc.setVocabulary(jsonOf(MAPPER.valueToTree(words)));
        }
        if (lesson.getContent() == null || lesson.getContent().length() < 600) {
            lesson.setContent(text.toString());
        }
        try {
            contentRepo.save(lc);
            lessonRepositoryHolder.save(lesson);
        } catch (Exception ignore) {}
    }

    private Exercise buildFallbackExercise(Lesson lesson, String category,
                                           User.Level lvl, List<Map<String, String>> words) {
        if (words.size() < 2) return null;
        String title = lesson.getTitle();
        List<String> translations = words.stream().map(w -> w.get("translation")).distinct().toList();
        List<Map<String, Object>> questions = new ArrayList<>();
        int count = Math.min(words.size(), 6);
        for (int i = 0; i < count; i++) {
            Map<String, String> w = words.get(i);
            List<String> opts = new ArrayList<>();
            opts.add(w.get("translation"));
            int seed = lesson.getId().intValue() * 17 + i;
            for (String tr : translations) {
                if (opts.size() >= 4) break;
                if (!opts.contains(tr)) opts.add(tr);
            }
            if (opts.size() < 2) continue;
            Collections.shuffle(opts, new Random(seed));
            questions.add(Map.of(
                    "type", "MULTIPLE_CHOICE",
                    "question", "What does '" + w.get("word") + "' mean?",
                    "options", opts,
                    "correctAnswer", String.valueOf(opts.indexOf(w.get("translation"))),
                    "explanation", "'" + w.get("word") + "' = " + w.get("translation")));
        }
        Map<String, String> last = words.get(Math.min(2, words.size() - 1));
        questions.add(Map.of(
                "type", "FILL_BLANK",
                "question", "Fill in the blank: '" + last.get("translation") + "' in English is _____.",
                "correctAnswer", last.get("word"),
                "explanation", "Đáp án: " + last.get("word") + " (" + last.get("translation") + ")"));
        questions.add(Map.of(
                "type", "ESSAY",
                "question", "Write 3–4 sentences about " + title.toLowerCase() + " using at least two of: "
                        + String.join(", ", words.subList(0, Math.min(3, words.size())).stream()
                        .map(w -> w.get("word")).toList()) + ".",
                "explanation", "Bài viết được chấm tự động bằng AI (ngữ pháp, từ vựng, mạch lạc)."));

        ObjectNode exSpec = MAPPER.createObjectNode();
        exSpec.put("title", "Từ vựng & Viết: " + title);
        exSpec.put("description", "Luyện từ vựng và viết đoạn ngắn chủ đề " + title);
        exSpec.put("type", "VOCAB_QUIZ");
        exSpec.put("category", category);
        exSpec.put("instructions", "Chọn nghĩa đúng, điền từ vào chỗ trống và viết đoạn văn ngắn để AI chấm điểm.");
        exSpec.put("durationMinutes", 12);
        exSpec.put("maxScore", questions.size());
        exSpec.set("questions", MAPPER.valueToTree(questions));

        Exercise ex = new Exercise();
        ex.setTitle(text(exSpec, "title"));
        ex.setDescription(text(exSpec, "description"));
        ex.setType(Exercise.ExerciseType.VOCAB_QUIZ);
        ex.setLevel(lvl);
        ex.setTopic(title);
        ex.setCategory(category);
        ex.setInstructions(text(exSpec, "instructions"));
        ex.setDurationMinutes(12);
        ex.setMaxScore(questions.size());
        ex.setActive(true);
        ex = exerciseRepositoryHolder.save(ex);
        int order = 0;
        for (Map<String, Object> q : questions) {
            saveExerciseQuestion(ex.getId(), MAPPER.valueToTree(q), order++);
        }
        return ex;
    }

    private JsonNode buildFallbackMiniTestSpec(Lesson lesson, User.Level lvl) {
        String title = lesson.getTitle();
        List<Map<String, String>> words = deriveFallbackVocab(lesson, lessonContentRepositoryHolder,
                fallbackVocabHolder);
        ArrayNode qs = MAPPER.createArrayNode();
        int idx = 0;
        for (Map<String, String> w : words.subList(0, Math.min(words.size(), 6))) {
            List<String> opts = new ArrayList<>();
            opts.add(w.get("translation"));
            for (Map<String, String> other : words) {
                if (opts.size() >= 4) break;
                if (!opts.contains(other.get("translation"))) opts.add(other.get("translation"));
            }
            if (opts.size() < 2) continue;
            Collections.shuffle(opts, new Random(lesson.getId().intValue() * 23 + idx++));
            ObjectNode q = qs.addObject();
            q.put("type", "MULTIPLE_CHOICE");
            q.put("question", "Choose the correct meaning of '" + w.get("word") + "'.");
            q.set("options", MAPPER.valueToTree(opts));
            q.put("correctAnswer", String.valueOf(opts.indexOf(w.get("translation"))));
            q.put("explanation", "'" + w.get("word") + "' = " + w.get("translation"));
            q.put("points", 10);
        }
        for (Map<String, String> w : words.subList(0, Math.min(words.size(), 4))) {
            ObjectNode q = qs.addObject();
            q.put("type", "FILL_BLANK");
            q.put("question", "Fill in the blank: '" + w.get("translation") + "' in English is _____.");
            q.put("correctAnswer", w.get("word"));
            q.put("explanation", "Đáp án: " + w.get("word") + " (" + w.get("translation") + ")");
            q.put("points", 10);
        }
        ObjectNode spec = MAPPER.createObjectNode();
        spec.put("title", "Mini Test: " + title);
        spec.put("description", "Kiểm tra nhanh từ vựng và cấu trúc bài " + title + " (" + lvl + ")");
        spec.put("durationMinutes", 10);
        spec.put("passingScore", 60);
        spec.put("maxScore", qs.size() * 10);
        spec.set("questions", qs);
        return spec;
    }

    private JsonNode buildFallbackTestSpec(Lesson lesson, User.Level lvl) {
        String title = lesson.getTitle();
        List<Map<String, String>> words = deriveFallbackVocab(lesson, lessonContentRepositoryHolder,
                fallbackVocabHolder);
        ArrayNode qs = MAPPER.createArrayNode();
        int idx = 0;
        for (Map<String, String> w : words.subList(0, Math.min(words.size(), 5))) {
            List<String> opts = new ArrayList<>();
            opts.add(w.get("translation"));
            for (Map<String, String> other : words) {
                if (opts.size() >= 4) break;
                if (!opts.contains(other.get("translation"))) opts.add(other.get("translation"));
            }
            if (opts.size() < 2) continue;
            Collections.shuffle(opts, new Random(lesson.getId().intValue() * 29 + idx++));
            ObjectNode q = qs.addObject();
            q.put("type", "MULTIPLE_CHOICE");
            q.put("question", "What is the meaning of '" + w.get("word") + "'?");
            q.set("options", MAPPER.valueToTree(opts));
            q.put("correctAnswer", String.valueOf(opts.indexOf(w.get("translation"))));
            q.put("explanation", "'" + w.get("word") + "' = " + w.get("translation"));
            q.put("points", 10);
        }
        ObjectNode essay = qs.addObject();
        essay.put("type", "ESSAY");
        essay.put("question", "Write a short paragraph (40–60 words) about " + title.toLowerCase()
                + " using at least three words from this lesson.");
        essay.put("content", "Từ gợi ý: " + String.join(", ",
                words.subList(0, Math.min(5, words.size())).stream().map(w -> w.get("word")).toList()));
        essay.put("explanation", "AI chấm điểm theo nội dung, từ vựng và ngữ pháp (thang 0–10).");
        essay.put("points", 20);
        ObjectNode spec = MAPPER.createObjectNode();
        spec.put("title", "Bài kiểm tra: " + title);
        spec.put("description", "Kiểm tra cuối bài " + title + " (" + lvl + ") gồm trắc nghiệm và tự luận chấm bằng AI");
        spec.put("durationMinutes", 15);
        spec.put("passingScore", 6);
        int total = 0;
        for (JsonNode q : qs) total += q.path("points").asInt(10);
        spec.put("maxScore", total);
        spec.set("questions", qs);
        return spec;
    }

    private static Map<String, JsonNode> indexBy(JsonNode arr, String field) {
        Map<String, JsonNode> out = new HashMap<>();
        for (JsonNode n : arr) {
            String key = text(n, field);
            if (key != null) out.put(key, n);
        }
        return out;
    }

    private static TestQuestion.QuestionType testQuestionType(String raw) {
        if (raw == null) return TestQuestion.QuestionType.MULTIPLE_CHOICE;
        try {
            return TestQuestion.QuestionType.valueOf(raw.trim().toUpperCase());
        } catch (Exception e) {
            return TestQuestion.QuestionType.MULTIPLE_CHOICE;
        }
    }

    private static MiniTestQuestion.QuestionType miniQuestionType(String raw) {
        if (raw == null) return MiniTestQuestion.QuestionType.MULTIPLE_CHOICE;
        try {
            return MiniTestQuestion.QuestionType.valueOf(raw.trim().toUpperCase());
        } catch (Exception e) {
            return MiniTestQuestion.QuestionType.MULTIPLE_CHOICE;
        }
    }

    private static String jsonOf(JsonNode node) {
        if (node == null || node.isNull()) return null;
        if (node.isTextual()) return node.asText();
        return node.toString();
    }

    private static ExerciseQuestionRepository exerciseQuestionRepositoryHolder;
    private static ExerciseRepository exerciseRepositoryHolder;
    private static LessonRepository lessonRepositoryHolder;
    private static LessonContentRepository lessonContentRepositoryHolder;
    private static JsonNode fallbackVocabHolder;
    private static final ObjectMapper MAPPER = new ObjectMapper();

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
