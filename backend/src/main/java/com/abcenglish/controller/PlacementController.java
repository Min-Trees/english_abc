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

/**
 * Bài kiểm tra đầu vào (Placement Test) theo định dạng TOEIC:
 *
 *  LISTENING (13 câu)
 *    Part 2 - Question-Response      (6 câu)
 *    Part 3 - Short Conversations    (4 câu)
 *    Part 4 - Short Talks            (3 câu)
 *  READING (27 câu)
 *    Part 5 - Incomplete Sentences  (15 câu)
 *    Part 6 - Text Completion        (4 câu)
 *    Part 7 - Reading Comprehension  (8 câu)
 *
 * Kết quả được quy đổi sang thang điểm TOEIC (10 - 990) và ánh xạ sang CEFR
 * (A1 - C1) để cá nhân hóa lộ trình học.
 */
@RestController
@RequestMapping("/api/placement")
@CrossOrigin(origins = "*")
public class PlacementController {

    private static final int TOTAL_TIME_SECONDS = 30 * 60; // 30 phút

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

    // =========================================================
    //  QUESTION MODEL
    // =========================================================
    public static class PlacementQuestion {
        private final String id;
        private final int part;
        private final String partTitle;
        private final String section;     // LISTENING | READING
        private final String skill;       // LISTENING | GRAMMAR | VOCABULARY | READING
        private final String level;       // A1, A2, B1, B2, C1
        private final String question;
        private final List<String> options;
        private final String correctAnswer;
        private final String explanation;
        private final String errorTag;
        private final String audioScript;
        private final String passage;

        PlacementQuestion(String id, int part, String partTitle, String section, String skill,
                          String level, String question, List<String> options, String correctAnswer,
                          String explanation, String errorTag, String audioScript, String passage) {
            this.id = id;
            this.part = part;
            this.partTitle = partTitle;
            this.section = section;
            this.skill = skill;
            this.level = level;
            this.question = question;
            this.options = options;
            this.correctAnswer = correctAnswer;
            this.explanation = explanation;
            this.errorTag = errorTag;
            this.audioScript = audioScript;
            this.passage = passage;
        }

        public String getId() { return id; }
        public int getPart() { return part; }
        public String getPartTitle() { return partTitle; }
        public String getSection() { return section; }
        public String getSkill() { return skill; }
        public String getLevel() { return level; }
        public String getQuestion() { return question; }
        public List<String> getOptions() { return options; }
        public String getCorrectAnswer() { return correctAnswer; }
        public String getExplanation() { return explanation; }
        public String getErrorTag() { return errorTag; }
        public String getAudioScript() { return audioScript; }
        public String getPassage() { return passage; }
    }

    private static PlacementQuestion listen(String id, int part, String partTitle, String skill, String level,
                                             String question, List<String> options, String correct, String explanation,
                                             String errorTag, String audioScript) {
        return new PlacementQuestion(id, part, partTitle, "LISTENING", skill, level, question, options,
                correct, explanation, errorTag, audioScript, null);
    }

    private static PlacementQuestion read(String id, int part, String partTitle, String skill, String level,
                                           String question, List<String> options, String correct, String explanation,
                                           String errorTag, String passage) {
        return new PlacementQuestion(id, part, partTitle, "READING", skill, level, question, options,
                correct, explanation, errorTag, null, passage);
    }

    // =========================================================
    //  PASSAGES
    // =========================================================
    private static final String PASSAGE_EMAIL =
            "To: All Staff\n" +
            "From: Human Resources\n" +
            "Subject: Office Relocation\n" +
            "Date: March 12\n\n" +
            "Our office will move to the new Riverside Building next month. The relocation will take place " +
            "over the weekend of April 5-6, so please ensure that all personal belongings are packed by " +
            "Friday, April 4. IT staff will disconnect computers at 3 P.M. on that day. The new office offers " +
            "larger meeting rooms, a modern cafeteria, and a fitness center. Free shuttle buses will run " +
            "between the old and new locations during the first two weeks. If you have any questions, " +
            "contact Ms. Linh at extension 204.";

    private static final String PASSAGE_ANNOUNCEMENT =
            "Attention, passengers. Due to scheduled track maintenance, the 7:15 express train to Da Nang " +
            "will depart from platform 3 instead of platform 1. The journey may take approximately 25 minutes " +
            "longer than usual. Passengers holding tickets for the 7:15 service may board any later express " +
            "train at no extra charge. We apologize for the inconvenience and appreciate your patience.";

    private static final String PASSAGE_ARTICLE =
            "A recent survey of 1,200 office workers found that employees who take short breaks every 90 minutes " +
            "report 23 percent higher productivity than those who work without breaks. However, the study also " +
            "warned that breaks longer than 20 minutes can interrupt concentration, particularly for tasks that " +
            "require sustained attention. Researchers therefore recommend brief, regular pauses - ideally " +
            "combined with a change of posture or a walk - rather than long, infrequent ones.";

