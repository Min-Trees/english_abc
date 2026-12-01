package com.abcenglish.service;

import com.abcenglish.entity.SavedWord;
import com.abcenglish.entity.User;
import com.abcenglish.entity.UserLearningProfile;
import com.abcenglish.entity.UserMistake;
import com.abcenglish.repository.SavedWordRepository;
import com.abcenglish.repository.UserLearningProfileRepository;
import com.abcenglish.repository.UserMistakeRepository;
import com.abcenglish.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class PersonalizationService {

    private static final Logger log = LoggerFactory.getLogger(PersonalizationService.class);

    private final UserLearningProfileRepository profileRepository;
    private final UserMistakeRepository mistakeRepository;
    private final SavedWordRepository savedWordRepository;
    private final UserRepository userRepository;

    public PersonalizationService(UserLearningProfileRepository profileRepository,
                                  UserMistakeRepository mistakeRepository,
                                  SavedWordRepository savedWordRepository,
                                  UserRepository userRepository) {
        this.profileRepository = profileRepository;
        this.mistakeRepository = mistakeRepository;
        this.savedWordRepository = savedWordRepository;
        this.userRepository = userRepository;
    }

    public UserLearningProfile getOrCreateProfile(Long userId) {
        return profileRepository.findByUserId(userId).orElseGet(() -> {
            UserLearningProfile profile = new UserLearningProfile(userId);
            User user = userRepository.findById(userId).orElse(null);
            if (user != null && user.getLevel() != null) {
                profile.setCurrentCefrLevel(user.getLevel().name());
            }
            return profileRepository.save(profile);
        });
    }

    @Transactional
    public UserLearningProfile updateProfile(Long userId, Map<String, Object> req) {
        UserLearningProfile profile = getOrCreateProfile(userId);
        if (req.containsKey("targetGoal")) {
            profile.setTargetGoal(String.valueOf(req.get("targetGoal")));
        }
        if (req.containsKey("targetScore") && req.get("targetScore") != null) {
            profile.setTargetScore(Double.valueOf(req.get("targetScore").toString()));
        }
        if (req.containsKey("dailyTimeCommitment") && req.get("dailyTimeCommitment") != null) {
            profile.setDailyTimeCommitment(Integer.valueOf(req.get("dailyTimeCommitment").toString()));
        }
        if (req.containsKey("preferredStudyTime")) {
            profile.setPreferredStudyTime(String.valueOf(req.get("preferredStudyTime")));
        }
        return profileRepository.save(profile);
    }

    public Map<String, Object> getDailyPlan(Long userId) {
        UserLearningProfile profile = getOrCreateProfile(userId);
        seedDefaultMistakesIfEmpty(userId);

        long dueFlashcardsCount = 0;
        List<SavedWord> savedWords = savedWordRepository.findByUserIdOrderBySavedAtDesc(userId);
        if (savedWords != null) {
            LocalDate today = LocalDate.now();
            dueFlashcardsCount = savedWords.stream()
                    .filter(w -> !w.isLearned() && (w.getNextReviewDate() == null || !w.getNextReviewDate().isAfter(today)))
                    .count();
        }

        long unresolvedMistakesCount = mistakeRepository.countByUserIdAndResolvedFalse(userId);

        List<Map<String, Object>> tasks = new ArrayList<>();

        // Task 1: SRS Flashcard review
        tasks.add(Map.of(
                "id", "task-srs",
                "title", dueFlashcardsCount > 0 ? "Ôn tập " + dueFlashcardsCount + " từ vựng đến hạn (SRS)" : "Ôn tập 10 từ vựng mục tiêu",
                "description", "Thuật toán lặp lại ngắt quãng SM-2 giúp ghi nhớ từ vựng sâu vào trí nhớ dài hạn.",
                "duration", "5-7 phút",
                "route", "/flashcards",
                "type", "VOCABULARY",
                "completed", false
        ));

        // Task 2: Mistake remediation
        tasks.add(Map.of(
                "id", "task-mistake",
                "title", unresolvedMistakesCount > 0 ? "Sổ tay lỗi sai: Rửa hận " + unresolvedMistakesCount + " câu sai" : "Luyện tập bổ trợ phản xạ phát âm",
                "description", "Khắc phục các bẫy ngữ pháp và từ vựng bạn từng chọn sai trong các bài kiểm tra.",
                "duration", "10 phút",
                "route", "/recommendations",
                "type", "REMEDIATION",
                "completed", false
        ));

        // Task 3: Core skill progress according to target
        tasks.add(Map.of(
                "id", "task-core",
                "title", "Chinh phục 1 bài học chủ đề " + profile.getTargetGoal(),
                "description", "Tiến tới mục tiêu trình độ " + profile.getCurrentCefrLevel() + " (Cam kết " + profile.getDailyTimeCommitment() + " phút/ngày)",
                "duration", profile.getDailyTimeCommitment() + " phút",
                "route", "/learning-path",
                "type", "LESSON",
                "completed", false
        ));

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("profile", profile);
        response.put("tasks", tasks);
        response.put("dueFlashcardsCount", dueFlashcardsCount);
        response.put("unresolvedMistakesCount", unresolvedMistakesCount);
        response.put("aiRecommendation", "Dựa trên hồ sơ của bạn, hôm nay hãy tập trung giải quyết các lỗi sai ngữ pháp còn đọng lại trước khi học bài học mới để tối ưu điểm số.");

        return response;
    }

    public List<UserMistake> getMistakes(Long userId) {
        seedDefaultMistakesIfEmpty(userId);
        return mistakeRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public UserMistake addMistake(Long userId, Map<String, Object> body) {
        UserMistake mistake = new UserMistake();
        mistake.setUserId(userId);
        mistake.setQuestionType((String) body.getOrDefault("questionType", "GRAMMAR"));
        mistake.setQuestionContent((String) body.getOrDefault("questionContent", ""));
        mistake.setUserWrongAnswer((String) body.getOrDefault("userWrongAnswer", ""));
        mistake.setCorrectAnswer((String) body.getOrDefault("correctAnswer", ""));
        mistake.setAiExplanation((String) body.getOrDefault("aiExplanation", "Hãy lưu ý thì của động từ và chủ ngữ số ít."));
        mistake.setErrorTag((String) body.getOrDefault("errorTag", "GENERAL"));
        mistake.setResolved(false);
        return mistakeRepository.save(mistake);
    }

    @Transactional
    public boolean resolveMistake(Long userId, Long mistakeId) {
        Optional<UserMistake> opt = mistakeRepository.findById(mistakeId);
        if (opt.isPresent() && opt.get().getUserId().equals(userId)) {
            UserMistake mistake = opt.get();
            mistake.setConsecutiveCorrectCount(mistake.getConsecutiveCorrectCount() + 1);
            if (mistake.getConsecutiveCorrectCount() >= 1) {
                mistake.setResolved(true);
            }
            mistake.setLastReviewedAt(LocalDateTime.now());
            mistakeRepository.save(mistake);
            return true;
        }
        return false;
    }

    public List<Map<String, Object>> generateMistakeQuiz(Long userId) {
        List<UserMistake> mistakes = mistakeRepository.findByUserIdAndResolvedFalseOrderByCreatedAtDesc(userId);
        if (mistakes.isEmpty()) {
            seedDefaultMistakesIfEmpty(userId);
            mistakes = mistakeRepository.findByUserIdAndResolvedFalseOrderByCreatedAtDesc(userId);
        }

        List<Map<String, Object>> quiz = new ArrayList<>();
        for (UserMistake m : mistakes) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", m.getId());
            item.put("question", m.getQuestionContent());
            item.put("correctAnswer", m.getCorrectAnswer());
            item.put("wrongAnswerHistory", m.getUserWrongAnswer());
            item.put("explanation", m.getAiExplanation());
            item.put("tag", m.getErrorTag());
            quiz.add(item);
        }
        return quiz;
    }

    private void seedDefaultMistakesIfEmpty(Long userId) {
        if (mistakeRepository.countByUserIdAndResolvedFalse(userId) == 0) {
            UserMistake m1 = new UserMistake();
            m1.setUserId(userId);
            m1.setQuestionType("GRAMMAR");
            m1.setQuestionContent("She ______ to the library yesterday afternoon.");
            m1.setUserWrongAnswer("goes");
            m1.setCorrectAnswer("went");
            m1.setAiExplanation("Dấu hiệu nhận biết 'yesterday afternoon' chỉ thời gian trong quá khứ đơn, nên dùng dạng quá khứ 'went' thay vì hiện tại đơn 'goes'.");
            m1.setErrorTag("PAST_SIMPLE");
            m1.setResolved(false);
            mistakeRepository.save(m1);

            UserMistake m2 = new UserMistake();
            m2.setUserId(userId);
            m2.setQuestionType("PREPOSITION");
            m2.setQuestionContent("I am interested ______ learning artificial intelligence.");
            m2.setUserWrongAnswer("on");
            m2.setCorrectAnswer("in");
            m2.setAiExplanation("Cụm tính từ đi với giới từ cố định: 'interested in + V-ing/Noun' (hứng thú với điều gì).");
            m2.setErrorTag("PREPOSITIONS");
            m2.setResolved(false);
            mistakeRepository.save(m2);

            UserMistake m3 = new UserMistake();
            m3.setUserId(userId);
            m3.setQuestionType("VOCABULARY");
            m3.setQuestionContent("The economic crisis had a major ______ on small businesses.");
            m3.setUserWrongAnswer("affect");
            m3.setCorrectAnswer("effect");
            m3.setAiExplanation("'Affect' là động từ (tác động), trong khi 'effect' là danh từ (sự ảnh hưởng). Sau mạo từ 'a' và tính từ 'major' cần dùng danh từ 'effect'.");
            m3.setErrorTag("CONFUSED_WORDS");
            m3.setResolved(false);
            mistakeRepository.save(m3);
        }
    }
}
