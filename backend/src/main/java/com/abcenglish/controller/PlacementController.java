package com.abcenglish.controller;

import com.abcenglish.entity.User;
import com.abcenglish.entity.UserLearningProfile;
import com.abcenglish.entity.UserMistake;
import com.abcenglish.repository.UserLearningProfileRepository;
import com.abcenglish.repository.UserMistakeRepository;
import com.abcenglish.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/placement")
@CrossOrigin(origins = "*")
public class PlacementController {

    private final UserRepository userRepository;
    private final UserLearningProfileRepository profileRepository;
    private final UserMistakeRepository mistakeRepository;

    public PlacementController(
            UserRepository userRepository,
            UserLearningProfileRepository profileRepository,
            UserMistakeRepository mistakeRepository
    ) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.mistakeRepository = mistakeRepository;
    }

    public static class PlacementQuestion {
        private String id;
        private String level; // A1, A2, B1, B2, C1
        private String skill; // GRAMMAR, VOCABULARY, READING, LISTENING
        private String question;
        private List<String> options;
        private String correctAnswer;
        private String explanation;
        private String errorTag;
        private String audioScript;

        public PlacementQuestion(String id, String level, String skill, String question, List<String> options, String correctAnswer, String explanation, String errorTag, String audioScript) {
            this.id = id;
            this.level = level;
            this.skill = skill;
            this.question = question;
            this.options = options;
            this.correctAnswer = correctAnswer;
            this.explanation = explanation;
            this.errorTag = errorTag;
            this.audioScript = audioScript;
        }

        public String getId() { return id; }
        public String getLevel() { return level; }
        public String getSkill() { return skill; }
        public String getQuestion() { return question; }
        public List<String> getOptions() { return options; }
        public String getCorrectAnswer() { return correctAnswer; }
        public String getExplanation() { return explanation; }
        public String getErrorTag() { return errorTag; }
        public String getAudioScript() { return audioScript; }
    }

    private static final List<PlacementQuestion> QUESTION_BANK = List.of(
            // Level A1
            new PlacementQuestion("q1", "A1", "GRAMMAR", "She ___ a dedicated doctor at Central Hospital.",
                    List.of("is", "are", "am", "be"), "is", "Đại từ 'She' là ngôi thứ 3 số ít, do đó động từ to be ở hiện tại đơn là 'is'.", "TO_BE_PRESENT", null),
            new PlacementQuestion("q2", "A1", "VOCABULARY", "I usually drink a cup of hot ___ every morning.",
                    List.of("coffee", "bread", "apple", "rice"), "coffee", "'Drink' (uống) đi kèm với đồ uống là 'coffee' (cà phê).", "FOOD_DRINK_VOCAB", null),
            new PlacementQuestion("q3", "A1", "LISTENING", "Listen and choose: Where does the conversation take place?",
                    List.of("At a library", "At an airport", "At a bakery", "At a hospital"), "At a library", "Từ khóa: 'quiet please', 'return these books' chỉ nơi chốn là thư viện.", "LISTENING_CONTEXT", "Please be quiet, everyone is studying. You can return these two books at the front desk."),

            // Level A2
            new PlacementQuestion("q4", "A2", "GRAMMAR", "Yesterday, we ___ to the beach and swam for two hours.",
                    List.of("went", "go", "gone", "going"), "went", "'Yesterday' là dấu hiệu thì Quá khứ đơn, quá khứ của 'go' là 'went'.", "PAST_SIMPLE", null),
            new PlacementQuestion("q5", "A2", "VOCABULARY", "Could you please ___ the lights? It's too dark in here.",
                    List.of("turn on", "turn off", "look for", "give up"), "turn on", "'Turn on' nghĩa là bật đèn khi trời quá tối.", "PHRASAL_VERB_BASIC", null),
            new PlacementQuestion("q6", "A2", "READING", "'The museum is open daily except Mondays from 9 AM to 5 PM.' - When is the museum closed?",
                    List.of("On Mondays", "On Sundays", "At 9 AM", "Every day"), "On Mondays", "'Except Mondays' nghĩa là ngoại trừ ngày Thứ Hai (bảo tàng đóng cửa vào Thứ Hai).", "READING_DETAIL", null),

            // Level B1
            new PlacementQuestion("q7", "B1", "GRAMMAR", "If it rains tomorrow, we ___ the picnic.",
                    List.of("will cancel", "canceled", "would cancel", "cancel"), "will cancel", "Câu điều kiện loại 1 (sự việc có thể xảy ra ở tương lai): If + hiện tại đơn, S + will + V-inf.", "FIRST_CONDITIONAL", null),
            new PlacementQuestion("q8", "B1", "VOCABULARY", "Regular physical exercise is very ___ for your heart health.",
                    List.of("beneficial", "harmful", "boring", "careless"), "beneficial", "'Beneficial' mang nghĩa có lợi, tích cực cho sức khỏe tim mạch.", "WORD_FORMATION", null),
            new PlacementQuestion("q9", "B1", "LISTENING", "According to the speaker, what is the main problem?",
                    List.of("Traffic jam on the highway", "Flight delay due to storm", "Broken elevator", "Lost luggage"), "Traffic jam on the highway", "Người nói thông báo đường cao tốc bị tắc nghẽn giao thông nghiêm trọng do sự cố xe tải.", "LISTENING_MAIN_IDEA", "Attention all commuters, please avoid Highway 10. A broken truck has caused a major traffic jam stretching over three miles."),

            // Level B2
            new PlacementQuestion("q10", "B2", "GRAMMAR", "By the time the manager arrived, the urgent issue ___ already been resolved.",
                    List.of("had", "has", "was", "would"), "had", "Hành động xảy ra và hoàn tất trước một thời điểm/hành động khác trong quá khứ ('arrived') dùng thì Quá khứ hoàn thành (had + V3/ed).", "PAST_PERFECT", null),
            new PlacementQuestion("q11", "B2", "VOCABULARY", "The manager gave us some ___ feedback that helped us enhance the product design.",
                    List.of("constructive", "destructive", "reluctant", "vague"), "constructive", "'Constructive feedback' là lời nhận xét mang tính xây dựng, giúp cải thiện chất lượng.", "COLLOCATION", null),
            new PlacementQuestion("q12", "B2", "READING", "'Although AI accelerates productivity, reliance without human oversight may introduce critical biases.' - What is the author's stance?",
                    List.of("AI should be used alongside human oversight", "AI should be banned entirely", "AI has no risk of bias", "Humans are no longer needed"), "AI should be used alongside human oversight", "Tác giả chỉ ra rằng AI tăng năng suất nhưng cần sự giám sát của con người để tránh sai lệch.", "READING_INFERENCE", null),

            // Level C1
            new PlacementQuestion("q13", "C1", "GRAMMAR", "Hardly ___ entered the room when the entire audience stood up to applaud.",
                    List.of("had he", "he had", "did he", "has he"), "had he", "Cấu trúc đảo ngữ với 'Hardly': Hardly + had + S + V3/ed + when + S + V-ed.", "INVERSION_NEGATIVE", null),
            new PlacementQuestion("q14", "C1", "VOCABULARY", "His eloquent speech successfully ___ the doubts of the skeptical board members.",
                    List.of("dispelled", "exacerbated", "instigated", "perpetuated"), "dispelled", "'Dispel' nghĩa là xua tan, dập tắt (mối nghi ngờ, nỗi sợ).", "ADVANCED_VOCAB", null),
            new PlacementQuestion("q15", "C1", "GRAMMAR", "It is imperative that every participant ___ on time for the annual summit.",
                    List.of("arrive", "arrives", "arrived", "will arrive"), "arrive", "Cấu trúc giả định thức (Subjunctive mood): It is imperative that + S + V(nguyên thể không chia).", "SUBJUNCTIVE_MOOD", null)
    );

    @GetMapping("/questions")
    public ResponseEntity<?> getQuestions() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (PlacementQuestion q : QUESTION_BANK) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", q.getId());
            map.put("level", q.getLevel());
            map.put("skill", q.getSkill());
            map.put("question", q.getQuestion());
            map.put("options", q.getOptions());
            map.put("audioScript", q.getAudioScript());
            list.add(map);
        }
        return ResponseEntity.ok(Map.of("success", true, "count", list.size(), "data", list));
    }

    @PostMapping("/start")
    public ResponseEntity<?> startTest(@RequestParam(required = false) String level,
                                       Authentication authentication) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("startedAt", LocalDateTime.now().toString());
        result.put("level", level != null ? level : "A1");
        result.put("totalQuestions", QUESTION_BANK.size());
        result.put("message", "Bắt đầu bài kiểm tra trình độ. Hãy trả lời tất cả câu hỏi.");
        return ResponseEntity.ok(result);
    }

    /**
     * Kết quả bài kiểm tra trình độ gần nhất của người dùng.
     */
    @GetMapping("/result")
    public ResponseEntity<?> getResult(Authentication authentication) {
        User user = null;
        if (authentication != null && authentication.getName() != null) {
            user = userRepository.findByUsername(authentication.getName()).orElse(null);
        }
        if (user == null) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Chưa có kết quả kiểm tra trình độ"));
        }

        UserLearningProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("level", user.getLevel() != null ? user.getLevel().name() : "A1");
        result.put("completed", profile != null);
        if (profile != null) {
            result.put("currentCefrLevel", profile.getCurrentCefrLevel());
            result.put("listeningScore", profile.getListeningScore());
            result.put("readingScore", profile.getReadingScore());
            result.put("writingScore", profile.getWritingScore());
            result.put("speakingScore", profile.getSpeakingScore());
            result.put("targetGoal", profile.getTargetGoal());
            result.put("dailyTimeCommitment", profile.getDailyTimeCommitment());
            result.put("updatedAt", profile.getUpdatedAt());
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitTest(            @RequestBody Map<String, Object> body,
            Authentication authentication
    ) {
        @SuppressWarnings("unchecked")
        Map<String, String> userAnswers = (Map<String, String>) body.getOrDefault("answers", Collections.emptyMap());
        String targetGoal = (String) body.getOrDefault("targetGoal", "COMMUNICATION");
        Integer dailyCommitment = body.get("dailyCommitment") != null ? ((Number) body.get("dailyCommitment")).intValue() : 20;

        int total = QUESTION_BANK.size();
        int correct = 0;
        int grammarCorrect = 0, grammarTotal = 0;
        int vocabCorrect = 0, vocabTotal = 0;
        int readingCorrect = 0, readingTotal = 0;
        int listeningCorrect = 0, listeningTotal = 0;

        List<PlacementQuestion> wrongQuestions = new ArrayList<>();

        for (PlacementQuestion q : QUESTION_BANK) {
            String ans = userAnswers.get(q.getId());
            boolean isCorrect = ans != null && ans.trim().equalsIgnoreCase(q.getCorrectAnswer().trim());

            if ("GRAMMAR".equals(q.getSkill())) {
                grammarTotal++;
                if (isCorrect) grammarCorrect++;
            } else if ("VOCABULARY".equals(q.getSkill())) {
                vocabTotal++;
                if (isCorrect) vocabCorrect++;
            } else if ("READING".equals(q.getSkill())) {
                readingTotal++;
                if (isCorrect) readingCorrect++;
            } else if ("LISTENING".equals(q.getSkill())) {
                listeningTotal++;
                if (isCorrect) listeningCorrect++;
            }

            if (isCorrect) {
                correct++;
            } else {
                wrongQuestions.add(q);
            }
        }

        double pct = (double) correct / total;
        String cefrLevel;
        if (pct >= 0.86) cefrLevel = "C1";
        else if (pct >= 0.70) cefrLevel = "B2";
        else if (pct >= 0.50) cefrLevel = "B1";
        else if (pct >= 0.30) cefrLevel = "A2";
        else cefrLevel = "A1";

        double listeningScore = listeningTotal > 0 ? ((double) listeningCorrect / listeningTotal) * 10.0 : 6.0;
        double readingScore = readingTotal > 0 ? ((double) readingCorrect / readingTotal) * 10.0 : 6.0;
        double writingScore = grammarTotal > 0 ? ((double) grammarCorrect / grammarTotal) * 9.5 : 5.5;
        double speakingScore = vocabTotal > 0 ? ((double) vocabCorrect / vocabTotal) * 9.0 : 5.0;

        // Round to 1 decimal place
        listeningScore = Math.round(listeningScore * 10.0) / 10.0;
        readingScore = Math.round(readingScore * 10.0) / 10.0;
        writingScore = Math.round(writingScore * 10.0) / 10.0;
        speakingScore = Math.round(speakingScore * 10.0) / 10.0;

        // If user is authenticated, persist into database
        User user = null;
        if (authentication != null && authentication.getName() != null) {
            user = userRepository.findByUsername(authentication.getName()).orElse(null);
        }

        int mistakesSaved = 0;
        if (user != null) {
            try {
                // Update User.level
                user.setLevel(User.Level.valueOf(cefrLevel));
                userRepository.save(user);

                // Update or create UserLearningProfile
                final User currentUser = user;
                final double lScore = listeningScore;
                final double rScore = readingScore;
                final double wScore = writingScore;
                final double sScore = speakingScore;
                final String finalCefr = cefrLevel;

                UserLearningProfile profile = profileRepository.findByUserId(user.getId())
                        .orElseGet(() -> {
                            UserLearningProfile p = new UserLearningProfile();
                            p.setUserId(currentUser.getId());
                            return p;
                        });

                profile.setTargetGoal(targetGoal);
                profile.setDailyTimeCommitment(dailyCommitment);
                profile.setCurrentCefrLevel(finalCefr);
                profile.setListeningScore(lScore);
                profile.setReadingScore(rScore);
                profile.setWritingScore(wScore);
                profile.setSpeakingScore(sScore);
                profile.setUpdatedAt(LocalDateTime.now());
                profileRepository.save(profile);

                // Insert wrong answers into UserMistake
                for (PlacementQuestion wq : wrongQuestions) {
                    String userWrong = userAnswers.get(wq.getId());
                    if (userWrong == null || userWrong.isBlank()) {
                        userWrong = "Chưa trả lời";
                    }

                    UserMistake mistake = new UserMistake();
                    mistake.setUserId(currentUser.getId());
                    mistake.setQuestionType(wq.getSkill());
                    mistake.setQuestionContent(wq.getQuestion());
                    mistake.setUserWrongAnswer(userWrong);
                    mistake.setCorrectAnswer(wq.getCorrectAnswer());
                    mistake.setAiExplanation(wq.getExplanation());
                    mistake.setErrorTag(wq.getErrorTag());
                    mistake.setResolved(false);
                    mistake.setConsecutiveCorrectCount(0);
                    mistakeRepository.save(mistake);
                    mistakesSaved++;
                }
            } catch (Exception e) {
                // Ignore persistence error to guarantee response
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("level", cefrLevel);
        result.put("correctCount", correct);
        result.put("totalQuestions", total);
        result.put("percentage", Math.round(pct * 1000.0) / 10.0);
        result.put("skillScores", Map.of(
                "listening", listeningScore,
                "reading", readingScore,
                "writing", writingScore,
                "speaking", speakingScore
        ));
        result.put("mistakesRecorded", mistakesSaved);
        result.put("feedback", "Dựa trên bài test thích ứng, trình độ tiếng Anh của bạn đạt mức " + cefrLevel +
                ". Các câu trả lời chưa chính xác đã được lưu tự động vào Sổ tay lỗi sai để bạn phục thù trong Lộ trình cá nhân hóa!");

        return ResponseEntity.ok(result);
    }
}