    private static final String PASSAGE_MEMO =
            "MEMORANDUM\n\n" +
            "To: Sales Department\n" +
            "From: Director of Marketing\n" +
            "Re: Quarterly Campaign\n\n" +
            "The marketing team has completed the draft of the spring campaign. We would appreciate your " +
            "comments no later than Friday. Please note that the budget has been reduced by ten percent " +
            "compared with last year, so we ask the sales team to focus on existing clients rather than " +
            "expanding into new markets.";

    private static final String PASSAGE_AI =
            "Although AI accelerates productivity, reliance without human oversight may introduce critical " +
            "biases into hiring and credit decisions. Organizations therefore need clear review processes " +
            "before automated recommendations are used at scale.";

    // =========================================================
    //  QUESTION BANK - TOEIC-STYLE
    // =========================================================
    private static final List<PlacementQuestion> LISTENING_QUESTIONS = List.of(

            // ---------- PART 2: QUESTION-RESPONSE (Listening) ----------
            listen("p2-1", 2, "Question-Response", "LISTENING", "A1",
                    "Nghe câu hỏi và chọn câu trả lời phù hợp nhất:",
                    List.of("At 9 A.M.", "In the meeting room.", "Yes, I did."), "At 9 A.M.",
                    "Câu hỏi 'When...?' hỏi về thời gian nên đáp án phù hợp là mốc thời gian 'At 9 A.M.'",
                    "LISTENING_TIME", "When does the staff meeting begin?"),
            listen("p2-2", 2, "Question-Response", "LISTENING", "A1",
                    "Nghe câu hỏi và chọn câu trả lời phù hợp nhất:",
                    List.of("No, thank you.", "Yes, it is.", "On the second floor."), "On the second floor.",
                    "Câu hỏi 'Where...?' cần trả lời địa điểm: 'On the second floor.'",
                    "LISTENING_PLACE", "Where is the accounting office located?"),
            listen("p2-3", 2, "Question-Response", "LISTENING", "A2",
                    "Nghe câu hỏi và chọn câu trả lời phù hợp nhất:",
                    List.of("I'd prefer the morning flight.", "It was delicious.", "About three years ago."),
                    "I'd prefer the morning flight.",
                    "Câu hỏi lựa chọn 'Which...' cần trả lời bằng cách chọn một phương án.",
                    "LISTENING_CHOICE", "Which flight would you like to book?"),
            listen("p2-4", 2, "Question-Response", "LISTENING", "A2",
                    "Nghe câu hỏi và chọn câu trả lời phù hợp nhất:",
                    List.of("Yes, the printer is broken.", "No, I haven't seen it yet.", "She works in sales."),
                    "No, I haven't seen it yet.",
                    "Câu hỏi Yes/No với thì hiện tại hoàn thành 'Have you...?' nên đáp án là 'No, I haven't...'",
                    "LISTENING_YESNO", "Have you received the invoice from the supplier?"),
            listen("p2-5", 2, "Question-Response", "LISTENING", "B1",
                    "Nghe câu hỏi và chọn câu trả lời phù hợp nhất:",
                    List.of("In the conference room.", "By Friday, if possible.", "It's a nice design."),
                    "By Friday, if possible.",
                    "'How soon...?' hỏi về thời hạn, nên 'By Friday' là câu trả lời phù hợp.",
                    "LISTENING_DEADLINE", "How soon can you send us the revised proposal?"),
            listen("p2-6", 2, "Question-Response", "LISTENING", "B2",
                    "Nghe câu hỏi và chọn câu trả lời phù hợp nhất:",
                    List.of("The company hired him last year.",
                            "I'm not sure, but I think it was quite positive.",
                            "He is attending a conference."),
                    "I'm not sure, but I think it was quite positive.",
                    "'What was the client's reaction?' hỏi về phản ứng; 'quite positive' là đáp án phù hợp.",
                    "LISTENING_REACTION", "What was the client's reaction to our proposal?"),

            // ---------- PART 3: SHORT CONVERSATIONS (Listening) ----------
            listen("p3-1", 3, "Short Conversations", "LISTENING", "A2",
                    "Nghe đoạn hội thoại và cho biết người phụ nữ muốn làm gì:",
                    List.of("Order a new laptop", "Reschedule a meeting", "Print a report", "Book a flight"),
                    "Reschedule a meeting",
                    "'Can we move the meeting to Thursday?' - người phụ nữ muốn dời lịch họp.",
                    "LISTENING_INTENT",
                    "Man: Hi, this is Peter from the marketing team. Are we still meeting at two today?\n" +
                    "Woman: Actually, something's come up. Can we move the meeting to Thursday instead?"),
            listen("p3-2", 3, "Short Conversations", "LISTENING", "B1",
                    "Nghe đoạn hội thoại và cho biết vấn đề là gì:",
                    List.of("The payment was made twice", "The order arrived damaged",
                            "The invoice was never sent", "The discount was incorrect"),
                    "The order arrived damaged",
                    "'two of the boxes were damaged in transit' - đơn hàng giao bị hư hỏng.",
                    "LISTENING_PROBLEM",
                    "Woman: Hello, I'm calling about order number 5521.\n" +
                    "Man: What seems to be the problem?\n" +
                    "Woman: Two of the boxes were damaged in transit, so we can't use half of the shipment."),
            listen("p3-3", 3, "Short Conversations", "LISTENING", "B1",
                    "Nghe đoạn hội thoại và cho biết người đàn ông sẽ làm gì tiếp theo:",
                    List.of("Call the IT department", "Send an email to the client",
                            "Update the website", "Cancel the appointment"),
                    "Call the IT department",
                    "'I'll call IT right away to get it fixed' - anh ấy sẽ gọi bộ phận IT.",
                    "LISTENING_NEXT_STEP",
                    "Woman: The website keeps crashing whenever people try to check out.\n" +
                    "Man: Really? I'll call IT right away to get it fixed before we lose more customers."),
            listen("p3-4", 3, "Short Conversations", "LISTENING", "B2",
                    "Nghe đoạn hội thoại và cho biết người phụ nữ ám chỉ điều gì:",
                    List.of("The conference was too expensive",
                            "She was impressed by the keynote speaker",
                            "The venue was difficult to find",
                            "Attendance was lower than expected"),
                    "She was impressed by the keynote speaker",
                    "'That keynote was the best part of the whole conference' - cô ấy rất ấn tượng.",
                    "LISTENING_IMPLICATION",
                    "Man: So, what did you think of the annual conference?\n" +
                    "Woman: Honestly, that keynote was the best part of the whole conference. " +
                    "I've already requested the slides to share with our team."),

            // ---------- PART 4: SHORT TALKS (Listening) ----------
            listen("p4-1", 4, "Short Talks", "LISTENING", "A2",
                    "Nghe thông báo và cho biết chuyến tàu 7:15 sẽ khởi hành từ đâu:",
                    List.of("Platform 1", "Platform 3", "Exit B", "Gate 7"), "Platform 3",
                    "Thông báo nêu rõ: 'depart from platform 3 instead of platform 1'.",
                    "LISTENING_DETAIL",
                    "Attention, passengers. Due to scheduled track maintenance, the 7:15 express train " +
                    "to Da Nang will depart from platform 3 instead of platform 1."),
            listen("p4-2", 4, "Short Talks", "LISTENING", "B1",
                    "Nghe thông báo và cho biết nhân viên phải làm gì trước thứ Sáu:",
                    List.of("Pack personal belongings", "Return their security badges",
                            "Sign a new contract", "Attend a farewell party"),
                    "Pack personal belongings",
                    "'please ensure that all personal belongings are packed by Friday, April 4'.",
                    "LISTENING_INSTRUCTION",
                    "To all staff: our office will move to the Riverside Building next month. " +
                    "The relocation will take place over the weekend of April 5-6, so please ensure that " +
                    "all personal belongings are packed by Friday, April 4."),
            listen("p4-3", 4, "Short Talks", "LISTENING", "B2",
                    "Nghe thông báo và cho biết mục đích chính của thông báo là gì:",
                    List.of("To introduce a new product", "To explain a change in office policy",
                            "To announce a delay in construction", "To recruit new employees"),
                    "To announce a delay in construction",
                    "Dự án đường sắt bị chậm 3 tuần do mưa lớn - mục đích là thông báo sự chậm trễ.",
                    "LISTENING_PURPOSE",
                    "Good afternoon, residents. The city's new railway project has been delayed by three " +
                    "weeks due to heavy rain. Construction is now expected to finish in mid-June. We thank " +
                    "you for your patience and ask that you avoid the closed section of Main Street.")
    );

