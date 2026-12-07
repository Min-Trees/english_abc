# DANH SÁCH CHỨC NĂNG VÀ TRẠNG THÁI TRIỂN KHAI HỆ THỐNG ABC ENGLISH

Tài liệu phân loại toàn bộ chức năng thực tế của hệ thống **ABC English** theo 12 phân hệ nghiệp vụ, phân biệt rõ trạng thái **Đã triển khai đầy đủ**, **Triển khai một phần / Dùng cho Demo** và **Đề xuất phát triển tiếp**.

---

## 1. Phân hệ Xác thực, Tài khoản & Phân quyền

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F01 | Đăng ký tài khoản (mã hóa BCrypt, cấp JWT) | Guest | Đã hoàn thành | `AuthController.register`, `AuthService.register`; gán mặc định `STUDENT`, `A1` |
| F02 | Đăng nhập & cấp JWT Token | All | Đã hoàn thành | `AuthController.login`, `JwtService.generateToken` (HS384/HS512, 24h) |
| F03 | Đăng xuất & làm mới Token | User | Đã hoàn thành | `AuthController.logout`, `AuthController.refresh` |
| F04 | Quên mật khẩu & xác thực OTP | Guest | Hoàn thành một phần (Demo) | `AuthService.requestPasswordReset/verifyOtp/resetPassword` lưu bảng `password_reset_tokens`, giới hạn 5 lần/giờ, hết hạn 15 phút; nhưng trả OTP trong JSON thay vì gửi SMTP qua `JavaMailSender` |
| F05 | Đổi mật khẩu & cập nhật hồ sơ / Avatar | User | Đã hoàn thành | `UserProfileController`, `UserController`, `ProfilePage.js` |
| F06 | Xem hồ sơ công khai người học khác | User | Đã hoàn thành | `UserController.getUserById`, `PublicProfilePage.js` |
| F07 | Đăng nhập mạng xã hội (Google/Facebook OAuth) | Guest | Chưa hoàn thành | `AuthController.socialLogin` trả HTTP `501 Not Implemented` |

## 2. Phân hệ Kiểm tra Đầu vào & Cá nhân hóa Học tập

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F08 | Kiểm tra trình độ đầu vào (15 câu, A1–C1, 4 kỹ năng + Audio) | Student | Hoàn thành (ngân hàng cố định) | `PlacementController` + `PlacementTestPage.js` lưu `User.level`, `UserLearningProfile` và tự động ghi câu sai vào `user_mistakes`; chưa làm thuật toán IRT rẽ nhánh động (CAT thực thụ) |
| F09 | Quản lý mục tiêu học & cam kết thời gian | Student | Đã hoàn thành | `PersonalizationController` (`/profile`), `UserLearningProfile` |
| F10 | Kế hoạch học tập vi mô hàng ngày (Daily Study Plan) | Student | Đã hoàn thành | `PersonalizationService.getDailyPlan` sinh 3 nhiệm vụ ưu tiên từ SRS, Mistake Bank và mục tiêu |
| F11 | Sổ tay lỗi sai thông minh & Bài tập Rửa hận (Re-Quiz) | Student | Đã hoàn thành | `PersonalizationService` + `RecommendationPage.js` (`UserMistake`, `resolveMistake`, `generateMistakeQuiz`) |
| F12 | Gợi ý lộ trình học & kế hoạch tuần | Student | Hoàn thành một phần | `LearningPathService` tính tiến độ thật từ DB; `RecommendationService` còn trả `skillScores` và `weeklyPlan` tĩnh |

