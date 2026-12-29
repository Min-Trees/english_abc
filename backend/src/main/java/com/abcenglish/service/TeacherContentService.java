package com.abcenglish.service;

import com.abcenglish.entity.*;
import com.abcenglish.repository.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class TeacherContentService {

    private final LessonRepository lessonRepository;
    private final ExerciseRepository exerciseRepository;
    private final ExerciseQuestionRepository questionRepository;
    private final CourseRepository courseRepository;
    private final ExerciseSubmissionRepository submissionRepository;
    private final UserRepository userRepository;
    private final AIService aiService;
    private final ObjectMapper objectMapper;

    public TeacherContentService(LessonRepository lessonRepository,
                                ExerciseRepository exerciseRepository,
                                ExerciseQuestionRepository questionRepository,
                                CourseRepository courseRepository,
                                ExerciseSubmissionRepository submissionRepository,
                                UserRepository userRepository,
                                AIService aiService) {
        this.lessonRepository = lessonRepository;
        this.exerciseRepository = exerciseRepository;
        this.questionRepository = questionRepository;
        this.courseRepository = courseRepository;
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
        this.aiService = aiService;
        this.objectMapper = new ObjectMapper();
    }

    // ─── Lessons ──────────────────────────────────────────────────────────────

    @Transactional
    public Lesson createLessonForApproval(Long courseId, String title, String content,
                                        String videoUrl, int orderIndex, int durationMinutes,
                                        Long createdBy) {
        Lesson lesson = new Lesson();
        lesson.setCourseId(courseId);
        lesson.setTitle(title);
        lesson.setContent(content);
        lesson.setVideoUrl(videoUrl);
        lesson.setOrderIndex(orderIndex);
        lesson.setDurationMinutes(durationMinutes);
        return lessonRepository.save(lesson);
    }

    // ─── Exercises ─────────────────────────────────────────────────────────────

    @Transactional
    public Exercise createExercise(Long courseId, Long lessonId, String title, String description,
                                 String type, String level, String topic, int durationMinutes,
                                 int maxScore, Long createdBy) {
        return createExercise(courseId, lessonId, title, description, type, level, topic, null, durationMinutes, maxScore, createdBy);
    }

    @Transactional
    public Exercise createExercise(Long courseId, Long lessonId, String title, String description,
                                 String type, String level, String topic, String content, int durationMinutes,
                                 int maxScore, Long createdBy) {
        Exercise exercise = new Exercise();
        exercise.setTitle(title != null && !title.isBlank() ? title.trim() : "Bài tập");
        exercise.setDescription(description);
        try { exercise.setType(Exercise.ExerciseType.valueOf(type.toUpperCase())); } catch (Exception ignored) { exercise.setType(Exercise.ExerciseType.MIXED); }
        try { exercise.setLevel(User.Level.valueOf(level.toUpperCase())); } catch (Exception ignored) { exercise.setLevel(User.Level.A1); }
        exercise.setTopic(topic);
        exercise.setContent(content);
        exercise.setDurationMinutes(durationMinutes > 0 ? durationMinutes : 15);
        exercise.setMaxScore(maxScore > 0 ? maxScore : 10);
        exercise.setActive(false);
        exercise.setCreatedBy(createdBy);
        // Liên kết bài học phải nằm ở category theo chuẩn lesson_<id> để học viên thấy trong bài.
        if (lessonId != null) exercise.setCategory("lesson_" + lessonId);
        else if (courseId != null) exercise.setCategory(String.valueOf(courseId));
        return exerciseRepository.save(exercise);
    }

    @Transactional
    public ExerciseQuestion addQuestion(Long exerciseId, String questionText, String type,
                                      List<String> options, String correctAnswer,
                                      String explanation, int points, int orderIndex) {
        if (questionText == null || questionText.isBlank()) {
            throw new IllegalArgumentException("Nội dung câu hỏi trống.");
        }
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy bài tập."));
        Map<String, Object> raw = new LinkedHashMap<>();
        raw.put("question", questionText);
        raw.put("type", type);
        raw.put("options", options != null ? options : List.of());
        raw.put("correctAnswer", correctAnswer);
        raw.put("explanation", explanation);
        Map<String, Object> normalized = normalizeGeneratedQuestion(raw, "MIXED");
        if (normalized == null) {
            throw new IllegalArgumentException("Câu hỏi không hợp lệ (thiếu lựa chọn/đáp án đúng).");
        }
        ExerciseQuestion q = new ExerciseQuestion();
        q.setExerciseId(exerciseId);
        q.setQuestion((String) normalized.get("question"));
        String qType = (String) normalized.get("type");
        try { q.setType(ExerciseQuestion.QuestionType.valueOf(qType)); } catch (Exception ignored) { q.setType(ExerciseQuestion.QuestionType.MULTIPLE_CHOICE); }
        @SuppressWarnings("unchecked")
        List<String> opts = (List<String>) normalized.get("options");
        if (opts != null && !opts.isEmpty()) {
            try { q.setOptions(objectMapper.writeValueAsString(opts)); } catch (Exception ignored) {}
        }
        q.setCorrectAnswer((String) normalized.get("correctAnswer"));
        q.setExplanation((String) normalized.get("explanation"));
        q.setPoints(points > 0 ? points : (("ESSAY".equals(qType) || "SPEAKING_PROMPT".equals(qType)) ? 10 : 1));
        q.setOrderIndex(orderIndex >= 0 ? orderIndex : questionRepository.findByExerciseIdOrderByOrderIndexAsc(exerciseId).size());
        ExerciseQuestion saved = questionRepository.save(q);
        // Cập nhật maxScore theo tổng điểm câu hỏi
        int total = questionRepository.findByExerciseIdOrderByOrderIndexAsc(exerciseId).stream().mapToInt(ExerciseQuestion::getPoints).sum();
        exercise.setMaxScore(total);
        exerciseRepository.save(exercise);
        return saved;
    }

    // ─── AI Generation ─────────────────────────────────────────────────────────

    public List<Map<String, Object>> generateExercisesWithAI(String prompt, String type,
                                                            String level, String topic) {
        String normalizedType = type != null ? type.toUpperCase() : "GRAMMAR";
        String guidance = typeGuidance(normalizedType);
        String fullPrompt = String.format(
            "You are creating exercises for Vietnamese English learners. Generate exactly 5 questions for CEFR level %s on topic '%s'. " +
            "Exercise type: %s. %s " +
            "Return ONLY a valid JSON array (no markdown, no prose). Each item: " +
            "{\"question\":\"...\",\"type\":\"...\",\"options\":[\"...\"],\"correctAnswer\":\"0\",\"explanation\":\"...\"}. " +
            "For MULTIPLE_CHOICE: exactly 4 options, correctAnswer is the 0-based index as a string. " +
            "For FILL_BLANK: options is [], correctAnswer is the exact missing word/phrase. " +
            "For ESSAY/SPEAKING_PROMPT: options is [], correctAnswer is \"\" and explanation contains writing/speaking requirements or a model answer. " +
            "Question type must be one of MULTIPLE_CHOICE, FILL_BLANK, ESSAY, SPEAKING_PROMPT.",
            level, topic, normalizedType, guidance
        );

        String response = aiService.chat(fullPrompt, null);
        return parseGeneratedQuestions(response, normalizedType);
    }

    public List<Map<String, Object>> generateQuestionsFromContent(String content, String level,
                                                                 String topic, int count) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Nội dung bài học trống — không thể sinh câu hỏi từ nội dung.");
        }
        String fullPrompt = String.format(
            "Based on the following lesson content, generate %d English practice questions at level %s on topic '%s'. " +
            "Mix MULTIPLE_CHOICE (4 options, correctAnswer = 0-based index string) and FILL_BLANK (options=[], correctAnswer = exact word/phrase). " +
            "Return ONLY a valid JSON array (no markdown, no prose). Each item: " +
            "{\"question\":\"...\",\"type\":\"MULTIPLE_CHOICE|FILL_BLANK\",\"options\":[...],\"correctAnswer\":\"...\",\"explanation\":\"...\"}. " +
            "Questions must be based only on the content below.\n\nContent:\n%s",
            count, level, topic, content
        );

        String response = aiService.chat(fullPrompt, null);
        return parseGeneratedQuestions(response, "MIXED");
    }

    private String typeGuidance(String type) {
        return switch (type) {
            case "VOCAB_QUIZ" -> "Focus on vocabulary meaning, collocations and usage in context. Use MULTIPLE_CHOICE questions.";
            case "GRAMMAR" -> "Focus on grammar structures appropriate for the level. Mistakes in distractors must be clearly wrong.";
            case "READING" -> "Write one short passage (embedded in the first question's content is not supported, so ask comprehension questions that name the topic directly). Use MULTIPLE_CHOICE.";
            case "LISTENING" -> "Write questions a learner answers after listening to a short dialogue; the dialogue topic/context must be clear from the question. Use MULTIPLE_CHOICE.";
            case "WRITING" -> "Create essay writing tasks (type ESSAY) with clear requirements in explanation (word count, structure).";
            case "SPEAKING" -> "Create speaking prompts (type SPEAKING_PROMPT) the learner answers by recording audio.";
            case "DRAG_DROP" -> "Create ordering/sentence-building tasks as MULTIPLE_CHOICE with 4 sentence options.";
            default -> "Mix MULTIPLE_CHOICE and FILL_BLANK questions appropriate for the level.";
        };
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> parseGeneratedQuestions(String aiResponse, String exerciseType) {
        if (aiResponse == null || aiResponse.isBlank()) {
            throw new IllegalStateException("AI không phản hồi. Vui lòng thử lại sau.");
        }
        String trimmed = aiResponse.trim();
        // AIService trả về chuỗi lỗi (chưa cấu hình key / Groq lỗi) thay vì JSON — phải báo lỗi thật, không sinh câu mẫu giả.
        if (!trimmed.startsWith("[") && !trimmed.contains("[")) {
            throw new IllegalStateException("AI chưa sẵn sàng hoặc lỗi khi tạo bài: " + abbreviate(trimmed));
        }

        String jsonStr = trimmed;
        int start = jsonStr.indexOf("[");
        int end = jsonStr.lastIndexOf("]");
        if (start >= 0 && end > start) {
            jsonStr = jsonStr.substring(start, end + 1);
        }

        List<Map<String, Object>> raw;
        try {
            raw = objectMapper.readValue(jsonStr, new TypeReference<List<Map<String, Object>>>() {});
        } catch (Exception e) {
            throw new IllegalStateException("AI trả về nội dung không hợp lệ, không tạo được câu hỏi. Vui lòng thử lại.");
        }

        List<Map<String, Object>> questions = new ArrayList<>();
        for (Map<String, Object> q : raw) {
            Map<String, Object> normalized = normalizeGeneratedQuestion(q, exerciseType);
            if (normalized != null) questions.add(normalized);
        }
        if (questions.isEmpty()) {
            throw new IllegalStateException("AI không tạo được câu hỏi hợp lệ nào. Vui lòng thử lại với chủ đề khác.");
        }
        return questions;
    }

    private String abbreviate(String text) {
        return text.length() > 160 ? text.substring(0, 160) + "…" : text;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> normalizeGeneratedQuestion(Map<String, Object> q, String exerciseType) {
        if (q == null) return null;
        String question = q.get("question") != null ? q.get("question").toString().trim() : "";
        if (question.isEmpty()) return null;

        String rawType = q.get("type") != null ? q.get("type").toString().trim().toUpperCase() : "";
        String questionType = switch (exerciseType != null ? exerciseType.toUpperCase() : "") {
            case "WRITING" -> "ESSAY";
            case "SPEAKING" -> "SPEAKING_PROMPT";
            // Giữ đúng loại câu AI/giáo viên đã chọn (FILL_BLANK không bị ép thành trắc nghiệm rồi bị loại).
            default -> List.of("MULTIPLE_CHOICE", "FILL_BLANK", "ESSAY", "SPEAKING_PROMPT").contains(rawType) ? rawType : "MULTIPLE_CHOICE";
        };

        List<String> options = new ArrayList<>();
        Object optsObj = q.get("options");
        if (optsObj instanceof List<?> list) {
            for (Object o : list) {
                if (o != null && !o.toString().isBlank()) options.add(o.toString().trim());
            }
        }

        String correct = q.get("correctAnswer") != null ? q.get("correctAnswer").toString().trim() : "";
        if (correct.isEmpty() && q.get("correct_answer") != null) correct = q.get("correct_answer").toString().trim();
        if (correct.isEmpty() && q.get("answer") != null) correct = q.get("answer").toString().trim();

        if ("MULTIPLE_CHOICE".equals(questionType)) {
            if (options.size() < 2) return null;
            Integer idx = com.abcenglish.util.AnswerMatcher.toIndex(
                    correct.isEmpty() ? "0" : correct,
                    options.size() >= 2 ? options : List.of());
            // toIndex hiểu cả "0".."3", "A".."D" và nội dung đáp án; chuẩn hoá về chỉ số 0-based.
            if (idx == null) return null;
            correct = String.valueOf(idx);
        } else {
            options = List.of();
            if (!"ESSAY".equals(questionType) && !"SPEAKING_PROMPT".equals(questionType) && correct.isEmpty()) return null;
        }

        String explanation = q.get("explanation") != null ? q.get("explanation").toString().trim() : "";
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("question", question);
        out.put("type", questionType);
        out.put("options", options);
        out.put("correctAnswer", correct);
        out.put("explanation", explanation);
        return out;
    }

    @Transactional
    public Exercise saveGeneratedExercise(Long courseId, Long lessonId, String title,
                                        String type, String level, String topic,
                                        List<Map<String, Object>> generatedQuestions,
                                        Long createdBy) {
        return saveGeneratedExercise(courseId, lessonId, title, null, type, level, topic, null, generatedQuestions, createdBy);
    }

    @Transactional
    @SuppressWarnings("unchecked")
    public Exercise saveGeneratedExercise(Long courseId, Long lessonId, String title, String description,
                                        String type, String level, String topic, String content,
                                        List<Map<String, Object>> generatedQuestions,
                                        Long createdBy) {
        if (generatedQuestions == null || generatedQuestions.isEmpty()) {
            throw new IllegalArgumentException("Chưa có câu hỏi nào để lưu.");
        }
        String exType = type != null ? type.toUpperCase() : "MIXED";

        // Chuẩn hoá lại toàn bộ câu hỏi trước khi lưu (kể cả khi giáo viên sửa/xem trước ở frontend).
        List<Map<String, Object>> normalized = new ArrayList<>();
        for (Map<String, Object> q : generatedQuestions) {
            Map<String, Object> n = normalizeGeneratedQuestion(q, exType);
            if (n != null) normalized.add(n);
        }
        if (normalized.isEmpty()) {
            throw new IllegalArgumentException("Câu hỏi không hợp lệ (thiếu nội dung câu hỏi/đáp án).");
        }

        Exercise exercise = new Exercise();
        exercise.setTitle(title != null && !title.isBlank() ? title.trim() : buildDefaultTitle(exType, topic, level));
        exercise.setDescription(description != null && !description.isBlank() ? description : "AI-generated exercise on " + topic);
        try { exercise.setType(Exercise.ExerciseType.valueOf(exType)); } catch (Exception ignored) { exercise.setType(Exercise.ExerciseType.MIXED); }
        try { exercise.setLevel(User.Level.valueOf((level != null ? level : "A1").toUpperCase())); } catch (Exception ignored) { exercise.setLevel(User.Level.A1); }
        exercise.setTopic(topic);
        exercise.setContent(content);
        exercise.setDurationMinutes(15);
        exercise.setActive(false);
        exercise.setCreatedBy(createdBy);
        // Chuẩn liên kết bài học: lesson_<id> ở category để LessonFlow hiển thị trong bài.
        if (lessonId != null) exercise.setCategory("lesson_" + lessonId);
        else if (courseId != null) exercise.setCategory(String.valueOf(courseId));
        exercise = exerciseRepository.save(exercise);

        int idx = 0;
        int totalPoints = 0;
        for (Map<String, Object> qData : normalized) {
            ExerciseQuestion q = new ExerciseQuestion();
            q.setExerciseId(exercise.getId());
            q.setQuestion((String) qData.get("question"));
            String qType = qData.get("type") != null ? qData.get("type").toString() : "MULTIPLE_CHOICE";
            try { q.setType(ExerciseQuestion.QuestionType.valueOf(qType)); } catch (Exception ignored) { q.setType(ExerciseQuestion.QuestionType.MULTIPLE_CHOICE); }

            Object opts = qData.get("options");
            if (opts instanceof List<?> list && !list.isEmpty()) {
                try { q.setOptions(objectMapper.writeValueAsString(list)); } catch (Exception ignored) {}
            }

            Object correct = qData.get("correctAnswer");
            q.setCorrectAnswer(correct != null ? correct.toString() : "");
            q.setExplanation((String) qData.get("explanation"));
            q.setOrderIndex(idx++);
            int pts = ("ESSAY".equals(qType) || "SPEAKING_PROMPT".equals(qType)) ? 10 : 1;
            q.setPoints(pts);
            totalPoints += pts;
            questionRepository.save(q);
        }
        exercise.setMaxScore(totalPoints);
        exerciseRepository.save(exercise);

        return exercise;
    }

    private String buildDefaultTitle(String type, String topic, String level) {
        String t = topic != null && !topic.isBlank() ? topic : "Tổng quát";
        return String.format("Bài %s - %s (Cấp %s)", type != null ? type : "MIXED", t, level != null ? level : "A1");
    }

    /** Bài tập do chính giáo viên này tạo (kể cả chưa duyệt) để hiển thị ở trang giáo viên. */
    public List<Exercise> getMyExercises(Long userId) {
        return exerciseRepository.findAll().stream()
                .filter(e -> e.getCreatedBy() != null && e.getCreatedBy().equals(userId))
                .sorted(Comparator.comparing(Exercise::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    @Transactional
    public Exercise approveExercise(Long exerciseId, Long userId, boolean isAdmin) {
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy bài tập."));
        boolean mine = userId != null && userId.equals(exercise.getCreatedBy());
        if (!isAdmin && !mine) {
            throw new SecurityException("Bạn chỉ có thể duyệt bài tập do chính mình tạo.");
        }
        long questionCount = questionRepository.findByExerciseId(exerciseId).size();
        if (questionCount == 0) {
            throw new IllegalStateException("Bài tập chưa có câu hỏi, không thể duyệt.");
        }
        exercise.setActive(true);
        return exerciseRepository.save(exercise);
    }

    // ─── Student Submissions ──────────────────────────────────────────────────

    public List<Map<String, Object>> getStudentSubmissions(Long exerciseId) {
        List<ExerciseSubmission> submissions = submissionRepository
                .findByExerciseIdOrderBySubmittedAtDesc(exerciseId);

        Map<Long, String> userNames = new HashMap<>();
        List<Map<String, Object>> result = new ArrayList<>();
        for (ExerciseSubmission s : submissions) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", s.getId());
            item.put("userId", s.getUserId());
            item.put("studentName", userNames.computeIfAbsent(s.getUserId(), uid ->
                    userRepository.findById(uid)
                            .map(u -> u.getFullName() != null ? u.getFullName() : u.getUsername())
                            .orElse("Học viên #" + uid)));
            item.put("exerciseId", s.getExerciseId());
            item.put("questionId", s.getQuestionId());
            item.put("questionType", s.getQuestionType());
            item.put("userAnswer", s.getUserAnswer() != null ? s.getUserAnswer() : s.getUserEssayAnswer());
            item.put("correctAnswer", s.getCorrectAnswer());
            item.put("correct", s.isCorrect());
            item.put("aiScore", s.getAiScore());
            item.put("aiFeedback", s.getAiFeedback());
            item.put("pointsEarned", s.getPointsEarned());
            item.put("maxPoints", s.getMaxPoints());
            item.put("submittedAt", s.getSubmittedAt());
            result.add(item);
        }
        return result;
    }

    public List<Map<String, Object>> getPendingApprovals(Long teacherId) {
        List<Exercise> exercises = exerciseRepository.findAll().stream()
                .filter(e -> !e.isActive() && e.getCreatedBy() != null && e.getCreatedBy().equals(teacherId))
                .toList();

        return exercises.stream().map(e -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", e.getId());
            map.put("title", e.getTitle());
            map.put("type", e.getType() != null ? e.getType().name() : null);
            map.put("level", e.getLevel() != null ? e.getLevel().name() : null);
            map.put("topic", e.getTopic());
            map.put("questionCount", questionRepository.findByExerciseId(e.getId()).size());
            map.put("active", e.isActive());
            map.put("createdAt", e.getCreatedAt() != null ? e.getCreatedAt().toString() : null);
            return map;
        }).toList();
    }

    @Transactional
    public boolean approveContent(Long contentId, boolean approved) {
        return exerciseRepository.findById(contentId).map(e -> {
            e.setActive(approved);
            exerciseRepository.save(e);
            return true;
        }).orElse(false);
    }
}