    // ---------- PART 5: INCOMPLETE SENTENCES (Reading) ----------
    private static final List<PlacementQuestion> READING_PART5 = List.of(
            read("p5-1", 5, "Incomplete Sentences", "GRAMMAR", "A1",
                    "She ___ a dedicated doctor at Central Hospital.",
                    List.of("is", "are", "am", "be"), "is",
                    "Đại từ 'She' là ngôi thứ 3 số ít, động từ to be ở hiện tại đơn là 'is'.",
                    "TO_BE_PRESENT", null),
            read("p5-2", 5, "Incomplete Sentences", "VOCABULARY", "A1",
                    "I usually drink a cup of hot ___ every morning.",
                    List.of("coffee", "bread", "apple", "rice"), "coffee",
                    "'Drink' (uống) đi kèm với đồ uống là 'coffee' (cà phê).",
                    "FOOD_DRINK_VOCAB", null),
            read("p5-3", 5, "Incomplete Sentences", "GRAMMAR", "A2",
                    "Yesterday, we ___ to the beach and swam for two hours.",
                    List.of("went", "go", "gone", "going"), "went",
                    "'Yesterday' là dấu hiệu thì Quá khứ đơn; quá khứ của 'go' là 'went'.",
                    "PAST_SIMPLE", null),
            read("p5-4", 5, "Incomplete Sentences", "VOCABULARY", "A2",
                    "Could you please ___ the lights? It's too dark in here.",
                    List.of("turn on", "turn off", "look for", "give up"), "turn on",
                    "'Turn on' nghĩa là bật đèn khi trời quá tối.",
                    "PHRASAL_VERB_BASIC", null),
            read("p5-5", 5, "Incomplete Sentences", "GRAMMAR", "A2",
                    "The employees ___ required to wear ID badges at all times.",
                    List.of("are", "is", "was", "has"), "are",
                    "Chủ ngữ số nhiều 'employees' đi với 'are' ở hiện tại đơn.",
                    "SUBJECT_VERB_AGREEMENT", null),
            read("p5-6", 5, "Incomplete Sentences", "VOCABULARY", "B1",
                    "Regular physical exercise is very ___ for your heart health.",
                    List.of("beneficial", "harmful", "boring", "careless"), "beneficial",
                    "'Beneficial' nghĩa là có lợi, tích cực cho sức khỏe.",
                    "WORD_FORMATION", null),
            read("p5-7", 5, "Incomplete Sentences", "GRAMMAR", "B1",
                    "If it rains tomorrow, we ___ the picnic.",
                    List.of("will cancel", "canceled", "would cancel", "cancel"), "will cancel",
                    "Câu điều kiện loại 1: If + hiện tại đơn, S + will + V-inf.",
                    "FIRST_CONDITIONAL", null),
            read("p5-8", 5, "Incomplete Sentences", "VOCABULARY", "B1",
                    "All applicants must ___ the online form before the deadline.",
                    List.of("submit", "submits", "submitted", "submitting"), "submit",
                    "Sau 'must' dùng động từ nguyên thể: 'must submit'.",
                    "MODAL_BASE_VERB", null),
            read("p5-9", 5, "Incomplete Sentences", "GRAMMAR", "B1",
                    "The report ___ by the finance team last week.",
                    List.of("was prepared", "prepared", "has prepared", "is preparing"), "was prepared",
                    "Câu bị động thì quá khứ đơn: was/were + V3/ed.",
                    "PASSIVE_VOICE", null),
            read("p5-10", 5, "Incomplete Sentences", "VOCABULARY", "B1",
                    "We need to ___ the budget carefully before starting the project.",
                    List.of("estimate", "estimating", "estimated", "estimates"), "estimate",
                    "Sau 'need to' dùng động từ nguyên thể: 'need to estimate'.",
                    "INFINITIVE_FORM", null),
            read("p5-11", 5, "Incomplete Sentences", "GRAMMAR", "B2",
                    "By the time the manager arrived, the urgent issue ___ already been resolved.",
                    List.of("had", "has", "was", "would"), "had",
                    "Hành động hoàn tất trước hành động khác trong quá khứ dùng Quá khứ hoàn thành.",
                    "PAST_PERFECT", null),
            read("p5-12", 5, "Incomplete Sentences", "VOCABULARY", "B2",
                    "The manager gave us some ___ feedback that helped us enhance the product design.",
                    List.of("constructive", "destructive", "reluctant", "vague"), "constructive",
                    "'Constructive feedback' là nhận xét mang tính xây dựng.",
                    "COLLOCATION", null),
            read("p5-13", 5, "Incomplete Sentences", "GRAMMAR", "B2",
                    "The new policy will come into ___ at the beginning of next quarter.",
                    List.of("effect", "affect", "effective", "effectively"), "effect",
                    "Cụm cố định 'come into effect' nghĩa là có hiệu lực.",
                    "FIXED_PHRASE", null),
            read("p5-14", 5, "Incomplete Sentences", "GRAMMAR", "C1",
                    "Hardly ___ entered the room when the entire audience stood up to applaud.",
                    List.of("had he", "he had", "did he", "has he"), "had he",
                    "Đảo ngữ với 'Hardly': Hardly + had + S + V3/ed + when + S + V-ed.",
                    "INVERSION_NEGATIVE", null),
            read("p5-15", 5, "Incomplete Sentences", "VOCABULARY", "C1",
                    "His eloquent speech successfully ___ the doubts of the skeptical board members.",
                    List.of("dispelled", "exacerbated", "instigated", "perpetuated"), "dispelled",
                    "'Dispel' nghĩa là xua tan, dập tắt (mối nghi ngờ, nỗi sợ).",
                    "ADVANCED_VOCAB", null)
    );