## 3. Phân hệ Khóa học, Bài học & Video Tương tác

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F13 | Duyệt, tìm kiếm, lọc khóa học theo CEFR & nổi bật | All | Đã hoàn thành | `CourseController`, `CoursesPage.js`, `CourseDetailPage.js` |
| F14 | Đăng ký khóa học & theo dõi tiến độ từng chương/bài | Student | Đã hoàn thành | `CourseController.enroll`, `LessonProgressService`, `LessonFlowController` |
| F15 | Học bài học đa phần (Nội dung – Từ vựng – Bài tập – Mini Test) | Student | Đã hoàn thành | `LessonPage.jsx`, `LessonFlowController`, `LessonCompletionSettings` |
| F16 | Học qua Video kèm phụ đề tương tác & tra/lưu từ tức thì | Student | Đã hoàn thành | `VideoController`, `VideoLearningPage.jsx`, `InteractiveSubtitle.jsx` |
| F17 | Học qua Truyện tương tác (Story Mode theo từng bước) | Student | Đã hoàn thành | `StoryController`, `StoryModePage.jsx`, `Story`, `StoryStep`, `UserStoryProgress` |
| F18 | Tạo/sửa khóa học, bài học, phụ đề, cấu hình hoàn thành | Teacher/Admin | Đã hoàn thành | `CourseManagementController`, `LessonManagementController`, `CreateEditLessonPage.jsx` |

## 4. Phân hệ Từ vựng & Lặp lại Ngắt quãng (SRS)

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F19 | Kho từ vựng 11.085 từ (A1–C2) lọc theo cấp độ, chủ đề, từ khóa | All | Đã hoàn thành | `VocabularyController`, `VocabularyPage.js`, `SeedDataImporter` |
| F20 | Lưu từ vựng cá nhân & thống kê độ chính xác | Student | Đã hoàn thành | `SavedWordController`, `SavedWordService` |
| F21 | Ôn tập Flashcard theo thuật toán SM-2 (hỗ trợ vuốt chạm Mobile) | Student | Đã hoàn thành | `FlashcardController`, `FlashcardService`, `VocabularyService.reviewWord`, `FlashcardPage.jsx` |
| F22 | Sinh bài trắc nghiệm từ vựng ngẫu nhiên (Quiz 5–20 câu) | Student | Đã hoàn thành | `VocabularyController.quiz`, `VocabularyService.generateQuiz` |
| F23 | Thêm/sửa/xóa từ vựng cá nhân hoặc quản trị | User/Teacher/Admin | Đã hoàn thành | `VocabularyController` (`addVocabulary`, `updateVocabulary`, `patchVocabulary`, `deleteOwnVocabulary`) |

## 5. Phân hệ Luyện tập 4 Kỹ năng & AI Agent

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F24 | Kho bài tập truyền thống & đa dạng loại câu hỏi (MCQ, Fill Blank, Drag-Drop, Essay) | Student | Đã hoàn thành | `EnhancedExerciseController`, `ExerciseController`, `ExercisesPage.js` |
| F25 | Sinh bài tập 4 kỹ năng bằng AI theo chủ đề và trình độ | Student | Đã hoàn thành | `AIExerciseController`, `AIExerciseService`, `SkillSelectionPage.js`, `AIExercisePage.js` |
| F26 | Chấm bài Viết (Writing/Essay) theo Rubric 4 tiêu chí IELTS | Student | Đã hoàn thành | `AIService.checkWriting`, `AIGradingService.gradeEssay`, `TestAIGradingService.gradeWriting` (có fallback cục bộ) |
| F27 | Luyện Nói & Nhận diện giọng nói Groq Whisper (`whisper-large-v3-turbo`) + chấm điểm phát âm/lưu loát | Student | Đã hoàn thành | `SpeechController`, `SpeechService`, `SpeakingPage.js`, `SpeakingRecorder.js` |
| F28 | Gia sư AI Chatbot 24/7 & lưu lịch sử hội thoại | Student | Đã hoàn thành | `AgentController`, `AIController`, `AIService.chat`, `AgentPage.js`, `AIChatHistory` |
| F29 | Gợi ý từ vựng tự động từ câu trả lời sai trong bài tập | Student | Đã hoàn thành | `EnhancedExerciseService.suggestVocabularyFromIncorrect` |