    // ---------- PART 6: TEXT COMPLETION (Reading) ----------
    private static final List<PlacementQuestion> READING_PART6 = List.of(
            read("p6-1", 6, "Text Completion", "GRAMMAR", "B1",
                    "Chọn từ thích hợp nhất để điền vào chỗ trống trong email:",
                    List.of("move", "moves", "moved", "moving"), "move",
                    "Sau 'will' dùng động từ nguyên thể: 'will move'. (Chỗ trống: 'Our office will ___ to the new Riverside Building next month.')",
                    "FUTURE_FORM", PASSAGE_EMAIL),
            read("p6-2", 6, "Text Completion", "GRAMMAR", "B2",
                    "Chọn đại từ quan hệ phù hợp nhất để điền vào câu 'a fitness center ___ staff can use after work':",
                    List.of("which", "who", "whose", "where"), "which",
                    "Thay thế cho danh từ chỉ vật 'a fitness center' dùng 'which'.",
                    "RELATIVE_PRONOUN", PASSAGE_EMAIL),
            read("p6-3", 6, "Text Completion", "GRAMMAR", "B2",
                    "Chọn giới từ phù hợp nhất cho câu 'shuttle buses will run ___ the old and new locations':",
                    List.of("between", "among", "within", "beside"), "between",
                    "'between' dùng cho hai địa điểm cụ thể.",
                    "PREPOSITION_PAIR", PASSAGE_EMAIL),
            read("p6-4", 6, "Text Completion", "VOCABULARY", "B2",
                    "Chọn câu kết phù hợp nhất về mặt ngữ nghĩa cho email:",
                    List.of("If you have any questions, contact Ms. Linh at extension 204.",
                            "The cafeteria will close permanently tomorrow.",
                            "Please bring your own computer to work from now on.",
                            "All staff must work overtime this weekend."),
                    "If you have any questions, contact Ms. Linh at extension 204.",
                    "Đây là câu kết tự nhiên, phù hợp ngữ cảnh thông báo nội bộ về chuyển văn phòng.",
                    "TEXT_COHERENCE", PASSAGE_EMAIL)
    );

    // ---------- PART 7: READING COMPREHENSION (Reading) ----------
    private static final List<PlacementQuestion> READING_PART7 = List.of(
            read("p7-1", 7, "Reading Comprehension", "READING", "A2",
                    "Theo thông báo, chuyến tàu 7:15 sẽ khởi hành từ ga nào?",
                    List.of("Platform 1", "Platform 3", "Platform 7", "Gate B"), "Platform 3",
                    "Thông báo nêu rõ: 'will depart from platform 3 instead of platform 1'.",
                    "READING_DETAIL", PASSAGE_ANNOUNCEMENT),
            read("p7-2", 7, "Reading Comprehension", "READING", "B1",
                    "Hành khách có vé chuyến 7:15 có thể làm gì?",
                    List.of("Yêu cầu hoàn tiền toàn bộ",
                            "Lên bất kỳ chuyến express muộn hơn mà không mất thêm phí",
                            "Đổi sang chuyến bay",
                            "Đi qua cổng ưu tiên"),
                    "Lên bất kỳ chuyến express muộn hơn mà không mất thêm phí",
                    "'may board any later express train at no extra charge'.",
                    "READING_DETAIL", PASSAGE_ANNOUNCEMENT),
            read("p7-3", 7, "Reading Comprehension", "READING", "B1",
                    "Nghiên cứu phát hiện điều gì về những nhân viên nghỉ ngắn định kỳ?",
                    List.of("Họ làm việc ít giờ hơn",
                            "Năng suất của họ cao hơn 23%",
                            "Họ thường xuyên bị ốm",
                            "Họ thích làm việc một mình"),
                    "Năng suất của họ cao hơn 23%",
                    "'report 23 percent higher productivity'.",
                    "READING_DETAIL", PASSAGE_ARTICLE),
            read("p7-4", 7, "Reading Comprehension", "READING", "B2",
                    "Các nhà nghiên cứu khuyến nghị điều gì?",
                    List.of("Nghỉ dài vài lần mỗi tuần",
                            "Nghỉ ngắn, định kỳ kết hợp thay đổi tư thế hoặc đi bộ",
                            "Không nghỉ trong giờ làm",
                            "Chỉ nghỉ sau bữa trưa"),
                    "Nghỉ ngắn, định kỳ kết hợp thay đổi tư thế hoặc đi bộ",
                    "'recommend brief, regular pauses - ideally combined with a change of posture or a walk'.",
                    "READING_RECOMMEND", PASSAGE_ARTICLE),
            read("p7-5", 7, "Reading Comprehension", "READING", "B2",
                    "Theo bài viết, điều gì có thể làm gián đoạn sự tập trung?",
                    List.of("Nghỉ ngắn 5 phút",
                            "Nghỉ dài hơn 20 phút",
                            "Làm việc liên tục 90 phút",
                            "Đi bộ trong giờ nghỉ"),
                    "Nghỉ dài hơn 20 phút",
                    "'breaks longer than 20 minutes can interrupt concentration'.",
                    "READING_INFERENCE", PASSAGE_ARTICLE),
            read("p7-6", 7, "Reading Comprehension", "READING", "B1",
                    "Phòng Marketing yêu cầu phòng Kinh doanh làm gì?",
                    List.of("Gửi góp ý trước thứ Sáu",
                            "Tăng ngân sách tiếp thị",
                            "Mở rộng sang thị trường mới",
                            "Tổ chức một sự kiện ra mắt"),
                    "Gửi góp ý trước thứ Sáu",
                    "'We would appreciate your comments no later than Friday'.",
                    "READING_INSTRUCTION", PASSAGE_MEMO),
            read("p7-7", 7, "Reading Comprehension", "READING", "B2",
                    "Tại sao phòng Kinh doanh được yêu cầu tập trung vào khách hàng hiện tại?",
                    List.of("Vì ngân sách đã bị giảm 10%",
                            "Vì các đối thủ đã rời thị trường",
                            "Vì nhân viên kinh doanh mới được tuyển",
                            "Vì chiến dịch mùa hè bị hủy"),
                    "Vì ngân sách đã bị giảm 10%",
                    "'the budget has been reduced by ten percent'.",
                    "READING_CAUSE", PASSAGE_MEMO),
            read("p7-8", 7, "Reading Comprehension", "READING", "C1",
                    "Thái độ của tác giả đối với AI trong đoạn văn là gì?",
                    List.of("Phản đối hoàn toàn việc sử dụng AI",
                            "Cho rằng AI không có rủi ro thiên lệch",
                            "Ủng hộ AI nhưng phải có con người giám sát",
                            "Tin rằng con người không còn cần thiết"),
                    "Ủng hộ AI nhưng phải có con người giám sát",
                    "'reliance without human oversight may introduce critical biases' - cần con người giám sát.",
                    "READING_INFERENCE", PASSAGE_AI)
    );