## 6. Phân hệ Hệ thống Thi & Đánh giá Năng lực

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F30 | Thi chuẩn nhiều phần (Sectioned Test), đếm ngược, tự động lưu (Auto-save) & tiếp tục phiên thi (Resume) | Student | Đã hoàn thành | `TestManagementController`, `TestManagementService`, `CompleteTestPage.js`, `CompleteResultPage.js` |
| F31 | Thi trực tuyến cơ bản & xem lịch sử kết quả thi | Student | Đã hoàn thành | `TestController`, `TestFlowController`, `TestPage.js`, `ExamResultsPage.js` |
| F32 | Chấm thi Writing/Speaking hàng loạt & bất đồng bộ (`@Async`) | System/Teacher | Đã hoàn thành | `TestAIGradingService` (`gradeWritingAsync`, `gradeSpeakingAsync`, `batchGrade`) |
| F33 | Tạo/quản lý Mini-test gắn với bài học | Teacher/Admin | Đã hoàn thành | `LessonManagementController` (`MiniTest`, `MiniTestQuestion`, `MiniTestResult`) |

## 7. Phân hệ Gamification, Thử thách hàng ngày & Chứng chỉ

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F34 | Thử thách hàng ngày (6 dạng thử thách, tiến độ tuần, tính Streak) | Student | Đã hoàn thành | `DailyChallengeController`, `DailyChallengeService`, `DailyChallengePage.jsx` |
| F35 | Hệ thống 10 Huy hiệu (Badges) & Bảng xếp hạng (All/Daily/Weekly/Monthly/Level) | Student | Đã hoàn thành | `GamificationController`, `RankingController`, `GamificationPage.js`, `RankingPage.js` |
| F36 | Kiểm tra điều kiện, cấp phát và tải chứng chỉ khóa học | Student | Hoàn thành (xuất HTML in PDF) | `CertificateController`, `CertificateService`, `CertificatesPage.js` (PDF xuất qua trình duyệt print HTML) |

## 8. Phân hệ Phân tích Học tập, Cộng đồng, Mentor & Quản trị

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F37 | Dashboard cá nhân hóa & Biểu đồ phân tích 4 kỹ năng / xu hướng 14 ngày | Student | Đã hoàn thành | `DashboardController`, `AnalyticsController`, `DashboardPage.js`, `LearningAnalyticsPage.js` (Recharts) |
| F38 | Diễn đàn Hỏi – Đáp (Đăng bài, bình luận, vote Up/Down, Accept Answer, AI check ngữ pháp) | All/Student | Đã hoàn thành | `ForumController`, `ForumService`, `ForumPage.js` |
| F39 | Yêu cầu/Phân công Mentor & Nhắn tin trao đổi 1-1 | Student/Mentor/Admin | Hoàn thành (REST Polling) | `MentorController`, `ChatController`, `MentorPage.js` (chưa dùng WebSocket realtime) |
| F40 | Trung tâm Thông báo (Welcome, Badge, Level up, Reminder, Message) | User | Hoàn thành (REST Polling) | `NotificationController`, `NotificationService`, `NotificationBell.js` |
| F41 | Bảng điều khiển Giáo viên & Quản trị viên (Quản lý User, Role, Phê duyệt khóa học/bài tập, Báo cáo) | Teacher/Admin | Đã hoàn thành | `TeacherController`, `AdminController`, `TeacherDashboardPage.js`, `AdminDashboardPage.js` |

## 9. Phân hệ Trải nghiệm Giao diện Đa nền tảng & PWA

| Mã | Tên chức năng | Tác nhân | Trạng thái | Ghi chú kiểm chứng từ mã nguồn |
|---|---|---|---|---|
| F42 | Giao diện Sáng/Tối (Dark/Light Mode) dựa trên Design Tokens | All | Đã hoàn thành | `ThemeContext.js`, `index.css`, `App.css` |
| F43 | Bảng điều khiển nhanh bằng bàn phím (`CommandPalette` `Ctrl+K`) | All | Đã hoàn thành | `CommandPalette.jsx`, `Sidebar.js`, `MobileHeader.jsx` |
| F44 | Giao diện Mobile chuyên biệt (Top Header, Slide Drawer, Bottom Thumb Nav, Swipeable Pills) & PWA Offline Cache | Mobile User | Đã hoàn thành | `MobileHeader.jsx`, `MobileDrawer.jsx`, `MobileBottomNav.jsx`, `manifest.json`, `sw.js` |