    // =========================================================
    //  GOM ĐỀ THI
    // =========================================================
    private static final List<PlacementQuestion> QUESTION_BANK = new ArrayList<>();

    static {
        QUESTION_BANK.addAll(LISTENING_QUESTIONS);
        QUESTION_BANK.addAll(READING_PART5);
        QUESTION_BANK.addAll(READING_PART6);
        QUESTION_BANK.addAll(READING_PART7);
    }

    // =========================================================
    //  ENDPOINTS
    // =========================================================

    /**
     * Trả về cấu trúc đề thi (các part, số câu, thời gian) + danh sách câu hỏi.
     * KHÔNG trả về đáp án đúng.
     */
    @GetMapping("/questions")
    public ResponseEntity<?> getQuestions() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (PlacementQuestion q : QUESTION_BANK) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", q.getId());
            map.put("part", q.getPart());
            map.put("partTitle", q.getPartTitle());
            map.put("section", q.getSection());
            map.put("skill", q.getSkill());
            map.put("level", q.getLevel());
            map.put("question", q.getQuestion());
            map.put("options", q.getOptions());
            map.put("audioScript", q.getAudioScript());
            map.put("passage", q.getPassage());
            list.add(map);
        }

        List<Map<String, Object>> parts = new ArrayList<>();
        for (int part : new int[]{2, 3, 4, 5, 6, 7}) {
            long count = QUESTION_BANK.stream().filter(q -> q.getPart() == part).count();
            String section = part <= 4 ? "LISTENING" : "READING";
            String title = switch (part) {
                case 2 -> "Part 2 - Question-Response";
                case 3 -> "Part 3 - Short Conversations";
                case 4 -> "Part 4 - Short Talks";
                case 5 -> "Part 5 - Incomplete Sentences";
                case 6 -> "Part 6 - Text Completion";
                default -> "Part 7 - Reading Comprehension";
            };
            parts.add(Map.of("part", part, "title", title, "section", section, "questionCount", count));
        }

        long listeningCount = QUESTION_BANK.stream().filter(q -> "LISTENING".equals(q.getSection())).count();
        long readingCount = QUESTION_BANK.size() - listeningCount;

        Map<String, Object> exam = new LinkedHashMap<>();
        exam.put("title", "ABC English Placement Test (TOEIC format)");
        exam.put("totalQuestions", QUESTION_BANK.size());
        exam.put("timeLimitSeconds", TOTAL_TIME_SECONDS);
        exam.put("listeningCount", listeningCount);
        exam.put("readingCount", readingCount);
        exam.put("parts", parts);
        exam.put("scoreScale", "10 - 990 (TOEIC)");

        return ResponseEntity.ok(Map.of(
                "success", true,
                "exam", exam,
                "count", list.size(),
                "data", list
        ));
    }

    @PostMapping("/start")
    public ResponseEntity<?> startTest(@RequestParam(required = false) String level,
                                       Authentication authentication) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("startedAt", LocalDateTime.now().toString());
        result.put("level", level != null ? level : "A1");
        result.put("totalQuestions", QUESTION_BANK.size());
        result.put("timeLimitSeconds", TOTAL_TIME_SECONDS);
        result.put("message", "Bắt đầu bài kiểm tra đầu vào. Bạn có " + (TOTAL_TIME_SECONDS / 60)
                + " phút để hoàn thành " + QUESTION_BANK.size() + " câu hỏi.");
        return ResponseEntity.ok(result);
    }

    /** Kết quả bài kiểm tra trình độ gần nhất của người dùng. */
    @GetMapping("/result")
    public ResponseEntity<?> getResult(Authentication authentication) {
        User user = resolveUser(authentication);
        if (user == null) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Chưa đăng nhập"));
        }

        UserLearningProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("level", user.getLevel() != null ? user.getLevel().name() : "A1");
        result.put("completed", profile != null && Boolean.TRUE.equals(profile.getPlacementCompleted()));
        if (profile != null) {
            result.put("currentCefrLevel", profile.getCurrentCefrLevel());
            result.put("listeningScore", profile.getListeningScore());
            result.put("readingScore", profile.getReadingScore());
            result.put("writingScore", profile.getWritingScore());
            result.put("speakingScore", profile.getSpeakingScore());
            result.put("targetGoal", profile.getTargetGoal());
            result.put("targetLevel", profile.getTargetLevel());
            result.put("selfAssessedLevel", profile.getSelfAssessedLevel());
            result.put("dailyTimeCommitment", profile.getDailyTimeCommitment());
            result.put("placementScore", profile.getPlacementScore());
            result.put("placementListeningScore", profile.getPlacementListeningScore());
            result.put("placementReadingScore", profile.getPlacementReadingScore());
            result.put("interests", profile.getInterests());
            result.put("updatedAt", profile.getUpdatedAt());
        }
        return ResponseEntity.ok(result);
    }

    /**
     * Nộp bài. Chấm điểm theo thang TOEIC (10-990), ánh xạ CEFR,
     * lưu kết quả vào profile + sổ tay lỗi sai.
     */
    @PostMapping("/submit")
    public ResponseEntity<?> submitTest(@RequestBody Map<String, Object> body,
                                        Authentication authentication) {
        @SuppressWarnings("unchecked")
        Map<String, String> userAnswers = (Map<String, String>) body.getOrDefault("answers", Collections.emptyMap());
        String targetGoal = body.get("targetGoal") != null ? body.get("targetGoal").toString() : null;
        Integer dailyCommitment = body.get("dailyCommitment") != null
                ? ((Number) body.get("dailyCommitment")).intValue() : null;

        int total = QUESTION_BANK.size();
        int correct = 0;
        int listeningCorrect = 0, listeningTotal = 0;
        int readingCorrect = 0, readingTotal = 0;
        int grammarCorrect = 0, grammarTotal = 0;
        int vocabCorrect = 0, vocabTotal = 0;
        int comprehensionCorrect = 0, comprehensionTotal = 0;

        List<PlacementQuestion> wrongQuestions = new ArrayList<>();

        for (PlacementQuestion q : QUESTION_BANK) {
            String ans = userAnswers.get(q.getId());
            boolean isCorrect = ans != null && ans.trim().equalsIgnoreCase(q.getCorrectAnswer().trim());

            if ("LISTENING".equals(q.getSection())) {
                listeningTotal++;
                if (isCorrect) listeningCorrect++;
            } else {
                readingTotal++;
                if (isCorrect) readingCorrect++;
            }
            if ("GRAMMAR".equals(q.getSkill())) {
                grammarTotal++;
                if (isCorrect) grammarCorrect++;
            } else if ("VOCABULARY".equals(q.getSkill())) {
                vocabTotal++;
                if (isCorrect) vocabCorrect++;
            } else if ("READING".equals(q.getSkill())) {
                comprehensionTotal++;
                if (isCorrect) comprehensionCorrect++;
            }

            if (isCorrect) correct++;
            else wrongQuestions.add(q);
        }

        // --- Thang điểm TOEIC: mỗi phần 5..495 ---
        int listeningScaled = scaleSection(listeningCorrect, listeningTotal);
        int readingScaled = scaleSection(readingCorrect, readingTotal);
        int toeicTotal = listeningScaled + readingScaled;

        String cefrLevel = toeicToCefr(toeicTotal);
        double pct = total > 0 ? (double) correct / total : 0;

        // Điểm 0-10 cho 4 kỹ năng (ước lượng từ bài test)
        double listeningScore = round1(listeningScaled / 49.5);
        double readingScore = round1(readingScaled / 49.5);
        double writingScore = grammarTotal > 0 ? round1(((double) grammarCorrect / grammarTotal) * 9.5) : 5.0;
        double speakingScore = vocabTotal > 0 ? round1(((double) vocabCorrect / vocabTotal) * 9.0) : 5.0;

        // --- Lưu DB ---
        User user = resolveUser(authentication);
        int mistakesSaved = 0;

        if (user != null) {
            try {
                user.setLevel(User.Level.valueOf(cefrLevel));
                userRepository.save(user);

                final User currentUser = user;
                UserLearningProfile profile = profileRepository.findByUserId(user.getId())
                        .orElseGet(() -> {
                            UserLearningProfile p = new UserLearningProfile();
                            p.setUserId(currentUser.getId());
                            return p;
                        });

                if (targetGoal != null && !targetGoal.isBlank()) profile.setTargetGoal(targetGoal);
                if (dailyCommitment != null) profile.setDailyTimeCommitment(dailyCommitment);

                profile.setCurrentCefrLevel(cefrLevel);
                profile.setListeningScore(listeningScore);
                profile.setReadingScore(readingScore);
                profile.setWritingScore(writingScore);
                profile.setSpeakingScore(speakingScore);
                profile.setPlacementCompleted(true);
                profile.setPlacementScore(toeicTotal);
                profile.setPlacementListeningScore(listeningScaled);
                profile.setPlacementReadingScore(readingScaled);
                profile.setPlacementCompletedAt(LocalDateTime.now());
                profile.setUpdatedAt(LocalDateTime.now());
                profileRepository.save(profile);

                for (PlacementQuestion wq : wrongQuestions) {
                    String userWrong = userAnswers.get(wq.getId());
                    if (userWrong == null || userWrong.isBlank()) userWrong = "Chưa trả lời";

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
            } catch (Exception ignored) {
                // Không chặn kết quả nếu lưu DB lỗi
            }
        }

        // --- Phân tích điểm mạnh / điểm yếu ---
        Map<String, Object> skillBreakdown = new LinkedHashMap<>();
        skillBreakdown.put("listening", Map.of("correct", listeningCorrect, "total", listeningTotal,
                "scaled", listeningScaled, "percent", percent(listeningCorrect, listeningTotal)));
        skillBreakdown.put("reading", Map.of("correct", readingCorrect, "total", readingTotal,
                "scaled", readingScaled, "percent", percent(readingCorrect, readingTotal)));
        skillBreakdown.put("grammar", Map.of("correct", grammarCorrect, "total", grammarTotal,
                "percent", percent(grammarCorrect, grammarTotal)));
        skillBreakdown.put("vocabulary", Map.of("correct", vocabCorrect, "total", vocabTotal,
                "percent", percent(vocabCorrect, vocabTotal)));
        skillBreakdown.put("comprehension", Map.of("correct", comprehensionCorrect, "total", comprehensionTotal,
                "percent", percent(comprehensionCorrect, comprehensionTotal)));

        List<String> strengths = new ArrayList<>();
        List<String> weaknesses = new ArrayList<>();
        classify("Nghe hiểu", listeningCorrect, listeningTotal, strengths, weaknesses);
        classify("Đọc hiểu", readingCorrect, readingTotal, strengths, weaknesses);
        classify("Ngữ pháp", grammarCorrect, grammarTotal, strengths, weaknesses);
        classify("Từ vựng", vocabCorrect, vocabTotal, strengths, weaknesses);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("level", cefrLevel);
        result.put("cefrLevel", cefrLevel);
        result.put("toeicScore", toeicTotal);
        result.put("listeningScaled", listeningScaled);
        result.put("readingScaled", readingScaled);
        result.put("correctCount", correct);
        result.put("totalQuestions", total);
        result.put("percentage", round1(pct * 100));
        result.put("skillScores", Map.of(
                "listening", listeningScore,
                "reading", readingScore,
                "writing", writingScore,
                "speaking", speakingScore
        ));
        result.put("skillBreakdown", skillBreakdown);
        result.put("strengths", strengths);
        result.put("weaknesses", weaknesses);
        result.put("mistakesRecorded", mistakesSaved);
        result.put("levelGuide", levelGuide(cefrLevel));
        result.put("feedback", "Bài test định dạng TOEIC của bạn đạt " + toeicTotal + "/990 điểm, tương đương trình độ "
                + cefrLevel + ". Các câu làm sai đã được lưu vào Sổ tay lỗi sai để ôn tập theo lộ trình cá nhân hóa.");

        return ResponseEntity.ok(result);
    }

    // =========================================================
    //  HELPERS
    // =========================================================
    private User resolveUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) return null;
        return userRepository.findByUsername(authentication.getName()).orElse(null);
    }

    /** Quy đổi số câu đúng -> thang 5-495 (mô phỏng bảng quy đổi TOEIC). */
    private static int scaleSection(int correct, int total) {
        if (total == 0) return 5;
        double ratio = (double) correct / total;
        // Đường cong phi tuyến gần giống bảng quy đổi TOEIC thực tế
        double curved = Math.pow(ratio, 0.85);
        int score = 5 + (int) Math.round(curved * 490);
        return Math.max(5, Math.min(495, score));
    }

    /** Ánh xạ điểm TOEIC -> CEFR. */
    private static String toeicToCefr(int toeic) {
        if (toeic >= 785) return "C1";
        if (toeic >= 605) return "B2";
        if (toeic >= 405) return "B1";
        if (toeic >= 255) return "A2";
        return "A1";
    }

    private static Map<String, Object> levelGuide(String cefr) {
        return switch (cefr) {
            case "C1" -> Map.of("range", "785 - 990", "label", "Advanced", "description",
                    "Bạn có thể làm việc hoàn toàn bằng tiếng Anh: thuyết trình, đàm phán, viết báo cáo chuyên sâu.");
            case "B2" -> Map.of("range", "605 - 780", "label", "Upper Intermediate", "description",
                    "Bạn giao tiếp tự tin trong công việc, hiểu tài liệu chuyên môn và xử lý email phức tạp.");
            case "B1" -> Map.of("range", "405 - 600", "label", "Intermediate", "description",
                    "Bạn xử lý được các tình huống thường ngày, viết email đơn giản và hiểu ý chính khi nghe.");
            case "A2" -> Map.of("range", "255 - 400", "label", "Elementary", "description",
                    "Bạn hiểu câu đơn giản và giao tiếp trong các chủ đề quen thuộc hằng ngày.");
            default -> Map.of("range", "10 - 250", "label", "Beginner", "description",
                    "Bạn đang ở giai đoạn xây nền: làm quen từ vựng, mẫu câu và phát âm cơ bản.");
        };
    }

    private static int percent(int correct, int total) {
        return total == 0 ? 0 : (int) Math.round((double) correct / total * 100);
    }

    private static void classify(String label, int correct, int total,
                                 List<String> strengths, List<String> weaknesses) {
        if (total == 0) return;
        double pct = (double) correct / total;
        if (pct >= 0.8) strengths.add(label + " (" + Math.round(pct * 100) + "%)");
        else if (pct < 0.5) weaknesses.add(label + " (" + Math.round(pct * 100) + "%)");
    }

    private static double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}
